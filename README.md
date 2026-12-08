# 晨光 · Daily Bible Verse (`EN` + `zh-TW`)

Bilingual daily scripture reflection site served on [`https://verse.namike.me/`](https://verse.namike.me/) as Cloudflare Workers static assets, deployed by Workers Builds on every push to `main`.

## Structure

- `data/entries/YYYY-MM-DD.json` — Structured daily entry (verbatim Bible.com `EN` + `zh-TW` quotes, original-language word study, historical context, cross-references, daily habits & tensions, life-application cards by angle: family, inner life, body and rest, money, digital life, community, suffering, workplace).
- `scripts/build_site.py` — Zero-dependency Python 3 generator that validates entries and outputs:
  - `verse/YYYY/MM/DD/index.html` (canonical static page per day; the Worker 301-redirects old `/YYYY/MM/DD/` links here)
  - `index.html` (latest entry at site root)
  - `data/index.json` (archive search manifest)
- `assets/styles.css` & `assets/app.js` — Editorial broadsheet styling, dark/light theme toggle, study tabs, copy/share actions, and slide-over archive search.
- `design/mock/` — Approved v2 design mock (`index.html`), `DESIGN.md` spec, and preview screenshots.
- `design/logo/` — Dawn-Scripture logo mark, favicon, and PWA icon sources with the preview sheet.
- `skills/daily-verse-site-publishing/` — Agent skill describing the daily publishing, copy, and accessibility rules.
- `skills/humanizer/` — Third-party writing skill ([blader/humanizer](https://github.com/blader/humanizer), MIT, see its `LICENSE`) used for the copy pass.
- `assets/chat.js` & `assets/chat.css` — 牧者對話 chat button and panel (built output; source in `agent/client/`). Opens on demand and talks to the agent Worker over WebSocket, sending the current page's date as verse context.
- `agent/` — Separate Cloudflare Worker (`daily-verse-agent`, Agents SDK) behind the chat, routed at `verse.namike.me/agents/*`. Answers only from the site's public JSON. See `agent/README.md`.
- `worker/` — Cloudflare Worker (`daily-verse-proxy`) bound to `verse.namike.me` (`custom_domain: true`). Serves the repo root as static assets (`wrangler.jsonc` at repo root, `assets.directory: "."`); `.assetsignore` keeps `scripts/`, `skills/`, `design/`, `worker/` and the like unpublished. Worker code only runs on asset misses (old `/YYYY/MM/DD/` redirects, 404).

## Build & Deploy

```bash
python3 scripts/build_site.py
npx wrangler deploy   # manual; Workers Builds does this on push
```

After changing the chat client (`agent/client/`), rebuild it before the site so `build_site.py` versions the new files, then bump the cache name in `sw.js`:

```bash
(cd agent && npm run build:client)
python3 scripts/build_site.py
```

Two Workers Builds connections deploy from this repo: `daily-verse-proxy` (root `/`, the site) and `daily-verse-agent` (root `agent`, watch path `agent/**`).
