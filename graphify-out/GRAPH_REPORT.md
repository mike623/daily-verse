# Graph Report - daily-verse  (2026-12-07)

## Corpus Check
- 23 files · ~140,850 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .css 1, .webmanifest 1)

## Summary
- 98 nodes · 111 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dcb77b07`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- build_site.py
- Humanizer: remove AI writing patterns
- app.js
- Daily Bible Verse & Reflection — v2 Design Spec (`*.namike.me`)
- C. Inflation and borrowed authority
- daily-verse-site-publishing/SKILL.md
- A. Staging instead of stating
- E. Leftovers from the chat and the draft
- 晨光 · Daily Bible Verse (`EN` + `zh-TW`)
- D. Formatting by rule
- sw.js

## God Nodes (most connected - your core abstractions)
1. `Humanizer: remove AI writing patterns` - 11 edges
2. `Daily Bible Verse & Reflection — v2 Design Spec (`*.namike.me`)` - 8 edges
3. `C. Inflation and borrowed authority` - 8 edges
4. `load_and_validate_entry()` - 7 edges
5. `B. Rhythm by rule` - 7 edges
6. `render_page()` - 6 edges
7. `A. Staging instead of stating` - 6 edges
8. `E. Leftovers from the chat and the draft` - 5 edges
9. `esc()` - 4 edges
10. `build()` - 4 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (12 total, 2 thin omitted)

### Community 0 - "build_site.py"
Cohesion: 0.18
Nodes (9): asset_hash(), bible_permalink(), build(), esc(), load_and_validate_entry(), render_page(), render_word_study(), require_non_empty_str() (+1 more)

### Community 1 - "Humanizer: remove AI writing patterns"
Cohesion: 0.12
Nodes (16): 10. Hyphenated pairs everywhere, 11. Passive voice and missing subjects, 26. Re-explaining what the reader knows, 6. Forced triads, 7. Repeated sentence openings, 8. Dashes as the universal connector, 9. Stacked qualifiers, B. Rhythm by rule (+8 more)

### Community 2 - "app.js"
Cohesion: 0.23
Nodes (9): closeDrawer(), copyText(), formatMonthLabel(), loadArchive(), loadFallbackArchive(), openDrawer(), renderArchiveList(), setBackgroundInert() (+1 more)

### Community 3 - "Daily Bible Verse & Reflection — v2 Design Spec (`*.namike.me`)"
Cohesion: 0.18
Nodes (10): 1. What Changed from v1 → v2, 2. Visual Craft Guardrails, 3. Color Tokens, 4. Typography Pairing & Scale (EN + zh-TW), 5. Layout Hierarchy & Responsive Behavior, 6. Interactive Features & Shortcuts, 7. GitHub Pages Static Architecture (`*.namike.me`), Canvas & Study Tokens (+2 more)

### Community 4 - "C. Inflation and borrowed authority"
Cohesion: 0.25
Nodes (8): 12. Overused AI words, 13. Inflated significance, 14. Vague connection or association, 15. Shallow -ing phrases, 16. Sales language, 17. Borrowed authority, 18. Avoiding is, are, and has, C. Inflation and borrowed authority

### Community 5 - "daily-verse-site-publishing/SKILL.md"
Cohesion: 0.33
Nodes (5): Changing shared assets, Checks before reporting, Page accessibility, Procedure, Reporting

### Community 6 - "A. Staging instead of stating"
Cohesion: 0.33
Nodes (6): 1. Not X but Y, 2. One-line closers and dramatic fragments, 3. Sayings that sound deep, 4. Staged run-up before the point, 5. Arguing with no one, A. Staging instead of stating

### Community 7 - "E. Leftovers from the chat and the draft"
Cohesion: 0.40
Nodes (5): 22. Chatbot residue, 23. Knowledge-limit disclaimers and guesses, 24. A heading repeated in the first sentence, 25. Writing about the document instead of its subject, E. Leftovers from the chat and the draft

### Community 8 - "晨光 · Daily Bible Verse (`EN` + `zh-TW`)"
Cohesion: 0.50
Nodes (3): Build & Deploy, Structure, 晨光 · Daily Bible Verse (`EN` + `zh-TW`)

### Community 9 - "D. Formatting by rule"
Cohesion: 0.50
Nodes (4): 19. Bold as decoration, 20. Decorative headings, 21. Curly quotation marks, D. Formatting by rule

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Humanizer: remove AI writing patterns` connect `Humanizer: remove AI writing patterns` to `D. Formatting by rule`, `C. Inflation and borrowed authority`, `A. Staging instead of stating`, `E. Leftovers from the chat and the draft`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Should `Humanizer: remove AI writing patterns` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `C. Inflation and borrowed authority` connect `C. Inflation and borrowed authority` to `Humanizer: remove AI writing patterns`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._