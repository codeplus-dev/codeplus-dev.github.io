/* ==========================================================================
   CODE+ (@codeplusdev) — LIVE CONTENT, REAL YOUTUBE LINKS & CONFIG
   All 19 uploaded 4K videos + 3 GitHub repositories + Web3Forms Key
   ========================================================================== */

const SITE_CONFIG = {
  WEB3FORMS_ACCESS_KEY: "4e198e92-e0b1-4440-994e-84208dbe9717",
  YOUTUBE_CHANNEL: "https://www.youtube.com/@codeplusdev",
  X_URL: "https://x.com/codeplus_dev",
  GITHUB_ORG: "https://github.com/codeplus-dev",
};

const SCHEMATIC_NODES = {
  axum: {
    file: "src/main.rs",
    role: "HTTP GATEWAY",
    desc: "Axum 0.7 routes /api/orders, /ws, and /metrics behind TraceLayer, atomic Prometheus timing, and Redis rate limiting.",
    code: `Router::new()
  .route("/api/orders", post(create_order))
  .route("/api/orders/:id", get(get_order))
  .route("/ws", get(ws::ws_handler))
  .route("/metrics", get(move || ready(prom.render())))`,
  },
  grpc: {
    file: "src/grpc_engine.rs",
    role: "HTTP/2 BINARY RPC",
    desc: "Embedded Tonic 0.12 OrderEngine validates Protobuf SubmitOrder calls, writes PENDING rows, and publishes durable events.",
    code: `let row = sqlx::query("INSERT INTO orders ... 'PENDING'")
  .bind(id).bind(&item).bind(r.amount_cents)
  .fetch_one(&self.db).await?;
self.js.publish("orders.created", bytes.into()).await?;`,
  },
  postgres: {
    file: "migrations/001_init.sql",
    role: "LEDGER STORAGE",
    desc: "PostgreSQL 16 with a 10-connection SQLx pool and automatic schema migrations executed at startup.",
    code: `CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY,
  item TEXT NOT NULL,
  amount_cents BIGINT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING'
);`,
  },
  redis: {
    file: "src/cache.rs",
    role: "CACHE & PUB/SUB",
    desc: "Atomic INCR + EXPIRE rate limiting (HTTP 429), 30s Cache-Aside order reads, and live Pub/Sub WebSocket fanout.",
    code: `let n: u64 = c.incr(&rl_key, 1u64).await?;
if n == 1 { let _: () = c.expire(&rl_key, 60).await?; }
Ok(n <= max) // RATE_LIMIT_MAX=10`,
  },
  nats: {
    file: "src/worker.rs",
    role: "DURABLE QUEUE",
    desc: "NATS 2.10 JetStream pull worker (max_deliver=3) with exponential backoff NAK retries and PULSE_DLQ isolation.",
    code: `if attempt < MAX_DELIVER {
  let secs = 2_u64.pow((attempt - 1) as u32);
  m.ack_with(AckKind::Nak(Some(Duration::from_secs(secs)))).await;
} else {
  js.publish("orders.dlq", m.payload.clone()).await;
}`,
  },
  prom: {
    file: "prometheus.yml",
    role: "TELEMETRY TSDB",
    desc: "Lock-free atomic counters, active_in_flight gauges, and p95/p99 histograms scraped every 5 seconds into Grafana.",
    code: `global:
  scrape_interval: 5s
scrape_configs:
  - job_name: "distributed_pulse_platform"
    static_configs: [{ targets: ["host.docker.internal:3000"] }]`,
  },
};

const REPOS = [
  {
    idx: "REPO 01",
    meta: "PART 01 • 7 VIDEOS",
    name: "rust-masterclass-2026",
    desc: "Ownership, borrowing, structs & enums, zero-crash error handling with ?, production CLI capstone, and the 2026 roadmap.",
    url: "https://github.com/codeplus-dev/rust-masterclass-2026",
  },
  {
    idx: "REPO 02",
    meta: "PART 02 • 6 EPISODES",
    name: "rust-masterclass-2026-part-2",
    desc: "Async Tokio concurrency, Axum REST APIs, SQLx Postgres 16, Argon2/JWT auth middleware, JSON tracing, and enterprise capstone.",
    url: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
  },
  {
    idx: "REPO 03",
    meta: "PART 03 • 6 EPISODES",
    name: "rust-masterclass-2026-part-3",
    desc: "Redis 7 cache & HTTP 429, WebSockets Pub/Sub, Tonic gRPC, NATS JetStream DLQ, Prometheus/Grafana, and Distributed Pulse.",
    url: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3",
  },
];

const EPISODES = [
  // PART 3 — DISTRIBUTED & REAL-TIME RUST SYSTEMS (6 Live Videos)
  {
    no: "01",
    series: "part3",
    seriesLabel: "03 / FINALE",
    title: "The Ultimate Rust Microservice Capstone: Axum, gRPC, Redis, NATS & Grafana",
    sub: "Unites all 5 distributed pillars in one live 5-container local platform with zero cloud bills.",
    duration: "25:29",
    tags: ["Axum", "gRPC", "Redis", "NATS", "Prometheus"],
    ytUrl: "https://www.youtube.com/watch?v=TBv3iUWFYoI",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3/tree/main/Episode_6/distributed_pulse_platform",
    cli: "cd Episode_6/distributed_pulse_platform && docker compose up -d && cargo run --release",
    takeaways: [
      "5-container Docker Compose stack: Postgres 16, Redis 7, NATS 2.10, Prometheus & Grafana",
      "Atomic Redis INCR rate limiting (HTTP 429) & 30s Cache-Aside order reads",
      "Durable JetStream worker with exponential backoff NAK & PULSE_DLQ isolation",
      "Split-terminal live verification: websocat, curl -i, /metrics & Ctrl+C drain",
    ],
  },
  {
    no: "02",
    series: "part3",
    seriesLabel: "03 / EP 05",
    title: "Live Prometheus & Grafana Metrics in Rust Axum (Lock-Free Observability)",
    sub: "Atomic counters, active_in_flight gauges & custom histogram latency buckets in Axum.",
    duration: "10:31",
    tags: ["Prometheus", "Grafana", "metrics", "Axum"],
    ytUrl: "https://www.youtube.com/watch?v=BAdVLQl2nHg",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3/tree/main/Episode_5/rust_metrics_obs",
    cli: "cd Episode_5/rust_metrics_obs && docker compose up -d && cargo run --release",
    takeaways: [
      "Zero-contention atomics via metrics 0.24 & metrics-exporter-prometheus",
      "MatchedPath label normalization to prevent cardinality explosions",
      "5-second Prometheus scrape config connected to Grafana 11.3 on port 3001",
    ],
  },
  {
    no: "03",
    series: "part3",
    seriesLabel: "03 / EP 04",
    title: "Event-Driven Queues, Exponential Backoff & DLQ (NATS JetStream)",
    sub: "Durable pull consumers, NAK backoff retries & Dead-Letter Queue isolation in Rust.",
    duration: "13:01",
    tags: ["NATS", "JetStream", "DLQ", "async-nats"],
    ytUrl: "https://www.youtube.com/watch?v=-_Sj20F1cSg",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3/tree/main/Episode_4/rust-event-workers",
    cli: "cd Episode_4/rust-event-workers && docker compose up -d && cargo run --release",
    takeaways: [
      "Lightweight 20MB NATS 2.10 Alpine container with JetStream disk persistence",
      "Idempotent ORDERS WorkQueue and ORDERS_DLQ stream provisioning",
      "Exponential backoff retries via AckKind::Nak(Some(delay)) with max_deliver=3",
    ],
  },
  {
    no: "04",
    series: "part3",
    seriesLabel: "03 / EP 03",
    title: "gRPC, Tonic, Protobuf & Live HTTP/2 Streams",
    sub: "Strongly typed unary RPCs and real-time binary server streaming over HTTP/2.",
    duration: "13:13",
    tags: ["gRPC", "Tonic", "Protobuf", "HTTP/2"],
    ytUrl: "https://www.youtube.com/watch?v=F7zQWQLWOtg",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3/tree/main/Episode_3/grpc_tonic_orders",
    cli: "cd Episode_3/grpc_tonic_orders && cargo run --bin grpc-server --release",
    takeaways: [
      "Compile-time Protobuf code generation in build.rs with tonic-build",
      "Binary HTTP/2 multiplexing with strict typed contracts",
      "Server-side streaming order events consumed live by async clients",
    ],
  },
  {
    no: "05",
    series: "part3",
    seriesLabel: "03 / EP 02",
    title: "Real-Time WebSockets & Redis Pub/Sub in Rust",
    sub: "Split full-duplex Axum sockets with tokio::select! and sub-ms broadcast fanout.",
    duration: "13:37",
    tags: ["WebSockets", "Redis Pub/Sub", "Tokio"],
    ytUrl: "https://www.youtube.com/watch?v=YpmNW2FoD28",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3/tree/main/Episode_2/axum_ws_realtime",
    cli: "cd Episode_2/axum_ws_realtime && docker compose up -d && cargo run --release",
    takeaways: [
      "Redis Pub/Sub subscriber forwarding into tokio::sync::broadcast",
      "Zero-leak disconnect handling and graceful close frames",
      "Multi-client real-time push verified with websocat",
    ],
  },
  {
    no: "06",
    series: "part3",
    seriesLabel: "03 / EP 01",
    title: "45ms to 0.3ms! Redis Cache-Aside & Atomic Rate Limiting in Axum",
    sub: "Cut hot-path read latency with Redis 7 JSON caching and enforce HTTP 429 limits.",
    duration: "11:40",
    tags: ["Redis", "Cache-Aside", "HTTP 429"],
    ytUrl: "https://www.youtube.com/watch?v=7uGv_7hpFS8",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-3/tree/main/Episode_1/axum_redis_cache",
    cli: "cd Episode_1/axum_redis_cache && docker compose up -d && cargo run --release",
    takeaways: [
      "Connection-pooled deadpool-redis with automatic TTL expiration",
      "Atomic INCR + EXPIRE sliding-window middleware returning Retry-After: 60",
      "Shielding Postgres from repetitive hot read traffic",
    ],
  },

  // PART 2 — PRODUCTION SYSTEMS (6 Live Videos)
  {
    no: "07",
    series: "part2",
    seriesLabel: "02 / EP 06",
    title: "Build a Complete Enterprise Rust Microservice (Capstone)",
    sub: "Axum, SQLx PostgreSQL 16, Argon2/JWT auth, JSON tracing & Docker Compose.",
    duration: "30:01",
    tags: ["Axum", "SQLx", "JWT", "Docker"],
    ytUrl: "https://www.youtube.com/watch?v=79R94OFWCFU",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
    cli: "docker compose up -d db && cargo run --release",
    takeaways: [
      "Complete register/login/orders API secured with Argon2id + Bearer JWT",
      "Unified AppError JSON responses with zero leaked internals",
      "Zero-drop SIGTERM / Ctrl+C graceful request draining",
    ],
  },
  {
    no: "08",
    series: "part2",
    seriesLabel: "02 / EP 05",
    title: "Production Error Handling, Tracing & Graceful Shutdown",
    sub: "Structured JSON logs with tracing-subscriber & zero-drop Axum shutdown signals.",
    duration: "10:21",
    tags: ["Tracing", "Errors", "Shutdown"],
    ytUrl: "https://www.youtube.com/watch?v=JyCaXIJK4dw",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
    cli: "cargo check && cargo run --release",
    takeaways: [
      "Machine-readable JSON logs ready for Loki, Datadog, or CloudWatch",
      "Clean IntoResponse error mapping with zero panics",
      "Signal listeners draining in-flight HTTP requests safely",
    ],
  },
  {
    no: "09",
    series: "part2",
    seriesLabel: "02 / EP 04",
    title: "Rust JWT Auth & Axum Middleware (Argon2 + Stateless Security)",
    sub: "Protect endpoints with memory-hard Argon2id hashing and custom Tower auth guards.",
    duration: "09:07",
    tags: ["JWT", "Argon2", "Middleware"],
    ytUrl: "https://www.youtube.com/watch?v=Y88M08V9KjM",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
    cli: "cargo run --release",
    takeaways: [
      "Stateless HMAC-SHA256 JWT verification in nanoseconds",
      "Memory-hard Argon2id hashing resisting GPU brute-force attacks",
      "Reusable Tower middleware injecting typed CurrentUser extensions",
    ],
  },
  {
    no: "10",
    series: "part2",
    seriesLabel: "02 / EP 03",
    title: "Rust SQLx & PostgreSQL: Compile-Time Checked Web APIs",
    sub: "Zero ORM bloat with connection pools, auto migrations & verified SQL queries.",
    duration: "07:49",
    tags: ["SQLx", "PostgreSQL", "Axum"],
    ytUrl: "https://www.youtube.com/watch?v=4d0hcC27Kg8",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
    cli: "docker compose up -d && cargo run",
    takeaways: [
      "Shared PgPool connection management inside Axum AppState",
      "Automatic SQLx schema migrations synchronized on startup",
      "Sub-millisecond async queries with full type safety",
    ],
  },
  {
    no: "11",
    series: "part2",
    seriesLabel: "02 / EP 02",
    title: "Rust Axum Full Crash Course: Building Production REST APIs",
    sub: "Ergonomic routing, typed JSON extractors, state sharing & clean status responses.",
    duration: "05:27",
    tags: ["Axum", "REST API", "Serde"],
    ytUrl: "https://www.youtube.com/watch?v=i5YyBANI4Xk",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
    cli: "cargo run",
    takeaways: [
      "Router composition with typed Path and Json extractors",
      "Serde serialization returning clean 200/201/404 payloads",
      "Zero-boilerplate Tokio TCP listener binding",
    ],
  },
  {
    no: "12",
    series: "part2",
    seriesLabel: "02 / EP 01",
    title: "Rust Async Crash Course: Mastering Tokio Runtime from Scratch",
    sub: "Futures, work-stealing multi-threaded execution & tokio::join! concurrency.",
    duration: "05:01",
    tags: ["Tokio", "Async Rust", "Concurrency"],
    ytUrl: "https://www.youtube.com/watch?v=u1etfkzxe48",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026-part-2",
    cli: "cargo run",
    takeaways: [
      "Why async futures beat blocking threads under massive I/O load",
      "Running independent tasks concurrently with tokio::join!",
      "Core Tokio macros and safe task spawning patterns",
    ],
  },

  // PART 1 — ZERO TO HERO FOUNDATIONS (7 Live Videos)
  {
    no: "13",
    series: "part1",
    seriesLabel: "01 / FINALE",
    title: "Rust Masterclass Finale: Series Recap & Senior Roadmap 2026",
    sub: "Reviewing the five foundational pillars and stepping into production systems.",
    duration: "02:21",
    tags: ["Roadmap", "Recap", "Rust 2026"],
    ytUrl: "https://www.youtube.com/watch?v=KL0FABZHVTw",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "# Next stop: Part 2 Production Systems!",
    takeaways: [
      "Complete summary of ownership, types, error handling & CLI design",
      "Clear progression roadmap from beginner to senior Rust backend dev",
    ],
  },
  {
    no: "14",
    series: "part1",
    seriesLabel: "01 / EP 05",
    title: "Build a Production CLI in Rust: Full Capstone Project",
    sub: "Uniting zero-copy parsing, structured error propagation & fast release builds.",
    duration: "07:55",
    tags: ["CLI", "Capstone", "Zero-Copy"],
    ytUrl: "https://www.youtube.com/watch?v=HQx_LKcBIeU",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "cargo run --release",
    takeaways: [
      "Real file processing with borrowed slices and minimal allocations",
      "Idiomatic exit codes and clean user-facing error reports",
    ],
  },
  {
    no: "15",
    series: "part1",
    seriesLabel: "01 / EP 04",
    title: "Never Panic Again! Zero-Crash Error Handling in Rust",
    sub: "Mastering Result, Option, and the ergonomic ? error propagation operator.",
    duration: "05:40",
    tags: ["Result", "Option", "Errors"],
    ytUrl: "https://www.youtube.com/watch?v=NTlOQ7aiqI8",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "cargo run",
    takeaways: [
      "Eliminating unwrap() crashes in production code paths",
      "Clean error propagation across functions with the ? operator",
    ],
  },
  {
    no: "16",
    series: "part1",
    seriesLabel: "01 / EP 03",
    title: "Rust Structs & Enums: Why Rust Enums Destroy OOP",
    sub: "Algebraic data types and compiler-enforced exhaustive pattern matching.",
    duration: "06:23",
    tags: ["Structs", "Enums", "Match"],
    ytUrl: "https://www.youtube.com/watch?v=MNIsVpkByAQ",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "cargo run",
    takeaways: [
      "Modeling illegal states out of existence with tagged unions",
      "Exhaustive match checks guaranteeing zero unhandled cases",
    ],
  },
  {
    no: "17",
    series: "part1",
    seriesLabel: "01 / EP 02",
    title: "Stop Fighting the Borrow Checker! Rust Ownership Demystified",
    sub: "Move semantics, immutable vs mutable references & memory safety with zero GC.",
    duration: "06:59",
    tags: ["Ownership", "Borrowing", "Memory"],
    ytUrl: "https://www.youtube.com/watch?v=ovOP6RbfxaQ",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "cargo run",
    takeaways: [
      "Mental model for stack vs heap ownership transitions",
      "Borrowing references cleanly (&T and &mut T) without cloning",
    ],
  },
  {
    no: "18",
    series: "part1",
    seriesLabel: "01 / EP 01",
    title: "Rust Setup & Cargo in 5 Minutes (Zero to Hero)",
    sub: "Fast toolchain setup, Cargo project anatomy, mutability & first build.",
    duration: "03:31",
    tags: ["Setup", "Cargo", "Basics"],
    ytUrl: "https://www.youtube.com/watch?v=co2VFPtSrXI",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "cargo new hello_rust && cd hello_rust && cargo run",
    takeaways: [
      "Installing rustup, rustc, cargo & VS Code rust-analyzer",
      "Understanding immutability by default with let vs let mut",
    ],
  },
  {
    no: "19",
    series: "part1",
    seriesLabel: "01 / INTRO",
    title: "Why Learn Rust in 2026? The #1 Most Loved Language Explained",
    sub: "Systems-level performance, fearless concurrency & why top teams adopt Rust.",
    duration: "01:16",
    tags: ["Intro", "Rust 2026", "Performance"],
    ytUrl: "https://www.youtube.com/watch?v=4AOhrm1DNkY",
    ghUrl: "https://github.com/codeplus-dev/rust-masterclass-2026",
    cli: "# Welcome to Code Plus (@codeplusdev)!",
    takeaways: [
      "Zero garbage collector pauses with guaranteed memory safety",
      "Why cloud infra, AI runtimes & high-throughput APIs choose Rust",
    ],
  },

  // PART 4 — UPCOMING TEASER
  {
    no: "20",
    series: "part4",
    seriesLabel: "04 / NEXT",
    title: "High-Performance AI Systems in Pure Rust (Preview)",
    sub: "Candle & Burn inference, streaming SSE token gateways & hybrid RAG.",
    duration: "SOON",
    tags: ["Candle", "Burn", "SSE", "RAG"],
    ytUrl: "https://www.youtube.com/@codeplusdev",
    ghUrl: "https://github.com/codeplus-dev",
    cli: "# Follow @codeplusdev on YouTube & X (@codeplus_dev) for Ep 01",
    takeaways: [
      "Local tensor inference runtimes written 100% in Rust",
      "Streaming LLM gateways built with Axum SSE",
      "Production vector search & hybrid RAG pipelines",
    ],
  },
];
