/**
 * daily-verse-agent: the "pastor chat" for verse.namike.me.
 *
 * One PastorAgent Durable Object per reader (the client picks a random
 * instance name). Answers are grounded in the site's public JSON data:
 *   {SITE_ORIGIN}/data/index.json            archive manifest
 *   {SITE_ORIGIN}/data/entries/YYYY-MM-DD.json one day's entry
 *
 * The client may send `contextDate` (YYYY-MM-DD) in the chat request body,
 * i.e. useAgentChat({ agent, body: () => ({ contextDate }) }). It arrives
 * here as options.body.contextDate.
 */
import { AIChatAgent, type OnChatMessageOptions } from "@cloudflare/ai-chat";
import { routeAgentRequest } from "agents";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  isStepCount,
  pruneMessages,
  streamText,
  tool,
  type GenerateTextOnFinishCallback,
  type ToolSet,
  type UIMessage,
} from "ai";
import { createWorkersAI } from "workers-ai-provider";
import { z } from "zod";

const MAX_USER_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 12;
const MAX_STEPS = 4;
const MAX_LIST_RESULTS = 20;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- site data ----------

type IndexItem = {
  date: string;
  shortLabel?: string;
  weekday?: string;
  refZh: string;
  refEn: string;
  snippet?: string;
  path: string;
};

type Entry = Record<string, unknown> & {
  date: string;
  refZh: string;
  refEn: string;
  quoteZh: string;
  quoteEn: string;
  versionZh?: string;
  versionEn?: string;
};

function dayPageUrl(origin: string, date: string): string {
  const [y, m, d] = date.split("-");
  return `${origin}/verse/${y}/${m}/${d}/`;
}

function shortLabel(date: string): string {
  const [, m, d] = date.split("-");
  return `${m}/${d}`;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, {
    headers: { accept: "application/json" },
    cf: { cacheTtl: 300, cacheEverything: true },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`fetch ${url} -> HTTP ${res.status}`);
  return (await res.json()) as T;
}

async function loadEntry(origin: string, date: string): Promise<Entry | null> {
  if (!DATE_RE.test(date)) return null;
  return fetchJson<Entry>(`${origin}/data/entries/${date}.json`);
}

function trimEntry(origin: string, e: Entry) {
  return {
    date: e.date,
    label: shortLabel(e.date),
    refZh: e.refZh,
    refEn: e.refEn,
    versionZh: e.versionZh,
    versionEn: e.versionEn,
    quoteZh: e.quoteZh,
    quoteEn: e.quoteEn,
    contextHeading: e.contextHeading,
    contextParagraphs: e.contextParagraphs,
    crossRefs: e.crossRefs,
    habits: e.habits,
    tensions: e.tensions,
    life: e.life,
    sourceUrl: dayPageUrl(origin, e.date),
  };
}

function dateIn(timeZone: string, now = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function buildTools(origin: string) {
  return {
    getEntry: tool({
      description:
        "Fetch one day's verse entry from the site (verse, translation, context, cross-references, habits, tensions, life applications). Use this before explaining any verse.",
      inputSchema: z.object({
        date: z.string().regex(DATE_RE).describe("Entry date, YYYY-MM-DD"),
      }),
      execute: async ({ date }) => {
        const e = await loadEntry(origin, date);
        if (!e) return { found: false, date, note: "No entry for this date on the site." };
        return { found: true, ...trimEntry(origin, e) };
      },
    }),
    listEntries: tool({
      description:
        "List published entries from the site archive, newest first. Optional query filters by reference (Chinese or English, e.g. 加拉太書 or Galatians), date fragment, or snippet text.",
      inputSchema: z.object({
        query: z.string().max(100).optional(),
      }),
      execute: async ({ query }) => {
        const index = (await fetchJson<IndexItem[]>(`${origin}/data/index.json`)) ?? [];
        const q = query?.trim().toLowerCase();
        const hits = q
          ? index.filter((i) =>
              [i.date, i.refZh, i.refEn, i.snippet ?? ""].some((f) => f.toLowerCase().includes(q)),
            )
          : index;
        return {
          total: hits.length,
          entries: hits.slice(0, MAX_LIST_RESULTS).map((i) => ({
            date: i.date,
            label: i.shortLabel ?? shortLabel(i.date),
            refZh: i.refZh,
            refEn: i.refEn,
            snippet: i.snippet,
            sourceUrl: `${origin}/${i.path}`,
          })),
        };
      },
    }),
    siteStatus: tool({
      description:
        "Check whether today's verse is published: today's date, whether it is in the archive index, and whether the day page is reachable.",
      inputSchema: z.object({}),
      execute: async () => {
        // Daily publish follows UK time (GMT in winter, BST in summer).
        const now = new Date();
        const today = dateIn("Europe/London", now);
        const index = (await fetchJson<IndexItem[]>(`${origin}/data/index.json`)) ?? [];
        const dates = new Set(index.map((i) => i.date));
        const check = async (date: string) => {
          const url = dayPageUrl(origin, date);
          let pageStatus: number | null = null;
          try {
            pageStatus = (await fetch(url, { method: "HEAD" })).status;
          } catch {
            pageStatus = null;
          }
          const item = index.find((i) => i.date === date);
          return {
            date,
            inIndex: dates.has(date),
            pageStatus,
            pageOk: pageStatus === 200,
            ref: item ? `${item.refZh} / ${item.refEn}` : null,
            sourceUrl: url,
          };
        };
        return {
          timezone: "Europe/London (UK time)",
          nowIso: now.toISOString(),
          today: await check(today),
          latestPublished: index[0]
            ? { date: index[0].date, refZh: index[0].refZh, refEn: index[0].refEn }
            : null,
        };
      },
    }),
  } satisfies ToolSet;
}

// ---------- prompt ----------

const BASE_PROMPT = `你是「每日經文」網站（verse.namike.me）的牧者陪談助手。語氣溫暖、謙和、像一位會傾聽的牧者，但不說教。

語言：
- 使用者用中文時，一律用繁體中文（台灣用語）回答，絕不使用簡體字。
- 使用者用英文時，用英文回答。

依據（最重要）：
- 只根據工具結果或下方提供的當日經文資料回答。解釋經文前先用 getEntry 取得資料；問「今天的經文發布了嗎」之類問題用 siteStatus；找某卷書或主題用 listEntries。
- 每個依據網站資料的回答，結尾另起一行附出處，寫成 Markdown 連結，網址用工具結果的 sourceUrl（當日頁面），格式：出處：[<經文中文參考> · <MM/DD>](<sourceUrl>)（英文：Source: [<refEn> · <MM/DD>](<sourceUrl>)）。網址只能用工具結果或下方資料給的 sourceUrl／頁面，不可自行拼湊。
- 網站資料裡沒有的內容，就直說網站沒有提到；若你要分享自己的默想，必須明確標示「編者默想」（英文：Editor's reflection），並保持簡短。
- 絕不編造引文、經文、歷史說法、學者意見或參考來源。不確定就說不確定。
- 不要預測新經文何時發布；只說工具查到的狀態。
- 不提供醫療、法律、財務的專業判斷；遇到危機或自我傷害的訊號，溫柔建議對方立即聯絡身邊可信任的人或專業協助（台灣可撥 1925 安心專線）。

風格：回答簡短（通常 3 到 6 句），必要時用短清單。不要使用長破折號。`;

function contextBlock(e: Entry, origin: string): string {
  return `

目前讀者正在閱讀的經文（contextDate = ${e.date}）：
- ${e.refZh}（${e.versionZh ?? ""}）：「${e.quoteZh}」
- ${e.refEn} (${e.versionEn ?? ""}): "${e.quoteEn}"
- 頁面：${dayPageUrl(origin, e.date)}
若讀者的問題與此經文有關，預設指這段經文；需要背景、交叉參考或應用時，用 getEntry({date: "${e.date}"}) 取得完整資料。出處寫成：出處：[${e.refZh} · ${shortLabel(e.date)}](${dayPageUrl(origin, e.date)})`;
}

// ---------- helpers ----------

function textOf(msg: UIMessage | undefined): string {
  if (!msg) return "";
  return msg.parts
    .filter((p): p is Extract<typeof p, { type: "text" }> => p.type === "text")
    .map((p) => p.text)
    .join("");
}

function fixedReply(text: string): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = crypto.randomUUID();
      writer.write({ type: "text-start", id });
      writer.write({ type: "text-delta", id, delta: text });
      writer.write({ type: "text-end", id });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

function looksChinese(s: string): boolean {
  return /[一-鿿]/.test(s);
}

// ---------- agent ----------

export class PastorAgent extends AIChatAgent<Env> {
  // Storage cap; the model only ever sees the last MAX_HISTORY_MESSAGES.
  maxPersistedMessages = 100;

  async onChatMessage(
    onFinish: GenerateTextOnFinishCallback<ToolSet>,
    options?: OnChatMessageOptions,
  ): Promise<Response | undefined> {
    const origin = this.env.SITE_ORIGIN;
    const lastUser = [...this.messages].reverse().find((m) => m.role === "user");
    const question = textOf(lastUser);
    const zh = looksChinese(question);

    // Per-turn throttle: the Worker-level limiter only sees the WebSocket
    // upgrade, so chat turns over an open socket are limited here, per chat
    // instance.
    const { success } = await this.env.RATE_LIMITER.limit({ key: `turn:${this.name}` });
    if (!success) {
      return fixedReply(
        zh ? "訊息有點多，請稍等一分鐘再問我。" : "That's a lot of messages at once. Please wait a minute and try again.",
      );
    }

    if (question.length > MAX_USER_CHARS) {
      return fixedReply(
        zh
          ? `這則訊息有點長（上限 ${MAX_USER_CHARS} 字）。可以縮短一些，或分成幾個問題嗎？`
          : `That message is a bit long (limit ${MAX_USER_CHARS} characters). Could you shorten it or split it up?`,
      );
    }

    // Optional current-verse context from the client.
    let system = BASE_PROMPT;
    const rawDate = options?.body?.contextDate;
    if (typeof rawDate === "string" && DATE_RE.test(rawDate)) {
      try {
        const e = await loadEntry(origin, rawDate);
        system += e
          ? contextBlock(e, origin)
          : `\n\n讀者目前的頁面日期是 ${rawDate}，但網站沒有這一天的經文資料。`;
      } catch (err) {
        console.error("contextDate prefetch failed", rawDate, err);
      }
    }

    // Slice UI messages first so a tool call and its result stay together.
    const recent = this.messages.slice(-MAX_HISTORY_MESSAGES);
    const messages = pruneMessages({
      messages: await convertToModelMessages(recent),
      reasoning: "before-last-message",
      toolCalls: "before-last-4-messages",
      emptyMessages: "remove",
    });

    const workersai = createWorkersAI({ binding: this.env.AI });
    const result = streamText({
      model: workersai(this.env.MODEL, {
        reasoning_effort: "low",
        sessionAffinity: this.name,
      }),
      system,
      messages,
      tools: buildTools(origin),
      stopWhen: isStepCount(MAX_STEPS),
      maxOutputTokens: 800,
      abortSignal: options?.abortSignal,
      onFinish,
    });

    return result.toUIMessageStreamResponse();
  }
}

// ---------- worker entry ----------

const notFound = () => new Response("Not found", { status: 404 });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Only /agents/pastor-agent/<name>[/...] is routable; everything else 404s
    // (routeAgentRequest itself answers 400 for unknown bindings).
    const url = new URL(request.url);
    if (!/^\/agents\/pastor-agent\/[^/]+(\/.*)?$/.test(url.pathname)) return notFound();

    // Browsers always send Origin on WebSocket/cross-site requests; block other
    // sites from embedding the chat. Non-browser clients (smoke.mjs) send none.
    const origin = request.headers.get("origin");
    if (origin && origin !== env.SITE_ORIGIN) return new Response("Forbidden", { status: 403 });

    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    const { success } = await env.RATE_LIMITER.limit({ key: `ip:${ip}` });
    if (!success) return new Response("Too many requests", { status: 429 });

    const onlyPastor = (_req: Request, route: { className: string }) =>
      route.className === "PastorAgent" ? undefined : notFound();

    const res = await routeAgentRequest(request, env, {
      onBeforeConnect: onlyPastor,
      onBeforeRequest: onlyPastor,
    });
    if (!res) return notFound();
    // History read by the site's chat panel. Same-origin in production; the
    // header only matters when the site and agent run on different local ports.
    // Origin is already pinned to SITE_ORIGIN above.
    if (origin && url.pathname.endsWith("/get-messages") && res.status === 200) {
      const out = new Response(res.body, res);
      out.headers.set("access-control-allow-origin", origin);
      out.headers.append("vary", "Origin");
      return out;
    }
    return res;
  },
} satisfies ExportedHandler<Env>;
