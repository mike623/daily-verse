# Handoff: Daily Verse podcast → Apple Podcasts / Spotify / CarPlay

> Updated: 2026-12-10
> Project: Daily Bible Verse (`/Users/mikewong/workspace/daily-verse`, live at https://verse.namike.me)
> Status: **Working end to end.** Feed live, episode 1 plays in Apple Podcasts and CarPlay. User confirmed it with Follow a Show by URL. Not yet public on Apple or Spotify. New episodes are still a manual step.

## Goal

Listen to each day's entry in the car. CarPlay can't run the website or PWA, but it does run podcast apps. So we publish one RSS feed that Apple Podcasts, Spotify, Pocket Casts and Overcast all read, and each shows it in CarPlay.

```
entry JSON ──► zh-TW script ──► Fish Audio TTS (make_audio.py) ──► mp3
                                                                   │ wrangler r2 object put
                                                                   ▼
                     R2 bucket daily-verse-audio ──► site Worker /audio/<key>.mp3 (Range/206)
                                                                   ▲ enclosure url
entry.audio {url,bytes,duration} ──► build_site.py ──► podcast.xml ──► podcast apps ──► CarPlay
```

## What's built (commit d790f04)

| Piece | Where | Notes |
|---|---|---|
| R2 bucket | `daily-verse-audio` (Cloudflare account of `wrangler whoami`) | holds `2026-12-10-v1.mp3` (probe, 64 kbps mono, 515342 bytes, 64 s) |
| Audio serving | `worker/src/index.js` → `serveAudio()`; binding `AUDIO` in `wrangler.jsonc` | `GET/HEAD /audio/<key>.mp3`, single-range 206, 416 on bad range, `immutable` caching. Check: `node worker/test_range.mjs` |
| Feed | `scripts/build_site.py` → `validate_audio()`, `render_podcast()`; output `podcast.xml` at repo root | Only entries with `audio` become episodes. `guid` = date. `pubDate` = 05:00 Europe/London. Includes `atom:link rel=self`. |
| Entry field | `data/entries/2026-12-10.json` | `"audio": {"url": "https://verse.namike.me/audio/2026-12-10-v1.mp3", "bytes": 515342, "duration": 64}` |
| Cover | `assets/podcast-cover.jpg` (1400×1400 RGB, no alpha), source `design/podcast-cover.svg` | Re-render: `rsvg-convert -w 1400 -h 1400 design/podcast-cover.svg -o c.png && magick c.png -background '#161412' -flatten -strip -quality 90 assets/podcast-cover.jpg` |
| TTS tool | `skills/daily-verse-podcast/` (`SKILL.md`, `make_audio.py`) | Made in another session; **untracked, not committed yet**. Key from `FISH_API_KEY` or `--key-file`. Default model `s2.1-pro-free`, 64 kbps. |

**Change from the original plan:** audio is served by the site Worker at `https://verse.namike.me/audio/…`, not by a custom R2 domain `audio.verse.namike.me`. Adding that domain needs the namike.me zone ID, which wasn't available. The Worker route uses the same domain and needs no extra DNS.

## Add an episode (manual recipe, today)

```bash
D=2026-12-11; V=v1
# 1. script + mp3: follow skills/daily-verse-podcast/SKILL.md
python3 -I skills/daily-verse-podcast/make_audio.py /path/script.txt /tmp/$D.mp3
# 2. upload
npx wrangler r2 object put daily-verse-audio/$D-$V.mp3 --file /tmp/$D.mp3 --content-type audio/mpeg --remote
# 3. bytes + duration
stat -f%z /tmp/$D.mp3; afinfo /tmp/$D.mp3 | grep duration     # round duration to int seconds
# 4. append to data/entries/$D.json as the LAST key, without reformatting the file:
#    "audio": {"url": "https://verse.namike.me/audio/$D-$V.mp3", "bytes": N, "duration": S}
# 5. build, commit, push (Workers Builds deploys)
python3 scripts/build_site.py
```

**Edit the entry JSON by text insertion, not `json.dumps`.** The files use compact one-line objects in arrays, and re-dumping produces a big formatting-only diff.

**Re-recording a day:** upload `-v2.mp3` and change only `audio.url`, `bytes` and `duration`. **Never change `guid`** (the date). Apps key episodes on it.

## Next work (in order)

1. **Commit `skills/daily-verse-podcast/`.** It is currently untracked. Then update its "Not in this skill yet" section, because hosting and the feed are built now. Point it to the recipe above.
2. **Hook into the daily routine.** In `skills/daily-verse-site-publishing/SKILL.md`, after step 7 (build and validate), add: write the script → `make_audio.py` → upload → add `audio` → rebuild. Rules:
   - Skip if the entry already has `audio` (idempotent).
   - If TTS or upload fails, publish the page anyway without `audio`. The daily verse must never wait on audio.
   - The routine needs `FISH_API_KEY` available wherever it runs.
3. **Optional helper script.** Steps 2–4 of the recipe could become `scripts/attach_audio.py <date> <mp3>`, which would upload, measure and insert the field. Worth doing once the routine runs it daily.
4. **Public registration (needs the user):**
   - **Spotify** needs an owner email in the feed for its verification code. Set `PODCAST_OWNER_EMAIL` in `scripts/build_site.py`; it is empty now, so `itunes:owner` is omitted. The email is public in the feed, so ask the user which address to use and never infer it. Then go to Spotify for Creators → "Find an existing podcast" → feed URL.
   - **Apple:** Podcasts Connect → ＋ New Show → "Add a show with an RSS feed" → `https://verse.namike.me/podcast.xml`. Review takes about 1–3 days. Run its feed validation first; no external validator has been run yet.
   - **Decide about the probe** before going public. Episode 1 is the probe recording; re-record it as `-v2` if it isn't final quality.
5. **Open content decisions:**
   - Episode length: about 1 minute now (verse + short reflection + prayer). Longer, with life cards?
   - Single narrator (current voice `7f92f8afb8ec43bf81429cc1c9199cb1`) or two hosts?
   - Backfill the 16 older entries?
6. **Optional:** add `<link rel="alternate" type="application/rss+xml" href="/podcast.xml">` to the page template, and/or an `<audio>` player on day pages. The player changes JS/CSS, so bump `CACHE_NAME` in `sw.js`.

## Verify (after any change)

```bash
U=https://verse.namike.me
curl -sI $U/podcast.xml | grep -iE '^(HTTP|content-type)'                 # 200, application/xml
curl -s -o /dev/null -w '%{http_code}\n' -H 'Range: bytes=0-1' $U/audio/<key>.mp3   # 206
python3 -c "import xml.etree.ElementTree as E; E.parse('podcast.xml')"   # local well-formed
node worker/test_range.mjs                                               # range parser
```

Workers Builds takes 1–2 minutes after a push. Static files (`podcast.xml`) go live before the Worker route does.

## Gotchas

- `.assetsignore` decides what is public from the repo root. `HANDOFF*.md`, `worker/`, `scripts/`, `skills/` and `design/` are excluded. Any other new non-site file at the root becomes public.
- Don't commit mp3s to git. The repo is about 441M already.
- `scripts/__pycache__/build_site.cpython-314.pyc` is tracked and changes on every build. Leave it out of commits (`git checkout scripts/__pycache__`).
- Apple caches cover art for a long time, so finalise the cover before public submission.
- Fish Audio: S2 uses `[tag]` emotion tags; S1-style `(tag)` gets read aloud. `s1` retires on 2026-12-31. Rate limits are by concurrency, so generate sequentially.
- After code changes, run `graphify update .`.
- Older `HANDOFF.md` (the daily routine, from another session) is untracked; leave it alone.
