// Smoke test for the pastor agent over the raw chat WebSocket protocol.
//   npx wrangler dev          (in agent/)
//   node scripts/smoke.mjs [host]   default host: localhost:8787
//
// Sends `cf_agent_use_chat_request` frames the same way useAgentChat does:
//   { type, id, init: { method: "POST", body: JSON.stringify({ messages, trigger, contextDate }) } }
import { AgentClient } from "agents/client";

const host = process.argv[2] ?? "localhost:8787";
const contextDate = "2026-12-07";
const questions = ["「與基督同釘十字架」是什麼意思？", "Is today's verse published?"];
// Common Simplified-only characters; any hit in a zh answer is a zh-TW quality issue.
const SIMPLIFIED = /[这说们时为个么实经动爱过国学门见长东车马鱼鸟书话语让认识应该给对从还没]/g;

const client = new AgentClient({
  agent: "PastorAgent",
  name: `smoke-${crypto.randomUUID()}`,
  host,
});

const history = [];

function ask(text) {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    const userMsg = { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] };
    history.push(userMsg);
    let answer = "";
    const tools = [];
    const timer = setTimeout(() => reject(new Error("timeout waiting for reply")), 120_000);

    const onMessage = (ev) => {
      let frame;
      try {
        frame = JSON.parse(typeof ev.data === "string" ? ev.data : ev.data.toString());
      } catch {
        return;
      }
      if (frame.type !== "cf_agent_use_chat_response" || frame.id !== requestId) return;
      if (frame.error) {
        clearTimeout(timer);
        client.removeEventListener("message", onMessage);
        return reject(new Error(`server error: ${frame.body}`));
      }
      if (frame.body?.trim()) {
        const chunk = JSON.parse(frame.body);
        switch (chunk.type) {
          case "text-delta":
            answer += chunk.delta;
            process.stdout.write(chunk.delta);
            break;
          case "tool-input-available":
            tools.push({ name: chunk.toolName, input: chunk.input });
            process.stdout.write(`\n  [tool call] ${chunk.toolName}(${JSON.stringify(chunk.input)})\n`);
            break;
          case "tool-output-available": {
            const s = JSON.stringify(chunk.output);
            process.stdout.write(`  [tool result] ${s.slice(0, 240)}${s.length > 240 ? "…" : ""}\n`);
            break;
          }
          case "error":
            process.stdout.write(`\n  [stream error] ${chunk.errorText}\n`);
            break;
        }
      }
      if (frame.done) {
        clearTimeout(timer);
        client.removeEventListener("message", onMessage);
        history.push({
          id: crypto.randomUUID(),
          role: "assistant",
          parts: [{ type: "text", text: answer }],
        });
        resolve({ answer, tools });
      }
    };
    client.addEventListener("message", onMessage);
    client.send(
      JSON.stringify({
        type: "cf_agent_use_chat_request",
        id: requestId,
        init: {
          method: "POST",
          body: JSON.stringify({ messages: history, trigger: "submit-message", contextDate }),
        },
      }),
    );
  });
}

await new Promise((resolve, reject) => {
  client.addEventListener("open", resolve, { once: true });
  client.addEventListener("error", (e) => reject(new Error(`ws error: ${e.message ?? e}`)), { once: true });
});
console.log(`connected: ws://${host}/agents/pastor-agent/${client.name}  (contextDate=${contextDate})`);

let failed = false;
for (const q of questions) {
  console.log(`\n=== Q: ${q}\n`);
  try {
    const { answer } = await ask(q);
    const simp = [...new Set(answer.match(SIMPLIFIED) ?? [])];
    const cited = /出處[:：]|Source:/i.test(answer);
    console.log(`\n--- chars=${answer.length} cited=${cited} simplifiedChars=${simp.join("") || "none"}`);
  } catch (err) {
    failed = true;
    console.error(`\n!!! ${err.message}`);
  }
}
client.close();
process.exit(failed ? 1 : 0);
