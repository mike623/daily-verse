/**
 * 牧者對話 (pastor chat) widget for verse.namike.me.
 *
 * Bundled by `npm run build:client` (esbuild) into ../assets/chat.js.
 * Talks to the PastorAgent Worker over the raw AIChatAgent WebSocket
 * protocol (same frames as scripts/smoke.mjs / useAgentChat):
 *   -> { type: "cf_agent_use_chat_request", id, init: { method: "POST", body } }
 *   <- { type: "cf_agent_use_chat_response", id, body: <UI chunk JSON>, done, error }
 *
 * Transport is partysocket (the reconnecting socket AgentClient extends);
 * AgentClient itself pulls in RPC/MCP code and bundles to ~74 KB.
 *
 * Nothing is created or connected until the reader first opens the panel.
 */
import PartySocket from "partysocket";

const MAX_CHARS = 1000;
const OPEN_TIMEOUT_MS = 10_000;
const IDLE_TIMEOUT_MS = 90_000;
const ID_KEY = "daily-verse-chat-id";
const SITE_ORIGIN = "https://verse.namike.me";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HOST_RE = /^[a-z0-9.-]+(:\d{1,5})?$/i;

const ICON_CHAT =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>';
const ICON_CLOSE =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICON_X_SMALL =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICON_BOOK =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>';
const ICON_NEW =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_SEND =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// Random per-reader instance name. History is readable by anyone holding the
// name, so it is never derived from anything guessable.
let memoryId = null;
function storedName() {
  try {
    const saved = localStorage.getItem(ID_KEY);
    return saved && UUID_RE.test(saved) ? saved : null;
  } catch {
    return memoryId;
  }
}
function newName() {
  const id = uuid();
  memoryId = id;
  try {
    localStorage.setItem(ID_KEY, id);
  } catch {}
  return id;
}

function isLocalHost(h) {
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(h);
}

// Same origin by default. Overrides (?agentHost=… or <html data-agent-host>)
// are honoured only on a local dev origin, so a crafted link can never point
// the production widget at another server.
function agentEndpoint() {
  let host = location.host;
  if (isLocalHost(location.host)) {
    let override = "";
    try {
      override = new URLSearchParams(location.search).get("agentHost") || "";
    } catch {}
    override = override || document.documentElement.getAttribute("data-agent-host") || "";
    if (override && HOST_RE.test(override)) host = override;
  }
  const protocol = host === location.host ? (location.protocol === "https:" ? "wss" : "ws") : isLocalHost(host) ? "ws" : "wss";
  return { host, protocol };
}

function el(tag, attrs, html) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (html) n.innerHTML = html; // static markup only, never model output
  return n;
}

// ---------- safe rendering of model text ----------

function allowedUrl(raw) {
  try {
    const u = new URL(raw, SITE_ORIGIN);
    if (u.origin === SITE_ORIGIN || u.origin === location.origin) return u.href;
  } catch {}
  return null;
}

const INLINE_RE = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()（）「」『』，。、；：！？]+)/g;

function appendInline(parent, text) {
  let last = 0;
  INLINE_RE.lastIndex = 0;
  for (let m; (m = INLINE_RE.exec(text)); ) {
    if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
    if (m[1] !== undefined) {
      const b = document.createElement("strong");
      b.textContent = m[1];
      parent.appendChild(b);
    } else {
      const label = m[2] !== undefined ? m[2] : m[4];
      const href = allowedUrl(m[2] !== undefined ? m[3] : m[4]);
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = label;
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(m[2] !== undefined ? `${m[2]} (${m[3]})` : m[4]));
      }
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
}

function renderRich(target, text) {
  target.textContent = "";
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  for (const block of blocks) {
    if (!block.trim()) continue;
    const p = document.createElement("p");
    const lines = block.split("\n");
    if (lines.length && /^\s*(出處|來源|Source)\s*[:：·]/i.test(lines[0])) p.className = "pc-cite";
    lines.forEach((line, i) => {
      if (i) p.appendChild(document.createElement("br"));
      appendInline(p, line.replace(/^#{1,6}\s+/, "").replace(/^(\s*)[-*]\s+/, "$1• "));
    });
    target.appendChild(p);
  }
}

// ---------- widget ----------

function init() {
  if (document.querySelector(".pc")) return;
  const rootEl = document.documentElement;
  const ctxDate = DATE_RE.test(rootEl.dataset.date || "") ? rootEl.dataset.date : "";
  const ctxRef = (rootEl.dataset.refZh || "").trim();
  let contextOn = Boolean(ctxDate && ctxRef);
  const mq = window.matchMedia("(max-width: 640px)");

  const shell = el("aside", { class: "pc", "aria-label": "牧者對話" });
  const cta = el("button", { type: "button", class: "pc-cta", "aria-label": "開啟牧者對話", "aria-haspopup": "dialog" });
  cta.innerHTML = `${ICON_CHAT}<span class="pc-cta-label" aria-hidden="true">問牧者</span>`;
  shell.appendChild(cta);
  document.body.appendChild(shell);

  let ui = null; // built on first open
  let ws = null;
  let history = [];
  let turn = null;
  let isOpen = false;
  let name = null; // agent instance; read from storage on first open
  let historyReady = Promise.resolve();
  let historyGen = 0;
  let locked = false;
  let savedScrollY = 0;
  const vv = window.visualViewport || null;

  function isModal() {
    return mq.matches;
  }

  function build() {
    const backdrop = el("div", { class: "pc-backdrop", hidden: "" });
    const dialog = el("section", { class: "pc-panel", role: "dialog", "aria-label": "牧者對話", hidden: "" });
    dialog.innerHTML = `
      <div class="pc-grabber" aria-hidden="true"><span></span></div>
      <header class="pc-head">
        <span class="pc-head-icon">${ICON_CHAT}</span>
        <div class="pc-title"><span class="pc-title-zh">牧者對話</span><span class="pc-title-en" lang="en">PASTOR · AI</span></div>
        <button type="button" class="pc-new" aria-label="開始新對話">${ICON_NEW}<span aria-hidden="true">新對話</span></button>
        <button type="button" class="pc-icon-btn pc-close" aria-label="關閉對話">${ICON_CLOSE}</button>
      </header>
      <div class="pc-context" hidden>
        <span class="pc-context-label">正在讀</span>
        <span class="pc-chip">${ICON_BOOK}<span class="pc-chip-text"></span><button type="button" class="pc-chip-x" aria-label="移除經文脈絡">${ICON_X_SMALL}</button></span>
      </div>
      <div class="pc-log" role="log" aria-live="polite" aria-busy="false" aria-label="對話內容" tabindex="0">
        <div class="pc-greeting"></div>
        <div class="pc-suggest"></div>
      </div>
      <form class="pc-form" novalidate>
        <div class="pc-row">
          <label class="pc-field"><span class="pc-sr">輸入問題</span><textarea class="pc-input" rows="1" maxlength="${MAX_CHARS}" enterkeyhint="send"></textarea></label>
          <button type="submit" class="pc-send" aria-label="送出">${ICON_SEND}</button>
        </div>
        <p class="pc-foot">AI 回應以本站經文資料為本，僅供默想參考。</p>
      </form>`;
    shell.appendChild(backdrop);
    shell.appendChild(dialog);

    const q = (s) => dialog.querySelector(s);
    ui = {
      backdrop,
      dialog,
      close: q(".pc-close"),
      newChat: q(".pc-new"),
      context: q(".pc-context"),
      chipText: q(".pc-chip-text"),
      chipX: q(".pc-chip-x"),
      log: q(".pc-log"),
      greeting: q(".pc-greeting"),
      suggest: q(".pc-suggest"),
      form: q(".pc-form"),
      input: q(".pc-input"),
      send: q(".pc-send"),
    };

    // Greeting + context chip
    if (contextOn) {
      const [, m, d] = ctxDate.split("-");
      ui.chipText.textContent = `${ctxRef} · ${m}/${d}`;
      ui.context.hidden = false;
      ui.greeting.append("平安。我會以你正在讀的");
      const b = document.createElement("strong");
      b.textContent = ctxRef;
      ui.greeting.append(b, "為脈絡回答。想從哪裡開始？");
    } else {
      ui.greeting.textContent = "平安。想問什麼關於經文或本站的問題？";
    }
    setPlaceholder();

    const chips = contextOn
      ? [
          ["今天怎麼實踐？", "今天怎麼實踐？"],
          ["這段經文的背景？", "這段經文的背景？"],
          ["Explain in English", "Explain in English"],
        ]
      : [["今天的經文發佈了嗎？", "今天的經文發佈了嗎？"]];
    for (const [label, text] of chips) {
      const btn = el("button", { type: "button", class: "pc-suggest-btn" });
      btn.textContent = label;
      if (/^[A-Za-z]/.test(label)) btn.setAttribute("lang", "en");
      btn.addEventListener("click", () => submit(text));
      ui.suggest.appendChild(btn);
    }

    ui.close.addEventListener("click", close);
    ui.newChat.addEventListener("click", newChat);
    backdrop.addEventListener("click", close);
    ui.chipX.addEventListener("click", () => {
      contextOn = false;
      ui.context.hidden = true;
      setPlaceholder();
      ui.input.focus();
    });
    ui.form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      submit(ui.input.value);
    });
    ui.input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229) {
        ev.preventDefault();
        submit(ui.input.value);
      }
    });
    ui.input.addEventListener("input", autosize);
    dialog.addEventListener("keydown", onDialogKey);
    mq.addEventListener ? mq.addEventListener("change", syncModal) : mq.addListener(syncModal);
  }

  function setPlaceholder() {
    ui.input.placeholder = contextOn ? "問一個關於這節經文的問題…" : "問一個關於經文的問題…";
  }

  function autosize() {
    const t = ui.input;
    t.style.height = "auto";
    t.style.height = `${Math.min(t.scrollHeight + 2, 140)}px`;
  }

  function syncModal() {
    if (!ui) return;
    const modal = isOpen && isModal();
    ui.backdrop.hidden = !modal;
    if (modal) ui.dialog.setAttribute("aria-modal", "true");
    else ui.dialog.removeAttribute("aria-modal");
    rootEl.classList.toggle("pc-lock", modal);
    if (modal) {
      lockScroll();
      if (vv) {
        vv.addEventListener("resize", fitSheet);
        vv.addEventListener("scroll", fitSheet);
      }
      fitSheet();
    } else {
      if (vv) {
        vv.removeEventListener("resize", fitSheet);
        vv.removeEventListener("scroll", fitSheet);
      }
      const st = ui.dialog.style;
      st.top = st.bottom = st.height = st.maxHeight = "";
      unlockScroll();
    }
  }

  // iOS Safari doesn't shrink the layout viewport for the keyboard; it scrolls
  // the visual viewport instead. Size the sheet to the visual viewport and pin
  // its bottom edge there so the header stays on screen and the composer sits
  // right above the keyboard.
  function fitSheet() {
    if (!vv || !ui || !isOpen || !isModal()) return;
    const h = Math.round(Math.min(vv.height * 0.82, vv.height - 12));
    const st = ui.dialog.style;
    st.height = `${h}px`;
    st.maxHeight = "none";
    st.bottom = "auto";
    st.top = `${Math.round(vv.offsetTop + vv.height - h)}px`;
  }

  // overflow:hidden alone doesn't stop iOS from scrolling the page under a
  // fixed sheet, so pin the body in place and restore the scroll on close.
  function lockScroll() {
    if (locked) return;
    locked = true;
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    const st = document.body.style;
    st.position = "fixed";
    st.top = `-${savedScrollY}px`;
    st.left = "0";
    st.right = "0";
    st.width = "100%";
  }

  function unlockScroll() {
    if (!locked) return;
    locked = false;
    const st = document.body.style;
    st.position = st.top = st.left = st.right = st.width = "";
    // "instant": the site sets scroll-behavior: smooth on html.
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }

  function focusables() {
    return Array.from(ui.dialog.querySelectorAll("button, a[href], textarea, [tabindex]:not([tabindex='-1'])")).filter(
      (n) => !n.disabled && n.getClientRects().length > 0,
    );
  }

  function onDialogKey(ev) {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      close();
      return;
    }
    if (ev.key === "Tab" && isModal()) {
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  }

  function open() {
    if (!ui) {
      build();
      name = storedName();
      if (name) historyReady = loadHistory(name, ++historyGen);
    }
    isOpen = true;
    ui.dialog.hidden = false;
    cta.hidden = true;
    syncModal();
    connect();
    ui.input.focus();
    scrollToEnd();
  }

  function close() {
    if (!ui || !isOpen) return;
    isOpen = false;
    ui.dialog.hidden = true;
    cta.hidden = false;
    syncModal();
    cta.focus();
  }

  cta.addEventListener("click", open);

  // ---------- transport ----------

  function connect() {
    if (ws) return;
    if (!name) name = newName();
    const { host, protocol } = agentEndpoint();
    ws = new PartySocket({
      host,
      protocol,
      prefix: "agents",
      party: "pastor-agent",
      room: name,
      // Bounded retries: the Worker's per-IP limiter answers 429 on upgrade.
      maxRetries: 6,
      minReconnectionDelay: 1500,
      maxReconnectionDelay: 15_000,
    });
    ws.addEventListener("message", onFrame);
    ws.addEventListener("close", () => {
      // Before the request is sent, waitOpen() owns the failure (retries + timeout).
      if (turn && turn.sent) failTurn("連線中斷了，請再試一次。");
    });
  }

  function waitOpen() {
    return new Promise((resolve, reject) => {
      connect();
      if (ws.readyState === 1) return resolve();
      if (ws.readyState === 3) ws.reconnect();
      const t = setTimeout(() => {
        ws.removeEventListener("open", ok);
        reject(new Error("open timeout"));
      }, OPEN_TIMEOUT_MS);
      function ok() {
        clearTimeout(t);
        resolve();
      }
      ws.addEventListener("open", ok, { once: true });
    });
  }

  function onFrame(ev) {
    if (!turn || typeof ev.data !== "string") return;
    let frame;
    try {
      frame = JSON.parse(ev.data);
    } catch {
      return;
    }
    if (frame.type !== "cf_agent_use_chat_response" || frame.id !== turn.requestId) return;
    armIdle();
    if (frame.error) return failTurn();
    if (typeof frame.body === "string" && frame.body.trim()) {
      let chunk;
      try {
        chunk = JSON.parse(frame.body);
      } catch {
        chunk = null;
      }
      if (chunk) {
        switch (chunk.type) {
          case "start":
            if (typeof chunk.messageId === "string") turn.messageId = chunk.messageId;
            break;
          case "text-start":
            if (turn.text && !turn.text.endsWith("\n\n")) turn.text += "\n\n";
            break;
          case "text-delta":
            if (typeof chunk.delta === "string") {
              turn.text += chunk.delta;
              renderRich(turn.body, turn.text);
              turn.el.classList.remove("is-pending");
              scrollToEnd();
            }
            break;
          case "error":
            return failTurn();
        }
      }
    }
    if (frame.done) finishTurn();
  }

  function armIdle() {
    if (!turn) return;
    clearTimeout(turn.idle);
    turn.idle = setTimeout(() => failTurn("回應逾時，請再試一次。"), IDLE_TIMEOUT_MS);
  }

  // ---------- history ----------

  function textOf(m) {
    return (Array.isArray(m && m.parts) ? m.parts : [])
      .filter((p) => p && p.type === "text" && typeof p.text === "string")
      .map((p) => p.text)
      .join("\n\n")
      .trim();
  }

  // AIChatAgent serves the stored transcript at GET …/<name>/get-messages
  // (same origin in production). Failure is silent: the chat still works.
  async function loadHistory(forName, gen) {
    const { host, protocol } = agentEndpoint();
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = setTimeout(() => ctrl && ctrl.abort(), 6000);
    let stored = [];
    try {
      const res = await fetch(`${protocol === "wss" ? "https" : "http"}://${host}/agents/pastor-agent/${encodeURIComponent(forName)}/get-messages`, {
        cache: "no-store",
        credentials: "omit",
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (res.ok) stored = await res.json();
    } catch {
    } finally {
      clearTimeout(timer);
    }
    if (gen !== historyGen || !Array.isArray(stored)) return;
    const restored = stored.filter((m) => m && typeof m.id === "string" && (m.role === "user" || m.role === "assistant") && textOf(m));
    if (!restored.length) return;
    history = restored.concat(history);
    // Earlier turns go between the greeting/chips and anything sent meanwhile.
    const anchor = ui.suggest.nextSibling;
    for (const m of restored) {
      const node = el("div", { class: `pc-msg ${m.role === "user" ? "pc-user" : "pc-bot"}` });
      if (m.role === "user") node.textContent = textOf(m);
      else {
        const body = el("div", { class: "pc-bot-body" });
        renderRich(body, textOf(m));
        node.appendChild(body);
      }
      ui.log.insertBefore(node, anchor);
    }
    if (ui.suggest.contains(document.activeElement)) ui.log.focus({ preventScroll: true });
    ui.suggest.hidden = true;
    scrollToEnd();
  }

  function newChat() {
    historyGen++;
    historyReady = Promise.resolve();
    if (turn) {
      const t = turn;
      clearTimeout(t.idle);
      turn = null;
      if (t.sent && ws && ws.readyState === 1) {
        try {
          ws.send(JSON.stringify({ type: "cf_agent_chat_request_cancel", id: t.requestId }));
        } catch {}
      }
      setBusy(false);
    }
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: "cf_agent_chat_clear" }));
    } else {
      // Can't reach the agent to clear it: start over on a fresh instance.
      if (ws) ws.close();
      ws = null;
      name = newName();
    }
    history = [];
    for (const n of Array.from(ui.log.children)) if (n !== ui.greeting && n !== ui.suggest) n.remove();
    ui.suggest.hidden = false;
    ui.input.focus();
    ui.log.scrollTop = 0;
  }

  // ---------- turns ----------

  function submit(raw) {
    const text = String(raw || "").trim();
    if (!text || turn) return;
    if (text.length > MAX_CHARS) {
      showError(`訊息上限 ${MAX_CHARS} 字，請縮短一些。`, false);
      return;
    }
    clearError();
    // Hiding the chips would drop focus to <body> (where app.js arrow keys switch days).
    if (ui.suggest.contains(document.activeElement)) ui.log.focus({ preventScroll: true });
    ui.suggest.hidden = true;
    ui.input.value = "";
    autosize();
    const msg = { id: uuid(), role: "user", parts: [{ type: "text", text }] };
    history.push(msg);
    const bubble = el("div", { class: "pc-msg pc-user" });
    bubble.textContent = text;
    ui.log.appendChild(bubble);
    runTurn();
  }

  async function runTurn() {
    const wrap = el("div", { class: "pc-msg pc-bot is-pending" });
    const body = el("div", { class: "pc-bot-body" });
    const dots = el("span", { class: "pc-typing", "aria-hidden": "true" }, "<i></i><i></i><i></i>");
    wrap.append(dots, body);
    ui.log.appendChild(wrap);
    turn = { requestId: uuid(), el: wrap, body, text: "", messageId: null, idle: 0 };
    setBusy(true);
    scrollToEnd();
    const mine = turn;
    try {
      await waitOpen();
    } catch {
      if (turn === mine) failTurn("暫時連不上牧者，請稍後再試。");
      return;
    }
    await historyReady;
    if (turn !== mine) return;
    const payload = { messages: history, trigger: "submit-message" };
    if (contextOn) payload.contextDate = ctxDate;
    armIdle();
    mine.sent = true;
    ws.send(
      JSON.stringify({
        type: "cf_agent_use_chat_request",
        id: mine.requestId,
        init: { method: "POST", body: JSON.stringify(payload) },
      }),
    );
  }

  function finishTurn() {
    const t = turn;
    if (!t) return;
    clearTimeout(t.idle);
    turn = null;
    if (!t.text.trim()) {
      t.el.remove();
      setBusy(false);
      showError("沒有收到回覆，請再試一次。", true);
      return;
    }
    t.el.classList.remove("is-pending");
    history.push({ id: t.messageId || uuid(), role: "assistant", parts: [{ type: "text", text: t.text }] });
    setBusy(false);
  }

  function failTurn(message) {
    const t = turn;
    if (!t) return;
    clearTimeout(t.idle);
    turn = null;
    if (t.requestId && ws && ws.readyState === 1) {
      try {
        ws.send(JSON.stringify({ type: "cf_agent_chat_request_cancel", id: t.requestId }));
      } catch {}
    }
    t.el.remove();
    setBusy(false);
    showError(message || "牧者暫時無法回應，請再試一次。", true);
  }

  function setBusy(busy) {
    ui.log.setAttribute("aria-busy", busy ? "true" : "false");
    // aria-disabled, not disabled: a disabled focused button drops focus to <body>.
    ui.send.setAttribute("aria-disabled", busy ? "true" : "false");
  }

  function clearError() {
    const old = ui.log.querySelector(".pc-error");
    if (old) old.remove();
  }

  function showError(message, retryable) {
    clearError();
    const box = el("div", { class: "pc-error" });
    const p = el("span");
    p.textContent = message;
    box.appendChild(p);
    if (retryable && history.length && history[history.length - 1].role === "user") {
      const retry = el("button", { type: "button", class: "pc-retry" });
      retry.textContent = "重試";
      retry.addEventListener("click", () => {
        clearError();
        runTurn();
        ui.input.focus();
      });
      box.appendChild(retry);
    }
    ui.log.appendChild(box);
    scrollToEnd();
  }

  function scrollToEnd() {
    if (ui) ui.log.scrollTop = ui.log.scrollHeight;
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
