import type { LearningChapter } from './types'

export const SYSTEM_DESIGN_CHAPTERS: LearningChapter[] = [
  {
    id: 'sd-fundamentals',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 1,
    title: 'System Design Fundamentals',
    summary:
      'Structure open-ended design interviews cleanly: clarify scope, map core components, analyze bottlenecks, and articulate trade-offs.',
    introduction:
      'System Design evaluates how you turn ambiguous product goals into reliable, scalable architectures under real-world constraints. There is rarely one "right" diagram—interviewers judge structured thinking, trade-off clarity, and bottleneck awareness.',
    subtopics: [
      {
        title: '1. The 4-Step Design Framework',
        explanation:
          '1) **Clarify Requirements & Scale** (functional scope, DAU, QPS, latency/consistency goals). 2) **High-Level Architecture** (clients, CDN, API gateway, stateless services, databases/caches/queues). 3) **Deep Dive & Bottlenecks** (hot partitions, write spikes, schema/indexing, caching invalidation). 4) **Reliability & Monitoring** (failover, rate limiting, metrics).',
        diagram: `Client / Browser
   ├── Static Assets ──> CDN (Edge Cache)
   └── API Requests ──> Load Balancer ──> Stateless App Servers
                                            ├── Cache (Redis)
                                            ├── Primary DB + Read Replicas
                                            └── Async Queue (Kafka/SQS) ──> Workers`,
      },
    ],
    realWorldApplications: [
      'Architecting new microservices, separating synchronous user latency paths from async background pipelines.',
    ],
    keyTakeaways: [
      'Never jump straight into drawing 15 boxes—spend 5 minutes aligning requirements and constraints first.',
      'Every architectural choice is a trade-off (latency vs consistency, simplicity vs throughput, cost vs redundancy).',
    ],
    commonMistakes: [
      'Adding Kafka, Cassandra, and microservices immediately for a 500-user CRUD app without justifying why.',
    ],
    interviewRelevance: [
      'Applies to every mid/senior architecture round.',
    ],
    practiceQuestions: [
      {
        id: 'sd-fund-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why should application servers stay stateless whenever possible?',
        answer: 'Stateless servers allow any load-balanced instance to handle any request and autoscale horizontally without losing user sessions.',
        explanation:
          'Externalize session/user state into Redis or PostgreSQL rather than local server RAM.',
      },
      {
        id: 'sd-fund-i1',
        difficulty: 'Intermediate',
        kind: 'System Design',
        question: 'When should a service process work asynchronously via a message queue instead of synchronously inside the HTTP request?',
        answer: 'Offload work that takes >200–500ms, calls flaky external APIs, or does not block the immediate UI response (emails, PDF batch jobs, video transcoding, analytics).',
        explanation:
          'Returning `202 Accepted` with a job ID keeps HTTP threads free and absorbs traffic spikes smoothly.',
      },
      {
        id: 'sd-fund-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Explain why Amdahl’s Law limits system speedup even when adding unlimited web servers.',
        answer: 'Any remaining serial bottleneck (such as a single unsharded primary database lock or global mutex) bounds maximum overall throughput regardless of parallel workers.',
        explanation:
          'Scaling web tiers without fixing shared database contention merely shifts bottlenecks downstream.',
      },
    ],
  },
  {
    id: 'sd-requirements-analysis',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 2,
    title: 'Requirements Analysis',
    summary:
      'Separate functional vs non-functional requirements and run back-of-the-envelope QPS, bandwidth, and storage estimations cleanly.',
    introduction:
      'Before choosing databases or caches, you must quantify scale. Back-of-the-envelope math reveals in 60 seconds whether data fits in one PostgreSQL box (`100 GB`) or requires sharded distributed storage (`500 TB`).',
    subtopics: [
      {
        title: '1. Functional vs Non-Functional Requirements',
        explanation:
          '**Functional** defines features (e.g., "shorten URL and redirect"). **Non-functional** defines constraints: Availability (99.99% = ~52 min downtime/yr), Latency (p99 < 100ms), Consistency (strong for balances vs eventual for feeds), Read:Write ratio (100:1 vs 1:1), and Durability.',
      },
      {
        title: '2. Back-of-the-Envelope Estimations',
        explanation:
          'Useful anchors: `1 day ≈ 86,400 sec ≈ 10^5 sec` (10M daily requests ≈ ~115 avg QPS, ~300–500 peak QPS). `1M rows × 1 KB ≈ 1 GB`. Single modern SSD PostgreSQL handles thousands of indexed reads/sec easily.',
        table: {
          headers: ['Metric', 'Quick Anchor Formula'],
          rows: [
            ['Average QPS', 'Daily Requests / 100,000'],
            ['Peak QPS', 'Average QPS × 3 (or 5 for spiky events)'],
            ['5-Year Storage', 'Daily New Records × Bytes/Record × 365 × 5'],
          ],
        },
      },
    ],
    realWorldApplications: [
      'Right-sizing database instances, Redis cache RAM budgets, and S3 storage retention.',
    ],
    keyTakeaways: [
      'Identify the Read:Write ratio early—100:1 read-heavy systems benefit massively from caching and read replicas; write-heavy logs need queues/LSM storage.',
    ],
    commonMistakes: [
      'Memorizing fake numbers without connecting them back to design decisions.',
    ],
    interviewRelevance: [
      'Opening 5 minutes of every System Design interview.',
    ],
    practiceQuestions: [
      {
        id: 'sd-req-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Give three examples of Non-Functional Requirements in System Design.',
        answer: 'p99 latency budget, availability SLA (e.g. 99.95%), and consistency/durability guarantees.',
        explanation:
          'Non-functional requirements drive infrastructure choices like multi-region replication, caching, and queues.',
      },
      {
        id: 'sd-req-i1',
        difficulty: 'Intermediate',
        kind: 'System Design',
        question: 'Estimate avg/peak QPS and 5-year DB storage for a URL shortener receiving 20M new URLs/month and 100:1 read-to-write ratio.',
        answer: 'Writes ≈ 20M / 2.5M sec ≈ 8 writes/sec; Reads ≈ 800 avg QPS (~2,400 peak QPS); Storage at ~500B/URL ≈ 20M × 60 × 500B ≈ 600 GB over 5 years.',
        explanation:
          '600 GB easily fits on a single SSD DB with read replicas + Redis cache for hot URLs.',
      },
      {
        id: 'sd-req-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'When does back-of-the-envelope storage estimation directly trigger architectural sharding or blob offloading?',
        answer: 'When single-node RAM/disk capacity or write IOPS saturates (e.g. >5–10 TB hot relational indexes or >10k writes/sec), requiring horizontal sharding or object storage (S3) for payloads.',
        explanation:
          'Storing images/PDFs in S3 and only metadata URLs in SQL keeps database size compact.',
      },
    ],
  },
  {
    id: 'sd-scalability',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 3,
    title: 'Scalability',
    summary:
      'Compare vertical vs horizontal scaling, stateless tiers, read replicas, partitioning/sharding, and avoiding hot spots.',
    introduction:
      'Scalability is a system’s ability to handle growing traffic and data volume smoothly without degrading latency. Scaling requires identifying which tier is saturated—compute, memory, network, or database I/O.',
    subtopics: [
      {
        title: '1. Vertical vs Horizontal Scaling',
        explanation:
          '**Vertical scaling (scale-up)** upgrades CPU/RAM on one machine—simple with zero distributed complexity, yet bounded by hardware ceilings and single-point-of-failure downtime. **Horizontal scaling (scale-out)** adds more commodity machines behind load balancers for high availability and near-elastic capacity.',
      },
      {
        title: '2. Scaling Databases: Read Replicas -> Functional Partitioning -> Sharding',
        explanation:
          'Scale reads first with **Read Replicas** (async WAL streaming). Next, isolate unrelated tables onto separate DBs. Finally, **Horizontal Sharding** splits huge tables across shards by a `shard_key` (e.g., `hash(user_id) % N` or consistent hashing). Choosing a low-cardinality shard key (like `country`) creates hot shards!',
      },
    ],
    realWorldApplications: [
      'Autoscaling stateless web containers on CPU/RPS and scaling PostgreSQL read replicas for analytics.',
    ],
    keyTakeaways: [
      'Sharding adds operational complexity (cross-shard joins break, distributed transactions are costly)—exhaust indexing, caching, and read replicas first.',
    ],
    commonMistakes: [
      'Sharding by `timestamp` on write-heavy feeds, funneling 100% of current writes onto the newest shard!',
    ],
    interviewRelevance: [
      'Vertical vs horizontal trade-offs, read-replica lag, and choosing good shard keys.',
    ],
    practiceQuestions: [
      {
        id: 'sd-sc-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why are stateless services easy to scale horizontally while stateful databases are harder?',
        answer: 'Adding another stateless app container requires no data migration, whereas adding a database shard requires partitioning and rebalancing terabytes of state consistently.',
        explanation:
          'Stateful storage requires careful coordination of replication, shard routing, and consistency.',
      },
      {
        id: 'sd-sc-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A user updates their profile and immediately reloads `/profile`, seeing their old name from a read replica. How do you fix "read-your-own-writes"?',
        answer: 'Route reads for the user’s own recent mutations (or critical auth/profile paths) directly to the Primary DB for a short window.',
        explanation:
          'Async replication lag between Primary and Replicas is commonly 10–200ms.',
      },
      {
        id: 'sd-sc-a1',
        difficulty: 'Advanced',
        kind: 'System Design',
        question: 'Why does sharding a celebrity-heavy social app purely by `author_id` still create hot-key overload, and how do you mitigate it?',
        answer: 'One viral celebrity receives millions of simultaneous reads on one shard; add Redis/CDN caching and replicate/scatter hot reads across multiple cache shards.',
        explanation:
          'Adding a random suffix (`celebrity_id#0..9`) spreads hot-key cache reads across 10 Redis nodes.',
      },
    ],
  },
  {
    id: 'sd-load-balancing',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 4,
    title: 'Load Balancing',
    summary:
      'Route traffic resiliently using L4 vs L7 load balancers, routing algorithms (Round Robin, Least Connections), health checks, and consistent hashing.',
    introduction:
      'Load balancers sit in front of server pools to distribute requests evenly, terminate TLS, detect failed nodes via health checks, and prevent single instances from collapsing under spikes.',
    subtopics: [
      {
        title: '1. Layer 4 (Transport) vs Layer 7 (Application) Load Balancers',
        explanation:
          '**L4 Load Balancers** inspect only IP/TCP ports—ultra-fast packet forwarding without decrypting HTTP payloads. **L7 Load Balancers** (Nginx, Envoy, AWS ALB) inspect HTTP paths, headers, and cookies, enabling path-based routing (`/api/ai/*` -> AI workers, `/static/*` -> CDN), TLS termination, and rate limiting.',
      },
      {
        title: '2. Routing Algorithms & Health Checks',
        explanation:
          'Use **Round Robin** when requests have uniform cost; **Least Connections** or **Power of Two Choices** when request durations vary widely (like AI inference vs health checks!). Active `/health` checks remove dead backends automatically, while redundant active/passive LB pairs eliminate single points of failure.',
      },
    ],
    realWorldApplications: [
      'Vercel Edge Network, AWS ALB routing microservices by URI prefix, and WebSocket sticky/session balancing.',
    ],
    keyTakeaways: [
      'Prefer **Least Connections** over basic Round Robin when endpoint latencies vary heavily.',
      'Health checks must separate shallow `/healthz` from deep DB checks so transient downstream blips do not tear down all app servers at once.',
    ],
    commonMistakes: [
      'Relying on sticky sessions (cookie affinity) when stateless shared Redis sessions would survive server restarts cleanly.',
    ],
    interviewRelevance: [
      'L4 vs L7 LB, Round Robin vs Least Connections vs Consistent Hashing, and zero-downtime rolling deploys.',
    ],
    practiceQuestions: [
      {
        id: 'sd-lb-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why would an engineer pick an L7 Load Balancer over an L4 Load Balancer?',
        answer: 'L7 inspects HTTP headers, URLs, and cookies—enabling path-based routing, TLS termination, compression, and JWT inspection.',
        explanation:
          'L4 operates strictly at TCP/UDP packet level and cannot route `/api/*` differently from `/images/*`.',
      },
      {
        id: 'sd-lb-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'One API endpoint takes 5ms (profile lookup) while another takes 3s (AI generation). Why does Round Robin overload some servers?',
        answer: 'Long-running AI requests accumulate unevenly on instances; **Least Connections** routes new traffic to servers with fewer open active requests.',
        explanation:
          'Even better: isolate slow AI endpoints onto dedicated worker pools.',
      },
      {
        id: 'sd-lb-a1',
        difficulty: 'Advanced',
        kind: 'System Design',
        question: 'When is Consistent Hashing useful at the load balancer tier?',
        answer: 'When routing to stateful in-memory caches or shard-local aggregators where maximizing local cache hit affinity matters even when servers scale up or down.',
        explanation:
          'Consistent hashing only moves ~1/N keys upon node count changes instead of invalidating the whole cluster’s local caches.',
      },
    ],
  },
  {
    id: 'sd-caching',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 5,
    title: 'Caching',
    summary:
      'Reduce latency and DB load using multi-tier caching (CDN, Redis), Cache-Aside vs Write-Through, LRU eviction, and stampede prevention.',
    introduction:
      'Memory reads take nanoseconds while network/disk database queries take milliseconds. Caching stores hot computed or fetched data across CDN edges and distributed Redis clusters—yet cache invalidation remains one of engineering’s hardest problems.',
    subtopics: [
      {
        title: '1. Caching Strategies: Cache-Aside vs Write-Through vs Write-Back',
        explanation:
          '**Cache-Aside (Lazy Loading)** checks Redis first; on miss, reads DB, populates Redis with TTL, and returns. Only requested keys enter RAM. **Write-Through** updates cache and DB synchronously (low stale risk, slower writes). **Write-Back** buffers writes in cache and flushes asynchronously (blazing write speed, risks data loss on crash).',
        codeTitle: 'Cache-Aside with Jittered TTL & Singleflight Concept',
        codeLanguage: 'ts',
        code: `async function getCachedGuide(id: string) {
  const key = \`guide:\${id}\`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);

  const row = await db.guides.findById(id);
  const ttlSeconds = 300 + Math.floor(Math.random() * 60); // jitter avoids synchronized expiry!
  await redis.set(key, JSON.stringify(row), { EX: ttlSeconds });
  return row;
}`,
      },
      {
        title: '2. Eviction Policies & Cache Stampede Defense',
        explanation:
          'When Redis fills RAM, `LRU` (Least Recently Used) or `LFU` (Least Frequently Used) evicts older/colder keys. Defend against **Thundering Herd / Cache Stampede** when a hot key expires by coalescing concurrent misses (singleflight mutex), adding random **TTL jitter**, or pre-warming hot keys.',
      },
    ],
    realWorldApplications: [
      'CDN edge caching for static bundles, Redis session/rate-limit buckets, and hot leaderboard snapshots.',
    ],
    keyTakeaways: [
      'Every cached entry MUST have an explicit eviction/TTL policy or invalidation hook on writes.',
      'Defend against **Cache Penetration** (queries for non-existent IDs bypassing cache repeatedly) by caching short-TTL null sentinels or using a Bloom Filter.',
    ],
    commonMistakes: [
      'Setting identical fixed TTLs (`EX: 3600`) across 10,000 keys at startup, causing a synchronized stampede 1 hour later.',
    ],
    interviewRelevance: [
      'Cache-Aside vs Write-Through, LRU cache internals, Thundering Herd, and Cache Penetration.',
    ],
    practiceQuestions: [
      {
        id: 'sd-cache-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Compare Cache-Aside and Write-Through caching.',
        answer: 'Cache-Aside loads the cache lazily only on cache misses; Write-Through updates cache synchronously on every write.',
        explanation:
          'Cache-Aside is resilient if Redis restarts (falls back to DB) and avoids caching cold never-read keys.',
      },
      {
        id: 'sd-cache-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A trending product key expires in Redis and 5,000 simultaneous requests slam PostgreSQL at once. How do you prevent this Cache Stampede?',
        answer: 'Use request coalescing (singleflight lock so 1 request rebuilds the cache while peers wait), randomized TTL jitter, or probabilistic early refresh.',
        explanation:
          'Preventing duplicate DB rebuilds protects primary DB CPU during viral spikes.',
      },
      {
        id: 'sd-cache-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does a Bloom Filter protect a database against Cache Penetration attacks querying random non-existent user IDs?',
        answer: 'A compact bit-array Bloom Filter answers "definitely does not exist" in O(k) RAM with zero DB hits before checking Redis/DB.',
        explanation:
          'Bloom Filters have zero false negatives, rejecting bogus IDs instantaneously.',
      },
    ],
  },
  {
    id: 'sd-database-design',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 6,
    title: 'Database Design',
    summary:
      'Design schemas around query patterns, connection pooling (PgBouncer), replication topologies, and ID generation.',
    introduction:
      'Effective database design balances clean data integrity, predictable query plans, connection scalability, and operational resilience as traffic scales.',
    subtopics: [
      {
        title: '1. Access-Pattern Driven Modeling & Connection Pooling',
        explanation:
          'Start schema design by listing top read/write queries and designing primary keys and composite indexes (`(user_id, created_at DESC)`) to match. Each PostgreSQL backend process consumes several MB of RAM—serverless functions (like Vercel) scaling to 500 concurrent requests MUST route through a connection pooler like **PgBouncer / Supavisor** rather than opening 500 raw Postgres connections!',
      },
      {
        title: '2. Primary-Replica Replication vs Multi-Leader',
        explanation:
          'Single-Leader (Primary + Read Replicas) keeps writes conflict-free and scales reads linearly. Multi-Leader across regions lowers cross-ocean write latency at the cost of write conflict resolution (CRDTs or Last-Write-Wins).',
      },
    ],
    realWorldApplications: [
      'Supabase Supavisor pooling in front of PostgreSQL for serverless Vercel workloads.',
    ],
    keyTakeaways: [
      'Always use connection pooling when serverless compute talks to PostgreSQL.',
      'Store blobs/PDFs/images in S3/Object Storage and keep database rows lean with metadata/URLs.',
    ],
    commonMistakes: [
      'Storing multi-megabyte base64 images/PDFs directly inside SQL rows.',
    ],
    interviewRelevance: [
      'Designing URL shortener / Uber / Instagram schemas, Snowflake ID generation, and serverless DB pooling.',
    ],
    practiceQuestions: [
      {
        id: 'sd-db-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why should large uploaded user files (PDF resumes, avatars) live in Object Storage (S3) instead of PostgreSQL bytea columns?',
        answer: 'Object storage is orders of magnitude cheaper, streams via CDNs directly, and avoids bloating DB backups, RAM buffers, and vacuum cycles.',
        explanation:
          'Store only the file key/URL and metadata in SQL.',
      },
      {
        id: 'sd-db-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'After deploying serverless functions on Vercel, traffic spikes exhaust PostgreSQL’s `max_connections` (100). How do you fix it?',
        answer: 'Route DB connections through a transaction-mode connection pooler (PgBouncer / Supavisor) or HTTP/REST Data API.',
        explanation:
          'Pooling multiplexes thousands of short-lived serverless requests over a small steady pool of backend DB connections.',
      },
      {
        id: 'sd-db-a1',
        difficulty: 'Advanced',
        kind: 'System Design',
        question: 'How does Twitter Snowflake generate globally unique, roughly time-ordered 64-bit IDs without a central single database sequence?',
        answer: 'Each 64-bit ID packs `[1 unused bit | 41-bit timestamp | 10-bit worker/datacenter ID | 12-bit per-ms sequence]`, generating up to 4,096 IDs/ms per worker locally.',
        explanation:
          'Zero cross-node network round-trips are required while preserving chronological B-tree sort locality.',
      },
    ],
  },
  {
    id: 'sd-sql-vs-nosql',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 7,
    title: 'SQL vs NoSQL',
    summary:
      'Choose rationally between Relational (PostgreSQL), Document (MongoDB), Key-Value (Redis), Wide-Column (Cassandra), and Search engines.',
    introduction:
      'Choosing a database purely from hype creates painful rewrites. Each storage engine trades relational joins, ACID scope, write throughput, and query flexibility differently.',
    subtopics: [
      {
        title: '1. Comparing Storage Models & When Each Excels',
        explanation:
          'Pick **SQL (PostgreSQL)** by default when relationships, multi-row ACID transactions, complex filtering, or strict schema matter (users, orders, interviews, certificates). Pick **Key-Value (Redis)** for sub-millisecond caches/rate-limits/leaderboards. Pick **Wide-Column (Cassandra/DynamoDB)** for massive predictable high-write time-series/logs. Pick **Document (MongoDB)** for independent hierarchical catalogs. Pick **Elasticsearch** for full-text/fuzzy search.',
        table: {
          headers: ['Category', 'Example', 'Core Strength', 'Avoid When'],
          rows: [
            ['Relational (SQL)', 'PostgreSQL', 'ACID joins, integrity, complex queries', 'Extreme multi-PB unstructured write ingestion'],
            ['Key-Value', 'Redis, DynamoDB', 'Sub-ms lookup, TTL, sorted sets', 'Ad-hoc multi-attribute joins'],
            ['Wide-Column', 'Cassandra', 'Massive write scale, time-series', 'Frequent ad-hoc cross-partition queries'],
            ['Document', 'MongoDB', 'Flexible per-doc nested schema', 'Heavy multi-entity relational joins'],
          ],
        },
      },
    ],
    realWorldApplications: [
      'Polyglot persistence: PostgreSQL as source of truth + Redis for hot cache + S3 for files.',
    ],
    keyTakeaways: [
      'Modern PostgreSQL (`JSONB` + `GIN`) handles many document-style workloads without introducing a second primary database.',
    ],
    commonMistakes: [
      'Choosing NoSQL assuming "SQL doesn’t scale" when relational PostgreSQL easily handles 95% of applications cleanly.',
    ],
    interviewRelevance: [
      'Justifying SQL vs DynamoDB/Cassandra/MongoDB/Redis with concrete access patterns.',
    ],
    practiceQuestions: [
      {
        id: 'sd-sn-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Which database type fits an e-commerce checkout/ledger requiring atomic inventory deduction and payment recording?',
        answer: 'A Relational SQL database (e.g., PostgreSQL) for strict multi-table ACID transactions and constraints.',
        explanation:
          'Financial balances and inventory integrity demand atomic rollback and strong consistency.',
      },
      {
        id: 'sd-sn-i1',
        difficulty: 'Intermediate',
        kind: 'System Design',
        question: 'You need to ingest 200,000 IoT sensor readings per second queried only by `(device_id, timestamp_range)`. Which database model fits best?',
        answer: 'A Wide-Column or Time-Series store (e.g., Cassandra / TimescaleDB) partitioned by `device_id` and clustered by `timestamp DESC`.',
        explanation:
          'LSM-tree write paths append sequentially at massive throughput without random B-tree page overhead.',
      },
      {
        id: 'sd-sn-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does DynamoDB require modeling access patterns upfront into Partition Keys and Sort Keys before creating tables?',
        answer: 'DynamoDB offers no ad-hoc SQL joins across partitions; queries must target known Partition Keys and GSIs cleanly to maintain single-digit ms latency at any scale.',
        explanation:
          'Relational SQL normalizes around data structure; NoSQL wide-column models normalize around known query paths.',
      },
    ],
  },
  {
    id: 'sd-api-design',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 8,
    title: 'API Design',
    summary:
      'Design clean REST, GraphQL, WebSocket, and gRPC interfaces—covering versioning, pagination, rate limiting, and idempotency.',
    introduction:
      'APIs are long-lived contracts between clients and services. Clean API boundaries prevent breaking mobile clients, protect servers against abuse via rate limiting, and support streaming or bidirectional updates cleanly.',
    subtopics: [
      {
        title: '1. Protocol Choice: REST vs GraphQL vs gRPC vs WebSockets',
        explanation:
          '**REST (HTTP/JSON)** is universal, cacheable, and simple for public APIs. **GraphQL** lets clients request exact nested fields (eliminating over-fetching) at the cost of query-complexity protection. **gRPC** uses compact Protobuf over HTTP/2 for high-throughput internal service-to-service RPCs. **WebSockets / SSE** push real-time events (live coding contests, streaming AI tokens).',
      },
      {
        title: '2. Rate Limiting, Idempotency & Error Consistency',
        explanation:
          'Protect expensive endpoints (such as `/api/ai/*`) with sliding-window or Token Bucket rate limiters returning HTTP `429` + `Retry-After`. Version public APIs (`/api/v1/`) cleanly and return consistent structured JSON errors.',
      },
    ],
    realWorldApplications: [
      'PrepForge AI `/api/ai/*` endpoints enforcing rate limits, `Retry-After` headers, and input length bounds.',
    ],
    keyTakeaways: [
      'Use SSE (Server-Sent Events) for one-way server->client AI token streaming; use WebSockets for two-way real-time chat/collaboration.',
    ],
    commonMistakes: [
      'Exposing unbounded `limit=100000` pagination query params without server-side clamping (`Math.min(50, limit)`).',
    ],
    interviewRelevance: [
      'Rate limiter design (Token Bucket vs Sliding Window), REST vs GraphQL vs gRPC, and pagination.',
    ],
    practiceQuestions: [
      {
        id: 'sd-api-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Which HTTP status code and header should an API return when a client exceeds its rate limit?',
        answer: 'HTTP `429 Too Many Requests` along with a `Retry-After` header indicating seconds to wait.',
        explanation:
          'Returning `Retry-After` lets well-behaved clients back off cleanly.',
      },
      {
        id: 'sd-api-i1',
        difficulty: 'Intermediate',
        kind: 'System Design',
        question: 'Compare Fixed Window Counter vs Token Bucket vs Sliding Window Log for API rate limiting.',
        answer: 'Fixed Window is simplest yet suffers 2x boundary bursts; Token Bucket allows controlled short bursts with smooth average rate; Sliding Window Log is exact at higher memory cost.',
        explanation:
          'Token Bucket implemented via Redis Lua script gives atomic distributed rate limiting with low memory footprint.',
      },
      {
        id: 'sd-api-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'When streaming AI chat completions from backend to browser, why is Server-Sent Events (SSE) often preferred over WebSockets?',
        answer: 'AI streaming is unidirectional (server to client) over standard HTTP/HTTPS with built-in automatic browser reconnection and simple load-balancer/CDN compatibility.',
        explanation:
          'WebSockets add unnecessary stateful upgrade complexity unless bidirectional low-latency client frames are needed.',
      },
    ],
  },
  {
    id: 'sd-auth-authz',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 9,
    title: 'Authentication and Authorization',
    summary:
      'Architect secure AuthN/AuthZ using JWT vs Opaque Sessions, OAuth 2.0 / OIDC, RBAC/ABAC, and RLS defense-in-depth.',
    introduction:
      'Security breaches often stem from broken access control or leaky token handling rather than broken encryption. Designing authentication (AuthN) and authorization (AuthZ) correctly protects user privacy across browser, API gateway, and database tiers.',
    subtopics: [
      {
        title: '1. Stateful Sessions vs Stateless JWTs',
        explanation:
          'Opaque session cookies store only a random ID client-side while keeping user state in Redis (instant server-side revocation on logout/ban). Stateless JWTs embed signed claims (`sub`, `exp`, `role`) verified via signature without DB lookup—pair short-lived access tokens (15 min) with revocable refresh tokens!',
        table: {
          headers: ['Aspect', 'Opaque Session (Redis)', 'Stateless JWT'],
          rows: [
            ['Instant Revocation', 'Easy (delete Redis key)', 'Hard until expiry (keep access TTL short)'],
            ['Server State', 'Requires Redis/DB lookup', 'Stateless signature verification'],
            ['Payload Privacy', 'Hidden server-side', 'Base64-decoded by anyone (do NOT put secrets in JWT!)'],
          ],
        },
      },
      {
        title: '2. OAuth 2.0 / OIDC, RBAC & Defense-in-Depth',
        explanation:
          'OAuth 2.0 delegates authorization scopes via Authorization Code + PKCE; OpenID Connect adds an identity `id_token`. Always verify resource ownership (`user_id === auth.uid`) on every backend endpoint and enforce PostgreSQL RLS as defense-in-depth.',
      },
    ],
    realWorldApplications: [
      'Supabase Auth verifying JWTs inside `/api/ai/*` middleware AND Postgres RLS enforcing `auth.uid() = user_id`.',
    ],
    keyTakeaways: [
      'JWT payloads are signed, NOT encrypted—anyone can base64-decode them.',
      'Never trust client-supplied `userId` in a JSON request body; always derive `userId` from the verified token/session!',
    ],
    commonMistakes: [
      'Preventing IDOR (Insecure Direct Object Reference) bugs by forgetting `AND user_id = currentUserId` on `GET /items/:id`.',
    ],
    interviewRelevance: [
      'JWT vs Session Cookies, OAuth 2.0 Authorization Code + PKCE, Refresh Token Rotation, and preventing IDOR.',
    ],
    practiceQuestions: [
      {
        id: 'sd-auth-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Are JWT claims encrypted by default? Can you safely put a user’s secret API key inside a JWT payload?',
        answer: 'No. Standard JWS JWTs are Base64Url-encoded and signed for integrity, not encrypted—anyone holding the token can read every claim.',
        explanation:
          'Keep sensitive secrets strictly server-side.',
      },
      {
        id: 'sd-auth-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'An API endpoint `GET /api/interviews/123` checks that the user is logged in, then runs `SELECT * FROM interviews WHERE id = 123`. What vulnerability is this?',
        answer: 'IDOR (Broken Object-Level Authorization): any authenticated user can read any other user’s interview by guessing IDs.',
        explanation:
          'Scope the query with `AND user_id = authenticatedUserId` (and enforce Postgres RLS).',
      },
      {
        id: 'sd-auth-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How do Refresh Token Rotation and short-lived Access Tokens solve JWT instant-revocation limitations?',
        answer: 'Short access tokens expire quickly (5–15 min), while each refresh request invalidates the old refresh token and checks a server blacklist/DB table, allowing immediate session termination and theft detection.',
        explanation:
          'If a stolen previously used refresh token is replayed, the server detects reuse and revokes the entire token family.',
      },
    ],
  },
  {
    id: 'sd-distributed-systems',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 10,
    title: 'Distributed Systems Fundamentals',
    summary:
      'Reason clearly about CAP / PACELC theorems, eventual consistency, quorum reads/writes, distributed locks, and consensus.',
    introduction:
      'When data spans multiple machines across racks or regions, network partitions and clock drift become inevitable realities. Distributed systems theory gives you the vocabulary to choose consistency vs availability deliberately.',
    subtopics: [
      {
        title: '1. CAP & PACELC Theorems',
        explanation:
          'Under a network partition (`P`), a distributed store must choose between **Consistency (`C`)** (rejecting stale writes/reads on the minority side) and **Availability (`A`)** (serving potentially stale data). Even without partitions (`E`), PACELC reminds us systems still trade Latency (`L`) vs Consistency (`C`) on normal writes.',
      },
      {
        title: '2. Quorums, Clocks & Consensus (Raft/Paxos)',
        explanation:
          'In leaderless quorum systems with `N` replicas, setting `W + R > N` ensures read sets overlap the latest write set. Never rely on wall-clock timestamps across servers (`Date.now()`) for strict event ordering due to NTP clock skew—use monotonic sequence IDs or consensus logs (Raft) for leader election and metadata coordination.',
      },
    ],
    realWorldApplications: [
      'etcd / ZooKeeper leader election via Raft, DynamoDB tunable read consistency, and Kafka partition replication.',
    ],
    keyTakeaways: [
      'Network partitions WILL happen—every distributed database is actually CP or AP (never purely CA across machines).',
      'Distributed locks (like Redis Redlock/leases) must always use TTL leases and fencing tokens to stay safe across GC pauses.',
    ],
    commonMistakes: [
      'Comparing `Date.now()` timestamps generated on two different servers to determine which write came last.',
    ],
    interviewRelevance: [
      'CAP theorem practical examples, strong vs eventual consistency, quorum math `W + R > N`, and fencing tokens.',
    ],
    practiceQuestions: [
      {
        id: 'sd-dist-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'In CAP theorem, why can’t a distributed database guarantee all three of C, A, and P simultaneously?',
        answer: 'When a network partition (`P`) severs communication between nodes, a node must either fail the request to protect Consistency (`CP`) or respond with potentially stale data to maintain Availability (`AP`).',
        explanation:
          'Since network drops are unavoidable, designers choose `CP` or `AP` behavior during partitions.',
      },
      {
        id: 'sd-dist-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'If a distributed store replicates across `N = 5` nodes and writes require `W = 3` acks, how many nodes `R` must a read query to guarantee seeing the latest write?',
        answer: 'At least `R = 3` (`W + R = 6 > 5`), ensuring the read quorum overlaps the write quorum by at least 1 node.',
        explanation:
          'Comparing version numbers among those `R` responses identifies the newest write.',
      },
      {
        id: 'sd-dist-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'Worker A acquires a Redis distributed lock, freezes during a 15-second GC pause while its lock TTL expires, and Worker B acquires the lock. How do "fencing tokens" prevent Worker A from corrupting storage on wake?',
        answer: 'The lock service issues a monotonically increasing token number (`token = 34` for B > `33` for A), and the storage engine rejects any write carrying an older token.',
        explanation:
          'Without storage-side fencing token validation, TTL leases alone cannot prevent split-brain writes after process pauses.',
      },
    ],
  },
  {
    id: 'sd-reliability-fault-tolerance',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 11,
    title: 'Reliability and Fault Tolerance',
    summary:
      'Prevent cascading outages using timeouts, bounded retries with exponential backoff + jitter, circuit breakers, bulkheads, and DLQs.',
    introduction:
      'In distributed microservices, slow dependencies are often worse than instant crashes because hanging requests tie up threads and exhaust connection pools across every upstream caller. Fault-tolerance patterns contain blast radius automatically.',
    subtopics: [
      {
        title: '1. Timeouts, Backoff + Jitter & Retry Amplification',
        explanation:
          'NEVER make an external HTTP/AI call without an explicit timeout! On transient 503/timeout failures, retry idempotent operations sparingly with **Exponential Backoff + Random Jitter** (`min(cap, base * 2^attempt) + rand()`)—without jitter, synchronized client retries create a retry storm that knocks recovering servers right back down.',
        codeTitle: 'Exponential Backoff with Full Jitter',
        codeLanguage: 'ts',
        code: `function computeBackoffMs(attempt: number, baseMs = 200, capMs = 5000): number {
  const exp = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.floor(Math.random() * exp); // Full jitter spreads client retries evenly
}`,
      },
      {
        title: '2. Circuit Breakers, Bulkheads & Dead Letter Queues',
        explanation:
          'A **Circuit Breaker** trips OPEN after repeated failures, failing fast immediately (returning cached fallback or clean 503) instead of waiting 30s per request until half-open probes succeed. **Bulkheads** isolate thread/connection pools per downstream dependency so one slow AI API cannot starve database auth pools. **Dead Letter Queues (DLQs)** capture poison messages cleanly for inspection.',
      },
    ],
    realWorldApplications: [
      '45s `AbortSignal.timeout` + clean 503/504 handling in PrepForge AI Cloud AI endpoints, Resiliency4j in Spring Boot.',
    ],
    keyTakeaways: [
      'Always pair retries with idempotency keys and cap total retry attempts to avoid retry storms.',
      'Circuit breakers protect both your server threads AND the struggling downstream service.',
    ],
    commonMistakes: [
      'Configuring infinite or un-jittered immediate retries (`retry immediately 5 times`) across 3 microservice hops (`5^3 = 125x` traffic explosion!).',
    ],
    interviewRelevance: [
      'Circuit Breaker state machine (Closed -> Open -> Half-Open), Retry Storms + Jitter, and Graceful Degradation.',
    ],
    practiceQuestions: [
      {
        id: 'sd-rel-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why must retries always add random jitter instead of pure deterministic exponential intervals (1s, 2s, 4s)?',
        answer: 'Jitter desynchronizes thousands of clients that failed simultaneously, preventing synchronized retry waves ("thundering herds") from crushing the recovering service.',
        explanation:
          'Spreading retries uniformly smooths recovery load.',
      },
      {
        id: 'sd-rel-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Describe the three states of a Circuit Breaker (Closed, Open, Half-Open).',
        answer: 'Closed forwards normal traffic while counting errors; Open fails fast immediately without calling the dependency; Half-Open allows limited trial requests after cooldown to check recovery.',
        explanation:
          'If Half-Open probes succeed, the breaker resets to Closed; otherwise it trips back to Open.',
      },
      {
        id: 'sd-rel-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'Service A retries Service B 3 times, and Service B retries Service C 3 times. Under a brief C outage, how much amplification hits Service C—and what is the fix?',
        answer: 'Multiplicative retry storms hit `3 * 3 = 9x` (or `4 * 4 = 16x` attempts); fix it by retrying only at the outermost edge (or using retry budgets + deadline propagation).',
        explanation:
          'Propagating an end-to-end request deadline header aborts useless late retries automatically.',
      },
    ],
  },
  {
    id: 'sd-case-studies',
    pathId: 'system-design',
    category: 'System Design',
    accent: 'green',
    order: 12,
    title: 'Real-World System Design Case Studies',
    summary:
      'Apply core building blocks to classic interview case studies: URL Shortener, Distributed Rate Limiter, Notification System, and AI Interview Platform.',
    introduction:
      'Case studies bring every concept together—requirements math, database schema, caching, queues, load balancing, and failure modes—into cohesive end-to-end architectures.',
    subtopics: [
      {
        title: '1. Case Study A: Scalable URL Shortener (TinyURL)',
        explanation:
          'Read-heavy (`100:1`). Encode unique 64-bit counter/Snowflake IDs into Base62 (`[0-9a-zA-Z]`, 7 chars = `62^7 ≈ 3.5 trillion` URLs). Store `(short_code PK, long_url, expires_at)` in SQL/DynamoDB, cache hot redirects in Redis, return `301` (browser-cached, lower server load) vs `302` (always hits server for analytics tracking).',
      },
      {
        title: '2. Case Study B: AI Technical Interview Platform (PrepForge Architecture)',
        explanation:
          'Browser SPA hits CDN/Vercel Edge; Supabase Auth issues JWTs; client reads/writes user-scoped history/bookmarks/certificates directly against PostgreSQL protected by Row-Level Security (`auth.uid() = user_id`). Latency-sensitive/secret AI requests (`generate-questions`, `evaluate-answer`, `explain-concept`) route through authenticated server-side endpoints enforcing per-user/IP sliding-window rate limits before calling Cloud AI APIs with strict timeouts and JSON validation.',
      },
    ],
    realWorldApplications: [
      'Direct blueprint for answering FAANG/startup architecture rounds cleanly within 45 minutes.',
    ],
    keyTakeaways: [
      'State clear numbers (`301` vs `302`, Base62 space, Redis hot cache, RLS boundaries) to demonstrate practical production judgment.',
    ],
    commonMistakes: [
      'Hashing URLs with MD5 truncated to 7 chars without handling hash collisions cleanly.',
    ],
    interviewRelevance: [
      'URL Shortener, Rate Limiter, News Feed (Fan-out on Write vs Read), and Chat/AI SaaS architectures.',
    ],
    practiceQuestions: [
      {
        id: 'sd-cs-b1',
        difficulty: 'Beginner',
        kind: 'System Design',
        question: 'In a URL shortener, when should you return HTTP `301 Moved Permanently` vs `302 Found`?',
        answer: 'Return `301` to let browsers/CDNs cache the redirect (minimizing backend hits); return `302` if you need every click to hit your server for real-time click analytics or dynamic link updates.',
        explanation:
          'Most interview designs choose `302` whenever click tracking or link editing is a requirement.',
      },
      {
        id: 'sd-cs-i1',
        difficulty: 'Intermediate',
        kind: 'System Design',
        question: 'Compare Fan-out on Write (Push) vs Fan-out on Read (Pull) for a social media Home Feed.',
        answer: 'Push precomputes follower timelines on post creation (ultra-fast reads, costly when celebrities with 10M followers post); Pull merges followed users at read time (cheap writes, slower reads). Hybrid pushes for normal users and pulls for celebrities.',
        explanation:
          'Hybrid fan-out solves the celebrity hot-fan-out bottleneck cleanly.',
      },
      {
        id: 'sd-cs-a1',
        difficulty: 'Advanced',
        kind: 'System Design',
        question: 'Design the high-level architecture for an AI Mock Interview Platform supporting 50k DAU without leaking API keys or losing interview history.',
        answer: 'Serve React SPA from CDN; authenticate via OIDC/Supabase JWT; persist user-scoped interviews/answers in PostgreSQL with RLS + Supavisor pooling; proxy AI calls via stateless server functions enforcing JWT checks, Redis sliding-window rate limits, server-only `AI_API_KEY`, circuit breakers/timeouts, and async retry queues if needed.',
        explanation:
          'Separating direct RLS-guarded CRUD from server-proxied AI inference maximizes both security and horizontal scalability.',
      },
    ],
  },
]
