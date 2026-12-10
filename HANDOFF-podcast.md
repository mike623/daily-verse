# Handoff: Daily Verse podcast (Option A: self-hosted RSS → Apple Podcasts / Spotify / CarPlay)

> Generated: 2026-12-10
> Project: Daily Bible Verse (`/Users/mikewong/workspace/daily-verse`, live at https://verse.namike.me)
> Status (2026-12-10): **feed live with 1 probe episode.** Built: R2 bucket `daily-verse-audio`, Worker route `/audio/<key>.mp3` (Range/206) in `worker/src/index.js`, optional `audio` field + `podcast.xml` in `scripts/build_site.py`, cover `assets/podcast-cover.jpg`. Episode 1 = probe mp3 at `audio/2026-12-10-v1.mp3`.
> **Change from plan:** audio is served by the site Worker (R2 binding `AUDIO`) at `https://verse.namike.me/audio/…`, not a custom R2 domain (the domain needs a zone ID we couldn't fetch). Same domain, no extra DNS.
> **Still to do:** step 2 automation (episode generation — see `skills/daily-verse-podcast/`), step 4 routine hook, owner email for Spotify (`PODCAST_OWNER_EMAIL` in `build_site.py`), registration (step 6).
> Object keys are versioned (`-v1`): re-render = upload `-v2` and change `audio.url`; never change the `guid` (= date).

## Goal

Listen to each day's entry in the car. CarPlay cannot run the website or PWA. It does run podcast apps, so we publish one RSS feed. Apple Podcasts, Spotify, Pocket Casts and Overcast all read the feed and show it in CarPlay. New episodes then arrive automatically every day without any manual upload.

```
entry JSON ──► script text ──► Fish Audio TTS ──► mp3 ──► R2 (audio.verse.namike.me)
                                                      │
build_site.py ──► podcast.xml (repo root, served as static asset) ◄── entry.audio {url,bytes,duration}
                                                      │
               Apple Podcasts / Spotify poll feed ──► phone ──► CarPlay
```

## Decisions already made

- **Option A (self-hosted RSS)**, not Spotify for Creators hosting. Reason: Spotify for Creators needs a manual upload every day, while our own feed is automatic and reaches every app.
- **Audio lives in R2, not git.** The repo is already about 441M, and committing a daily mp3 would keep growing it.
- **No native iOS app.** A CarPlay audio entitlement and Swift app are out of scope.
- **No website player for CarPlay.** The Media Session API only gives lock-screen controls and you can't browse episodes on the car screen. An `<audio>` tag on the day page is an optional extra.

## Open decisions (ask the user before building)

1. **Episode content:** verse only (about 1 min), or verse + 默想 + life cards (about 5–8 min)? Default: verse zh + en, `snippet`, `contextParagraphs`, and one or two `life` cards.
2. **Voice:** single narrator or two-host dialogue? Fish Audio S2 supports multi-speaker. Which `reference_id` voice?
3. **Public or private:** submit to Apple Podcasts Connect and Spotify for Creators, or only follow by URL privately in Apple Podcasts?
4. **Backfill** the existing 17 entries, or start from the first new day only?
5. **Cover art:** a 1400–3000px square JPG/PNG. Can it be derived from `assets/icons/icon-512.png`, or should new art be made?

## Build steps

### 1. R2 bucket + public domain (one-time)
- `npx wrangler r2 bucket create daily-verse-audio`
- Connect the custom domain `audio.verse.namike.me` to the bucket (dashboard → R2 → bucket → Settings → Custom Domains). Don't use the `r2.dev` URL in production because it is rate-limited.
- R2 public domains support HTTP Range requests (`206`), which Apple Podcasts requires. No Worker code is needed.

### 2. Generate audio (new script, e.g. `scripts/make_episode.py`, stdlib only like `build_site.py`)
- Input: `data/entries/YYYY-MM-DD.json`. Fields available: `quoteZh`, `quoteEn`, `refZh`, `refEn`, `snippet`, `contextParagraphs[]`, `crossRefs[]`, `habits[]`, `tensions[]`, `life[]`.
- Fish Audio TTS: `POST https://api.fish.audio/v1/tts`
  - Headers: `Authorization: Bearer $FISH_AUDIO_API_KEY`, `Content-Type: application/json`, `model: s2.1-pro-free` (free). Avoid `s1`, which retires on 2026-12-31.
  - Body: `text`, `reference_id`, `format: "mp3"`, `sample_rate: 44100`, `mp3_bitrate: 128`, `normalize: true`.
  - S2 emotion tags use square brackets (`[calm]`), not S1-style parentheses. Multi-speaker uses `<|speaker:0|>` tags and an array `reference_id`.
  - Rate limits are on concurrent requests, so send chunks sequentially.
  - Re-check these details with `npx ctx7@latest docs` for Fish Audio before coding; they came from docs read on 2026-12-10.
- Script language is zh-TW, plus the NIV verse in English if the user wants it.
- Upload: `npx wrangler r2 object put daily-verse-audio/YYYY-MM-DD.mp3 --file <mp3> --content-type audio/mpeg --remote`
- Compute `bytes` (file size) and `duration` (seconds). Duration: use `ffprobe` if available, otherwise estimate as bytes × 8 / 128000 for constant-bitrate 128kbps.
- Write back to the entry JSON:
  ```json
  "audio": { "url": "https://audio.verse.namike.me/2026-12-10.mp3", "bytes": 2345678, "duration": 312 }
  ```
- Keep the API key out of the repo; read it from an env var.

### 3. Feed generation in `scripts/build_site.py`
- `load_and_validate_entry()` (`scripts/build_site.py:117`): treat `audio` as optional. If present, validate that `url` is https and that `bytes` and `duration` are positive ints (reuse `require_url`).
- In `build()` (`scripts/build_site.py:636`), after the root `index.html` write, generate `ROOT / "podcast.xml"` with `xml.etree.ElementTree` (no new deps). Add the `itunes` namespace `http://www.itunes.com/dtds/podcast-1.0.dtd`.
  - Channel: `title` (晨光 · Daily Verse), `link` https://verse.namike.me/, `language` `zh-tw`, `description`, `itunes:author`, `itunes:image href`, `itunes:category text="Religion &amp; Spirituality"` › `Christianity`, `itunes:explicit` `false`, `itunes:type` `episodic`.
  - Item: only entries that have `audio`, newest first. `title` (date + `refZh` / `refEn`), `guid isPermaLink="false"` = date (**never change it**, or apps re-download everything), `pubDate` (RFC 2822 via `email.utils.format_datetime`), `link` = day page URL, `description` = `snippet`, `enclosure url=… length=bytes type="audio/mpeg"`, `itunes:duration`.
- Don't add `podcast.xml` to `.assetsignore`. It must be served at `https://verse.namike.me/podcast.xml`.
- Optional: add `<link rel="alternate" type="application/rss+xml" href="podcast.xml">` to the page template.

### 4. Hook into the daily routine
- Update `skills/daily-verse-site-publishing/SKILL.md`: after step 7 (build and validate), run the episode script, then rebuild, then commit and push.
- The episode script must be idempotent: skip the upload if the entry already has `audio`.
- If TTS fails, publish the page anyway without `audio`. A missing episode must never block the daily verse.

### 5. Verify
- `curl -sI https://verse.namike.me/podcast.xml` returns 200 with an XML content type.
- `curl -s -o /dev/null -w '%{http_code}' -H 'Range: bytes=0-1' https://audio.verse.namike.me/<date>.mp3` returns **206**.
- Validate the feed in Podcasts Connect's validator or https://castfeedvalidator.com.
- Private test: in the iPhone Podcasts app, choose Library → … → **Follow a Show by URL** and enter `https://verse.namike.me/podcast.xml`, then play in the car.

### 6. Publish (only if the user chooses public)
- Apple: Podcasts Connect → New Show → RSS feed URL. Review takes about 1–3 days.
- Spotify: Spotify for Creators → add an existing podcast by RSS feed. Ownership is verified by email, so the channel needs an `itunes:owner` → `itunes:email` (ask the user which address).

## Gotchas

- `.assetsignore` controls what is publicly served from the repo root. New `HANDOFF*.md` files are ignored, but check any other new non-site file.
- Service worker `sw.js` caches site assets. Podcast apps don't use it, so no bump is needed for the feed. Bump `CACHE_NAME` only if JS or CSS changes (for example, adding a player).
- Apple caches feed artwork for a long time, so get the cover right before submitting.
- `pubDate` should be the entry date in Europe/London time to match the site's notion of "today".
- After code changes, run `graphify update .` (see `/Users/mikewong/CLAUDE.md`).

## Files to touch

| File | Change |
|---|---|
| `scripts/make_episode.py` (new) | entry → script → Fish Audio → R2 upload → write `audio` into the entry |
| `scripts/build_site.py` | validate optional `audio`; write `podcast.xml` |
| `data/entries/*.json` | gain an optional `audio` object |
| `skills/daily-verse-site-publishing/SKILL.md` | add the episode step to the routine |
| `assets/podcast-cover.jpg` (new) | 1400–3000px square cover art |
| `README.md` | document the feed + R2 bucket |
