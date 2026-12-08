# daily-verse-agent

Pastor chat agent for verse.namike.me. A separate Cloudflare Worker (`daily-verse-agent`) built on the Agents SDK (`AIChatAgent` from `@cloudflare/ai-chat`) with Workers AI. It answers only from the site's public JSON (`/data/index.json`, `/data/entries/YYYY-MM-DD.json`) through three tools: `getEntry`, `listEntries`, `siteStatus`.

- Served on the Route `verse.namike.me/agents/*` (zone `namike.me`). Routes take precedence over the site's Custom Domain, so the site Worker is untouched.
- Clients connect to `/agents/pastor-agent/<random-per-reader-id>`. Anything else under the route returns 404.
- The chat request body may carry `contextDate` (`YYYY-MM-DD`), the day page the reader is on. With `useAgentChat`: `body: () => (contextDate ? { contextDate } : {})`.
- Model: set by the `MODEL` var in `wrangler.jsonc`.

## Dev

```sh
cd agent
npm install
npx wrangler dev --port 8799    # Workers AI runs remote even in dev (billed)
node scripts/smoke.mjs localhost:8799
npx tsc --noEmit                # after `npx wrangler types`
```

## Deploy

```sh
cd agent && npx wrangler deploy
```

Workers Builds settings for this Worker: root directory `agent`, deploy command `npx wrangler deploy`, build watch path `agent/**`.

The root `.assetsignore` lists `agent`, so the site Worker does not upload this folder as static assets.
