# Graph Report - daily-verse  (2026-12-10)

## Corpus Check
- 39 files · ~231,861 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 4, .css 3, .jsonc 2)

## Summary
- 2251 nodes · 2523 edges · 177 communities (31 shown, 146 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `21943833`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- build_site.py
- Humanizer: remove AI writing patterns
- app.js
- Daily Bible Verse & Reflection — v2 Design Spec (`*.namike.me`)
- worker-configuration.d.ts
- daily-verse-site-publishing/SKILL.md
- index.ts
- ServiceWorkerGlobalScope
- 晨光 · Daily Bible Verse (`EN` + `zh-TW`)
- Event
- WebSocketRequestResponsePair
- index.js
- ArtifactsRepo
- Console
- TransformStream
- URL
- URLSearchParams
- Container
- DurableObjectStorage
- BrowserRun
- Element
- Headers
- SubtleCrypto
- Blob
- Body
- FormData
- URLPattern
- compilerOptions
- DurableObjectState
- Flagship
- WorkerEntrypoint
- StreamError
- Span
- R2ObjectBody
- AgentMemoryProfile
- ByteLengthQueuingStrategy
- WritableStream
- DurableObject
- DurableObjectTransaction
- ReadableStream
- Socket
- WorkflowInstance
- WritableStreamDefaultWriter
- Ai
- AiSearchInstance
- DurableObjectNamespace
- R2Bucket
- Vectorize
- AiSearchNamespace
- ReadableStreamBYOBReader
- VectorizeIndex
- AiSearchItem
- AiSearchItems
- Artifacts
- D1Database
- D1PreparedStatement
- ImageHandle
- KVNamespace
- ReadableByteStreamController
- ReadableStreamDefaultReader
- StreamScopedCaptions
- TextDecoder
- tracing
- AiGateway
- Comment
- DurableObjectFacets
- ForwardableEmailMessage
- ExecutionContext
- HostedImagesBinding
- HTMLRewriter
- HTMLRewriterDocumentContentHandlers
- ReadableStreamBYOBRequest
- ReadableStreamDefaultController
- StreamBinding
- StreamVideoHandle
- StreamWatermarks
- SyncKvStorage
- Table
- Text
- TextEncoder
- TransformStreamDefaultController
- Workflow
- daily-verse-agent
- AbortController
- AiSearchJob
- AiSearchJobs
- AutoRAG
- cache
- Crypto
- D1DatabaseSession
- EndTag
- ExecProcess
- HTMLRewriterElementContentHandlers
- ImagesBinding
- ImageTransformationResult
- ImageTransformer
- MediaTransformationResult
- Module
- Performance
- Queue
- R2MultipartUpload
- StreamScopedDownloads
- WorkflowEntrypoint
- AgentMemoryNamespace
- BasicImageTransformations
- CacheContext
- ColoLocalActorNamespace
- DurableObjectId
- Global
- HelloWorldBinding
- HyperdriveDynamicApi
- MediaTransformer
- Memory
- Message
- MessageBatch
- NodeStyleServer
- PipelineTransformationEntrypoint
- RequestInitCfPropertiesVaryHeader
- SqlStorage
- ToMarkdownService
- WorkerLoader
- WorkerStub
- WorkflowStep
- WritableStreamDefaultController
- AnalyticsEngineDataset
- AnalyticsSQLBinding
- __BaseEnv_Env
- CacheStorage
- CloudflareAccessContext
- CompileError
- DispatchNamespace
- DocumentEnd
- EventListenerObject
- Hyperdrive
- IncomingRequestCfPropertiesBotManagement
- Instance
- MediaBinding
- MediaTransformationGenerator
- MessageChannel
- Navigator
- NonRetryableError
- OidcTokenBinding
- Pipeline
- ProcessEnv
- R2Checksums
- RateLimit
- RealtimeKitBinding
- ResponseFunctionToolCall
- RpcTarget
- RuntimeError
- ScheduledController
- Scheduler
- SecretsStoreSecret
- SendEmail
- StreamVideos
- TraceItemFetchEventInfoRequest
- UnsafeTraceMetrics
- WebSearch
- Base_Ai_Cf_Google_Gemma_4_26B_A4B_It
- __DURABLE_OBJECT_BRAND
- onRequest
- __RPC_STUB_BRAND
- __RPC_TARGET_BRAND
- __WORKER_ENTRYPOINT_BRAND
- __WORKFLOW_ENTRYPOINT_BRAND
- assets/chat.js
- init
- package.json
- scripts
- dependencies
- smoke.mjs
- devDependencies
- Build steps
- Handoff
- main
- load_and_validate_entry
- daily-verse-podcast/SKILL.md

## God Nodes (most connected - your core abstractions)
1. `init()` - 29 edges
2. `fe()` - 27 edges
3. `Event` - 25 edges
4. `Console` - 21 edges
5. `URLSearchParams` - 16 edges
6. `DurableObjectStorage` - 15 edges
7. `Container` - 15 edges
8. `SubtleCrypto` - 14 edges
9. `Element` - 14 edges
10. `Headers` - 14 edges

## Surprising Connections (you probably didn't know these)
- `6. Interactive Features & Shortcuts` --references--> `A()`  [INFERRED]
  design/mock/DESIGN.md → assets/chat.js
- `Current State` --references--> `main()`  [INFERRED]
  HANDOFF.md → skills/daily-verse-podcast/make_audio.py
- `Dependencies in Run Order` --references--> `main()`  [INFERRED]
  HANDOFF.md → skills/daily-verse-podcast/make_audio.py
- `Goal` --references--> `main()`  [INFERRED]
  HANDOFF.md → skills/daily-verse-podcast/make_audio.py
- `晨光 · Daily Bible Verse (`EN` + `zh-TW`)` --references--> `main()`  [INFERRED]
  README.md → skills/daily-verse-podcast/make_audio.py

## Import Cycles
- None detected.

## Communities (177 total, 146 thin omitted)

### Community 0 - "build_site.py"
Cohesion: 0.16
Nodes (7): asset_hash(), build(), esc(), render_page(), source_html(), render_podcast(), render_word_study()

### Community 1 - "Humanizer: remove AI writing patterns"
Cohesion: 0.05
Nodes (39): 10. Hyphenated pairs everywhere, 11. Passive voice and missing subjects, 12. Overused AI words, 13. Inflated significance, 14. Vague connection or association, 15. Shallow -ing phrases, 16. Sales language, 17. Borrowed authority (+31 more)

### Community 2 - "app.js"
Cohesion: 0.23
Nodes (9): closeDrawer(), copyText(), formatMonthLabel(), loadArchive(), loadFallbackArchive(), openDrawer(), renderArchiveList(), setBackgroundInert() (+1 more)

### Community 3 - "Daily Bible Verse & Reflection — v2 Design Spec (`*.namike.me`)"
Cohesion: 0.18
Nodes (10): 1. What Changed from v1 → v2, 2. Visual Craft Guardrails, 3. Color Tokens, 4. Typography Pairing & Scale (EN + zh-TW), 5. Layout Hierarchy & Responsive Behavior, 6. Interactive Features & Shortcuts, 7. GitHub Pages Static Architecture (`*.namike.me`), Canvas & Study Tokens (+2 more)

### Community 4 - "worker-configuration.d.ts"
Cohesion: 0.00
Nodes (975): AgentMemoryGetSummaryOptions, AgentMemoryGetSummaryResponse, AgentMemoryIncomingMemory, AgentMemoryIngestOptions, AgentMemoryListMemoriesOptions, AgentMemoryListMemoriesResult, AgentMemoryMemory, AgentMemoryMemoryListEntry (+967 more)

### Community 5 - "daily-verse-site-publishing/SKILL.md"
Cohesion: 0.33
Nodes (5): Changing shared assets, Checks before reporting, Page accessibility, Procedure, Reporting

### Community 6 - "index.ts"
Cohesion: 0.24
Nodes (16): buildTools(), contextBlock(), dateIn(), dayPageUrl(), Entry, fetch(), fetchJson(), fixedReply() (+8 more)

### Community 7 - "ServiceWorkerGlobalScope"
Cohesion: 0.04
Nodes (7): AbortSignal, EventSource, EventTarget, MessagePort, ServiceWorkerGlobalScope, WebSocket, WorkerGlobalScope

### Community 8 - "晨光 · Daily Bible Verse (`EN` + `zh-TW`)"
Cohesion: 0.50
Nodes (3): Build & Deploy, Structure, 晨光 · Daily Bible Verse (`EN` + `zh-TW`)

### Community 9 - "Event"
Cohesion: 0.04
Nodes (12): CloseEvent, CustomEvent, EmailEvent, ErrorEvent, Event, ExtendableEvent, FetchEvent, MessageEvent (+4 more)

### Community 11 - "index.js"
Cohesion: 0.53
Nodes (3): fetch(), parseRange(), serveAudio()

### Community 12 - "ArtifactsRepo"
Cohesion: 0.07
Nodes (7): ArtifactsRepo, Disposable, HyperdriveDynamic, RealtimeKitMeeting, SqlStorageCursor, StubBase, WorkflowInstanceSubscription

### Community 14 - "TransformStream"
Cohesion: 0.10
Nodes (7): CompressionStream, DecompressionStream, FixedLengthStream, IdentityTransformStream, TextDecoderStream, TextEncoderStream, TransformStream

### Community 24 - "Body"
Cohesion: 0.15
Nodes (3): Body, Request, Response

### Community 27 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, isolatedModules, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+3 more)

### Community 31 - "StreamError"
Cohesion: 0.18
Nodes (11): AlreadyUploadedError, BadRequestError, ForbiddenError, InternalError, InvalidURLError, MaxFileSizeError, NotFoundError, QuotaReachedError (+3 more)

### Community 35 - "ByteLengthQueuingStrategy"
Cohesion: 0.22
Nodes (3): ByteLengthQueuingStrategy, CountQueuingStrategy, QueuingStrategy

### Community 82 - "daily-verse-agent"
Cohesion: 0.40
Nodes (4): daily-verse-agent, Deploy, Dev, Site client

### Community 104 - "BasicImageTransformations"
Cohesion: 0.67
Nodes (3): BasicImageTransformations, RequestInitCfPropertiesImage, RequestInitCfPropertiesImageDraw

### Community 117 - "RequestInitCfPropertiesVaryHeader"
Cohesion: 0.67
Nodes (3): RequestInitCfPropertiesVaryAcceptHeader, RequestInitCfPropertiesVaryAcceptLanguageHeader, RequestInitCfPropertiesVaryHeader

### Community 165 - "assets/chat.js"
Cohesion: 0.06
Nodes (55): A(), _acceptOpen(), _addListeners(), _clearTimeouts(), close(), _connect(), constructor(), De() (+47 more)

### Community 166 - "init"
Cohesion: 0.14
Nodes (37): agentEndpoint(), allowedUrl(), appendInline(), el(), init(), armIdle(), autosize(), build() (+29 more)

### Community 167 - "package.json"
Cohesion: 0.13
Nodes (14): allowScripts, workerd@1.20261203.1, name, private, type, version, ai, @cloudflare/ai-chat (+6 more)

### Community 168 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build:client, deploy, dev, smoke, typecheck, types

### Community 169 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, agents, ai, @cloudflare/ai-chat, workers-ai-provider, zod

### Community 170 - "smoke.mjs"
Cohesion: 0.33
Nodes (4): client, history, questions, agents

### Community 171 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, esbuild, partysocket, typescript, wrangler

### Community 172 - "Build steps"
Cohesion: 0.15
Nodes (12): 1. R2 bucket + public domain (one-time), 2. Generate audio (new script, e.g. `scripts/make_episode.py`, stdlib only like `build_site.py`), 4. Hook into the daily routine, 5. Verify, 6. Publish (only if the user chooses public), Build steps, Decisions already made, Files to touch (+4 more)

### Community 173 - "Handoff"
Cohesion: 0.18
Nodes (10): Current Best Theory, Current State, Dependencies in Run Order, Files in Play, Goal, Handoff, Key Constraints, Memory Pointers (+2 more)

### Community 175 - "load_and_validate_entry"
Cohesion: 0.31
Nodes (6): 3. Feed generation in `scripts/build_site.py`, bible_permalink(), load_and_validate_entry(), require_non_empty_str(), require_url(), validate_audio()

### Community 176 - "daily-verse-podcast/SKILL.md"
Cohesion: 0.50
Nodes (3): Example script (2026-12-10, James 1:17), Not in this skill yet, Procedure

## Knowledge Gaps
- **13 isolated node(s):** `esbuild`, `typescript`, `wrangler`, `RFC-5246`, `RFC-2253` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1854 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **146 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `agents` connect `smoke.mjs` to `index.ts`, `package.json`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `init()` (e.g. with `client/chat.js` and `open()`) actually correct?**
  _`init()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `esbuild`, `typescript`, `wrangler` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Humanizer: remove AI writing patterns` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Why does `q()` connect `assets/chat.js` to `smoke.mjs`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `fe()` (e.g. with `assets/chat.js` and `I()`) actually correct?**
  _`fe()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `worker-configuration.d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0020429009193054137 - nodes in this community are weakly interconnected._