#!/usr/bin/env python3
"""Turn a narration script into an mp3 with the Fish Audio TTS API.

Standard library only. Usage:
  python3 make_audio.py script.txt out.mp3 [--voice ID] [--model NAME] [--key-file PATH] [--dry-run]

API key: --key-file, else $FISH_API_KEY.
"""
import argparse, json, os, sys, time, urllib.error, urllib.request

API = "https://api.fish.audio/v1/tts"
DEFAULT_VOICE = "7f92f8afb8ec43bf81429cc1c9199cb1"
DEFAULT_MODEL = "s2.1-pro-free"  # paid: s2.1-pro (needs API credit, separate from subscription)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("script", help="UTF-8 text file, or - for stdin")
    p.add_argument("out", help="output .mp3 path")
    p.add_argument("--voice", default=DEFAULT_VOICE)
    p.add_argument("--model", default=DEFAULT_MODEL)
    p.add_argument("--key-file")
    p.add_argument("--bitrate", type=int, default=64, choices=[64, 128, 192])
    p.add_argument("--dry-run", action="store_true", help="print request, do not call the API")
    a = p.parse_args()

    text = (sys.stdin if a.script == "-" else open(a.script, encoding="utf-8")).read().strip()
    if not text:
        sys.exit("script is empty")
    body = {"text": text, "reference_id": a.voice, "format": "mp3",
            "mp3_bitrate": a.bitrate, "normalize": True, "latency": "normal"}
    if a.dry_run:
        print(json.dumps({"model": a.model, **body}, ensure_ascii=False, indent=2))
        print(f"{len(text.encode())} UTF-8 bytes", file=sys.stderr)
        return

    key = open(a.key_file).read().strip() if a.key_file else os.environ.get("FISH_API_KEY", "")
    if not key:
        sys.exit("no API key: set FISH_API_KEY or pass --key-file")

    req = urllib.request.Request(API, data=json.dumps(body).encode(), headers={
        "Authorization": f"Bearer {key}", "Content-Type": "application/json", "model": a.model})
    t = time.time()
    for attempt in range(3):  # ponytail: retry only 429/5xx, 3 tries
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                audio = r.read()
            break
        except urllib.error.HTTPError as e:
            msg = e.read()[:500].decode(errors="replace")
            if e.code in (429, 500, 502, 503, 504) and attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            sys.exit(f"HTTP {e.code}: {msg}")
    if len(audio) < 1000:
        sys.exit(f"suspiciously small response ({len(audio)} bytes): {audio[:200]!r}")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, "wb") as f:
        f.write(audio)
    print(f"{a.out}: {len(text.encode())} bytes in, {len(audio)} bytes mp3, "
          f"model {a.model}, {time.time() - t:.0f}s")


if __name__ == "__main__":
    main()
