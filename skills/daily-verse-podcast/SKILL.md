---
name: Daily verse podcast audio
description: "Write a zh-TW narration script from a daily-verse entry and turn it
  into an mp3 with Fish Audio TTS (make_audio.py). Use when asked for podcast
  audio, a spoken version of a verse entry, or to test a Fish Audio voice."
---

## Procedure

1. **Read the entry.** `data/entries/YYYY-MM-DD.json`. Use only what it says: `refZh`, `quoteZh` (verbatim), `snippet`, `contextParagraphs`, `habits`, `tensions`. Do not add facts that are not in the entry.
2. **Write the script** to a scratch `.txt` file (not inside the repo). Structure:
   1. Greeting with the date and the reference spoken out in full: 雅各書第一章十七節, not 1:17.
   2. The verse, quoted verbatim from `quoteZh`.
   3. One or two sentences of background from `contextParagraphs` / `snippet`.
   4. One practical habit from `habits`, and a tension line if it fits.
   5. A short prayer ending 奉主耶穌的名，阿們。

   Length: about 250 characters per minute of audio. Default about 1 minute (~1,000 UTF-8 bytes).

   Write for the ear. Numbers as words (十二月十日). No URLs, brackets, footnotes or English abbreviations except inside emotion tags. Run the zh-TW prose through `skills/humanizer/SKILL.md`.
3. **Add emotion tags sparingly.** S2 models use square brackets at the start of a passage: `[gentle]` greeting, `[slowly]` verse, `[softly]` prayer. Free-form tags such as `[warm, reflective]` or `[pause]` also work. Never use S1-style `(happy)` parentheses: S2 reads them aloud. More than one tag per paragraph makes the voice sound jumpy.
4. **Generate:**
   ```bash
   python3 -I skills/daily-verse-podcast/make_audio.py script.txt out.mp3
   ```
   Options: `--voice ID` (default `7f92f8afb8ec43bf81429cc1c9199cb1`), `--model` (default `s2.1-pro-free`; `s2.1-pro` needs paid API credit and returns HTTP 402 without it), `--key-file PATH`, `--bitrate 64|128|192`, `--dry-run` to print the request without calling the API.

   API key: `FISH_API_KEY`, or `--key-file`. If you have neither, ask the user for the key through a secret prompt. Never put the key in chat, the repo or a command line.

   Expect about 35 s of generation per minute of audio.
5. **Check:** `afinfo out.mp3 | grep duration` (macOS). Duration should be close to characters ÷ 250 minutes. Tell the user to listen for tag words spoken aloud, misread polyphonic characters (那裏, 轉動) and prayer pacing. You cannot hear the audio, so do not claim it sounds right.

## Not in this skill yet

Hosting (R2), the `<audio>` player and the RSS feed are planned but not built. Do not commit mp3 files to the repo: daily episodes would grow git history by hundreds of MB a year.

## Example script (2026-12-10, James 1:17)

```text
[gentle] 早安，歡迎收聽晨光每日經文。今天是十二月十日，我們一起來讀雅各書第一章十七節。

[slowly] 「各樣美善的恩賜和各樣全備的賞賜都是從上頭來的，從眾光之父那裏降下來的；在他並沒有改變，也沒有轉動的影兒。」

雅各寫這封信的時候，讀者正在面對各樣的試煉。他沒有說苦難會立刻消失，而是把目光帶回那位賜下美善的上帝。「眾光之父」讓人想到創造日月星辰的那一位，日光會移動，影子會轉變，但祂的信實不隨環境改變。

今天可以試一件小事：睡前記下一件收到的好意，哪怕只是有人替你留了門。感謝不必抹去今天難熬的部分，失望和感恩，可以同時存在。

[softly] 我們一起禱告。天父，謝謝你從不改變。在變動的日子裏，幫助我們看見你賜下的美善，也給我們智慧面對眼前的難處。奉主耶穌的名，阿們。
```
