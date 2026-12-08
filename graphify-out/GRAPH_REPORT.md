# Graph Report - daily-verse  (2026-12-08)

## Corpus Check
- 32 files · ~222,235 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .css 3, .jsonc 2)

## Summary
- 2185 nodes · 2412 edges · 167 communities (21 shown, 146 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d2a13267`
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

## God Nodes (most connected - your core abstractions)
1. `Event` - 25 edges
2. `init()` - 23 edges
3. `Console` - 21 edges
4. `Ne()` - 21 edges
5. `URLSearchParams` - 16 edges
6. `DurableObjectStorage` - 15 edges
7. `Container` - 15 edges
8. `SubtleCrypto` - 14 edges
9. `Element` - 14 edges
10. `Headers` - 14 edges

## Surprising Connections (you probably didn't know these)
- `6. Interactive Features & Shortcuts` --references--> `T()`  [INFERRED]
  design/mock/DESIGN.md → assets/chat.js

## Import Cycles
- None detected.

## Communities (167 total, 146 thin omitted)

### Community 0 - "build_site.py"
Cohesion: 0.18
Nodes (9): asset_hash(), bible_permalink(), build(), esc(), load_and_validate_entry(), render_page(), render_word_study(), require_non_empty_str() (+1 more)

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
Cohesion: 0.05
Nodes (51): allowScripts, workerd@1.20261203.1, dependencies, agents, ai, @cloudflare/ai-chat, workers-ai-provider, zod (+43 more)

### Community 7 - "ServiceWorkerGlobalScope"
Cohesion: 0.04
Nodes (7): AbortSignal, EventSource, EventTarget, MessagePort, ServiceWorkerGlobalScope, WebSocket, WorkerGlobalScope

### Community 8 - "晨光 · Daily Bible Verse (`EN` + `zh-TW`)"
Cohesion: 0.50
Nodes (3): Build & Deploy, Structure, 晨光 · Daily Bible Verse (`EN` + `zh-TW`)

### Community 9 - "Event"
Cohesion: 0.04
Nodes (12): CloseEvent, CustomEvent, EmailEvent, ErrorEvent, Event, ExtendableEvent, FetchEvent, MessageEvent (+4 more)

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
Cohesion: 0.50
Nodes (3): daily-verse-agent, Deploy, Dev

### Community 104 - "BasicImageTransformations"
Cohesion: 0.67
Nodes (3): BasicImageTransformations, RequestInitCfPropertiesImage, RequestInitCfPropertiesImageDraw

### Community 117 - "RequestInitCfPropertiesVaryHeader"
Cohesion: 0.67
Nodes (3): RequestInitCfPropertiesVaryAcceptHeader, RequestInitCfPropertiesVaryAcceptLanguageHeader, RequestInitCfPropertiesVaryHeader

### Community 165 - "assets/chat.js"
Cohesion: 0.07
Nodes (51): _acceptOpen(), _addListeners(), be(), _clearTimeouts(), close(), _connect(), constructor(), _debug() (+43 more)

### Community 166 - "init"
Cohesion: 0.16
Nodes (31): agentEndpoint(), allowedUrl(), appendInline(), el(), init(), armIdle(), autosize(), build() (+23 more)

## Knowledge Gaps
- **13 isolated node(s):** `esbuild`, `typescript`, `wrangler`, `RFC-5246`, `RFC-2253` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1823 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **146 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `URLPattern` connect `URLPattern` to `worker-configuration.d.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `init()` (e.g. with `client/chat.js` and `open()`) actually correct?**
  _`init()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `esbuild`, `typescript`, `wrangler` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Humanizer: remove AI writing patterns` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Why does `Console` connect `Console` to `worker-configuration.d.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `worker-configuration.d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0020429009193054137 - nodes in this community are weakly interconnected._
- **Why does `URL` connect `URL` to `worker-configuration.d.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._