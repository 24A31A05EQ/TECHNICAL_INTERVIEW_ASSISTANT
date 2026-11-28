import type { DifficultyLevel } from './navigation'

export interface PracticeQuestionItem {
  id: string
  category: string
  difficulty: DifficultyLevel
  prompt: string
  keyPoints: string[]
  idealAnswer: string
  tips: string[]
}

export interface GuideTopic {
  id: string
  title: string
  category: string
  accent: 'green' | 'blue' | 'orange'
  readTime: string
  summary: string
  notes: string[]
  keyConcepts: string[]
  exampleTitle: string
  exampleCode: string
  practiceQuestions: {
    question: string
    answer: string
  }[]
}

export interface PrepKitTopic {
  id: string
  title: string
  notes: string
  practiceQuestion: string
  sampleAnswer: string
}

export interface PrepKitStage {
  id: string
  stageTitle: string
  topics: PrepKitTopic[]
}

export interface PrepKit {
  id: string
  title: string
  accent: 'green' | 'blue' | 'orange'
  level: string
  summary: string
  stages: PrepKitStage[]
}

const CATEGORY_TOPICS: Record<
  string,
  {
    beginner: [string, string[], string]
    intermediate: [string, string[], string]
    advanced: [string, string[], string]
  }
> = {
  Java: {
    beginner: [
      'Explain the difference between `==` and `.equals()` in Java, and why overriding `hashCode()` matters when overriding `equals()`.',
      ['reference', 'value', 'equals', 'hashCode', 'HashMap'],
      '`==` compares object references (or primitive values), whereas `.equals()` compares logical equality when overridden. If two objects are equal via `.equals()`, they must return the same `hashCode()` so hash-based collections like `HashMap` and `HashSet` locate buckets accurately.',
    ],
    intermediate: [
      'How does `ConcurrentHashMap` achieve thread safety without locking the entire map, and why are `null` keys disallowed?',
      ['CAS', 'bucket', 'synchronized', 'volatile', 'null'],
      'In Java 8+, `ConcurrentHashMap` uses `volatile` reads and Compare-And-Swap (`CAS`) for lock-free bucket insertion, falling back to `synchronized` only on the specific bucket head node during collisions. Null keys/values are disallowed to avoid ambiguity between an absent key and a key mapped to null under concurrent reads.',
    ],
    advanced: [
      'Compare G1GC and ZGC in the JVM. How would you diagnose and tune a Java microservice experiencing sporadic 400ms stop-the-world pauses?',
      ['G1GC', 'ZGC', 'pause', 'region', 'allocation', 'GC logs'],
      'G1GC divides the heap into regions and targets bounded pauses via incremental mixed collections, while ZGC uses colored pointers and load barriers to perform concurrent compaction with sub-millisecond pauses. To diagnose 400ms pauses, inspect GC logs (`-Xlog:gc*`), check humongous allocations, survivor space overflow, and safepoint time-to-safepoint metrics before tuning region size or switching to ZGC.',
    ],
  },
  Python: {
    beginner: [
      'Explain the difference between lists, tuples, and sets in Python, including mutability and lookup complexity.',
      ['mutable', 'immutable', 'O(1)', 'hash', 'tuple'],
      'Lists are ordered and mutable (`O(1)` amortized append, `O(n)` membership). Tuples are ordered and immutable, making them hashable when containing hashable items. Sets are unordered collections of unique hashable elements with `O(1)` average lookup.',
    ],
    intermediate: [
      'How do Python generators and `yield` work under the hood, and when should you prefer a generator over returning a list?',
      ['yield', 'lazy', 'iterator', 'memory', 'state'],
      'A generator function returns a generator iterator that suspends execution on `yield`, preserving local stack frame state between `next()` calls. Prefer generators for large streams or pipelines because they evaluate lazily in `O(1)` memory instead of materializing the full collection.',
    ],
    advanced: [
      'Explain how Python’s GIL affects CPU-bound vs I/O-bound concurrency, and how `asyncio`, `threading`, and `multiprocessing` address different bottlenecks.',
      ['GIL', 'CPU', 'I/O', 'asyncio', 'multiprocessing'],
      'The Global Interpreter Lock allows only one thread to execute Python bytecode at a time in CPython. I/O-bound workloads release the GIL during blocking syscalls, so `threading` or single-threaded `asyncio` event loops scale well. CPU-bound workloads require `multiprocessing` (separate interpreter processes) or C extensions that release the GIL.',
    ],
  },
  'C++': {
    beginner: [
      'What is RAII in C++, and why are `std::unique_ptr` and `std::shared_ptr` preferred over raw `new` and `delete`?',
      ['RAII', 'destructor', 'unique_ptr', 'shared_ptr', 'leak'],
      'RAII (Resource Acquisition Is Initialization) ties resource lifetime to object scope so destructors deterministically release memory, locks, or file handles even when exceptions occur. `unique_ptr` enforces zero-overhead single ownership, while `shared_ptr` manages shared lifetimes with atomic reference counting.',
    ],
    intermediate: [
      'Explain move semantics, rvalue references (`T&&`), and how `std::move` avoids expensive deep copies.',
      ['rvalue', 'move', 'std::move', 'ownership', 'copy'],
      'An rvalue reference binds to temporary objects about to expire. Move constructors transfer ownership of internal buffers (e.g., pointers) and leave the source in a valid empty state rather than duplicating memory. `std::move` is an unconditional cast to an rvalue reference enabling move construction or assignment.',
    ],
    advanced: [
      'How do virtual tables (vtables) enable runtime polymorphism in C++, and what performance trade-offs do virtual calls introduce in hot loops?',
      ['vtable', 'vptr', 'polymorphism', 'cache', 'inline'],
      'Each polymorphic class stores a static vtable of function pointers, and each instance holds a hidden `vptr`. A virtual call performs pointer indirection (`vptr -> vtable[slot]`), preventing direct inlining and risking branch-misprediction or instruction-cache misses in tight loops unless devirtualized.',
    ],
  },
  DSA: {
    beginner: [
      'How do you detect a cycle in a singly linked list in `O(1)` extra space, and why does Floyd’s algorithm work?',
      ['slow', 'fast', 'two pointers', 'O(1)', 'cycle'],
      'Use two pointers: `slow` advances 1 step and `fast` advances 2 steps. If a cycle exists, their relative speed inside the loop is 1 node per iteration, guaranteeing `fast` catches `slow` in `O(n)` time and `O(1)` space.',
    ],
    intermediate: [
      'Design a data structure for an LRU Cache supporting `get(key)` and `put(key, value)` in `O(1)` average time.',
      ['HashMap', 'doubly linked list', 'O(1)', 'evict', 'head', 'tail'],
      'Combine a hash map (`key -> Node*`) for `O(1)` lookup with a doubly linked list ordered by recency. On `get` or `put`, move the accessed node to the head; on capacity overflow, remove the tail node and erase its key from the map.',
    ],
    advanced: [
      'Compare Dijkstra’s algorithm, Bellman-Ford, and 0-1 BFS for shortest paths. When does Dijkstra fail, and how do you optimize it on sparse graphs?',
      ['negative', 'priority queue', 'heap', 'O(E log V)', 'relaxation'],
      'Dijkstra uses a min-heap (`O((V + E) log V)`) and assumes non-negative edge weights; negative edges can invalidate already finalized distances. Bellman-Ford handles negative weights and detects negative cycles in `O(VE)`, while 0-1 BFS uses a deque in `O(V + E)` when weights are only 0 or 1.',
    ],
  },
  SQL: {
    beginner: [
      'Explain the difference between `INNER JOIN`, `LEFT JOIN`, and `WHERE` vs `ON` filter placement in a `LEFT JOIN`.',
      ['INNER JOIN', 'LEFT JOIN', 'NULL', 'ON', 'WHERE'],
      '`INNER JOIN` returns only matching rows across both tables, while `LEFT JOIN` preserves all left-table rows with `NULL`s for non-matching right columns. Filtering the right table inside `ON` keeps unmatched left rows; filtering it in `WHERE` discards `NULL`-padded rows and effectively turns it into an inner join.',
    ],
    intermediate: [
      'How do window functions (`ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`) differ from `GROUP BY` aggregations?',
      ['OVER', 'PARTITION BY', 'ROW_NUMBER', 'RANK', 'GROUP BY'],
      '`GROUP BY` collapses rows into one output row per group. Window functions compute calculations across a `PARTITION BY` frame while preserving every individual row, where `ROW_NUMBER` assigns unique sequential numbers, `RANK` leaves gaps on ties, and `DENSE_RANK` does not.',
    ],
    advanced: [
      'A query filtering on `(status, created_at)` runs slowly despite single-column indexes on both. Explain composite index ordering and covering indexes.',
      ['composite', 'B-tree', 'leftmost', 'covering', 'EXPLAIN'],
      'A composite B-tree index `(status, created_at)` is sorted first by `status` (equality predicate) and then by `created_at` (range predicate), enabling a single range scan. Using `INCLUDE` or selecting only indexed columns creates a covering index for an index-only scan, verified via `EXPLAIN ANALYZE`.',
    ],
  },
  DBMS: {
    beginner: [
      'Explain the four ACID properties of database transactions with a concrete banking transfer example.',
      ['Atomicity', 'Consistency', 'Isolation', 'Durability', 'rollback'],
      'Atomicity ensures debit and credit succeed together or roll back; Consistency preserves invariants like total balance; Isolation prevents concurrent transfers from reading partial state; Durability guarantees committed transfers survive crashes via write-ahead logs.',
    ],
    intermediate: [
      'Compare `READ COMMITTED`, `REPEATABLE READ`, and `SERIALIZABLE` isolation levels, and explain phantom reads and MVCC.',
      ['MVCC', 'dirty read', 'phantom', 'snapshot', 'isolation'],
      'MVCC keeps row versions so readers do not block writers. `READ COMMITTED` sees the latest committed snapshot per statement (allowing non-repeatable reads); `REPEATABLE READ` freezes a transaction-start snapshot; `SERIALIZABLE` prevents write skew and phantom anomalies.',
    ],
    advanced: [
      'How does Write-Ahead Logging (WAL) and ARIES-style recovery guarantee durability and fast crash recovery?',
      ['WAL', 'checkpoint', 'redo', 'undo', 'LSN'],
      'WAL flushes log records containing Log Sequence Numbers (LSNs) to durable storage before dirty data pages reach disk. During recovery, ARIES performs Analysis to identify active transactions, Redo to replay logged changes, and Undo to roll back uncommitted transactions.',
    ],
  },
  'Computer Networks': {
    beginner: [
      'Walk through what happens at the network layer when a browser resolves a domain and establishes a TCP connection.',
      ['DNS', 'SYN', 'SYN-ACK', 'ACK', 'handshake'],
      'The client resolves the domain to an IP via DNS (cache -> recursive resolver -> authoritative NS), then executes the TCP 3-way handshake (`SYN`, `SYN-ACK`, `ACK`) to synchronize sequence numbers before sending TLS/HTTP traffic.',
    ],
    intermediate: [
      'Compare HTTP/1.1, HTTP/2, and HTTP/3 (QUIC). How does HTTP/3 solve head-of-line blocking?',
      ['multiplexing', 'QUIC', 'UDP', 'head-of-line', 'TLS'],
      'HTTP/1.1 suffers from application-layer HoL blocking across pipelined requests. HTTP/2 multiplexes streams over a single TCP connection, which still faces TCP-level HoL blocking on packet loss. HTTP/3 runs over QUIC (UDP), giving independent per-stream recovery and faster 0/1-RTT TLS 1.3 setup.',
    ],
    advanced: [
      'Explain TCP congestion control (Slow Start, AIMD, Fast Retransmit) and how BBR differs from loss-based algorithms like Cubic.',
      ['cwnd', 'Slow Start', 'Cubic', 'BBR', 'BDP'],
      'Loss-based TCP grows `cwnd` exponentially in Slow Start, then linearly, cutting rate on packet drops—which can cause bufferbloat. BBR estimates bottleneck bandwidth and minimum RTT to pace packets near the Bandwidth-Delay Product without filling intermediate router queues.',
    ],
  },
  'Operating Systems': {
    beginner: [
      'Explain the difference between a process and a thread, including memory sharing and context-switch overhead.',
      ['address space', 'stack', 'context switch', 'PCB', 'shared'],
      'A process has an isolated virtual address space, file descriptors, and PCB, making IPC and context switches heavier (TLB flush). Threads within the same process share heap, code, and globals while keeping separate stacks and registers.',
    ],
    intermediate: [
      'What are the four Coffman conditions for deadlock, and how do mutex lock ordering or try-lock timeouts prevent deadlocks?',
      ['mutual exclusion', 'hold and wait', 'circular wait', 'no preemption', 'ordering'],
      'Deadlock requires Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Enforcing a global lock acquisition hierarchy breaks Circular Wait, while try-lock with backoff breaks Hold and Wait.',
    ],
    advanced: [
      'Explain virtual memory paging, page faults, and how a multi-level page table with TLB avoids excessive memory overhead.',
      ['TLB', 'page fault', 'virtual', 'physical', 'multi-level'],
      'Virtual addresses split into page numbers and offsets translated via page tables. Multi-level page tables allocate entries lazily only for used regions, while the hardware TLB caches recent translations to avoid multiple memory lookups per instruction.',
    ],
  },
  React: {
    beginner: [
      'Why must React `key` props be stable and unique in lists instead of using array indices?',
      ['reconciliation', 'key', 'index', 'state', 'reordering'],
      'React uses `key` to match elements across renders during reconciliation. Array indices shift on insertions, deletions, or sorts, causing React to reuse mismatched component state and DOM nodes.',
    ],
    intermediate: [
      'Explain `useEffect` cleanup functions, dependency arrays, and common causes of stale closures or infinite re-render loops.',
      ['dependency', 'cleanup', 'stale closure', 're-render', 'reference'],
      '`useEffect` runs after commit and invokes the previous cleanup before re-running or unmounting. Missing dependencies cause stale closures over old state, while creating new object/function references inside render and listing them as dependencies triggers infinite loops.',
    ],
    advanced: [
      'How do React Concurrent rendering (`useTransition`), memoization (`useMemo`/`React.memo`), and React Server Components improve perceived performance?',
      ['transition', 'priority', 'memo', 'hydration', 'bundle'],
      '`useTransition` marks non-urgent state updates as interruptible so user input remains responsive. `React.memo` and `useMemo` skip expensive subtree work when props are stable, while Server Components render data-heavy UI on the server without shipping their component JS to the browser.',
    ],
  },
  JavaScript: {
    beginner: [
      'Explain `var`, `let`, and `const` scoping, hoisting, and the Temporal Dead Zone (TDZ).',
      ['hoisting', 'TDZ', 'block scope', 'function scope', 'const'],
      '`var` is function-scoped and hoisted with `undefined`. `let` and `const` are block-scoped and hoisted without initialization, remaining in the Temporal Dead Zone until their declaration line executes (`const` also prevents binding reassignment).',
    ],
    intermediate: [
      'Describe the JavaScript Event Loop, Call Stack, Microtask Queue (`Promise.then`), and Macrotask Queue (`setTimeout`) execution order.',
      ['call stack', 'microtask', 'macrotask', 'Promise', 'setTimeout'],
      'Synchronous code runs on the call stack until empty. Before the browser renders or pulls the next macrotask (`setTimeout`, UI events), the event loop drains the entire microtask queue (`Promise` callbacks, `queueMicrotask`).',
    ],
    advanced: [
      'Explain closures, lexical environments, and how improper closures or detached DOM references cause memory leaks in SPAs.',
      ['closure', 'lexical', 'garbage collection', 'listener', 'WeakMap'],
      'A closure retains references to its outer lexical scope even after the outer function returns. Uncleaned event listeners, timers, or caches holding references to detached DOM nodes or large objects prevent garbage collection—solved with cleanup hooks and `WeakMap`/`WeakRef`.',
    ],
  },
  'Spring Boot': {
    beginner: [
      'What does `@SpringBootApplication` combine, and how does Spring IoC / Dependency Injection wire beans via constructor injection?',
      ['SpringBootConfiguration', 'EnableAutoConfiguration', 'ComponentScan', 'constructor', 'IoC'],
      '`@SpringBootApplication` combines `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`. Constructor injection is preferred because dependencies can be `final`, invariants are enforced at instantiation, and classes are easily unit-tested without reflection.',
    ],
    intermediate: [
      'Explain how `@Transactional` works via AOP proxies in Spring Boot, and why self-invocation within the same class bypasses it.',
      ['proxy', 'AOP', 'self-invocation', 'rollback', 'transaction'],
      'Spring wraps `@Transactional` beans in dynamic proxies that open/commit/roll back transactions around external calls. Calling another `@Transactional` method via `this.method()` bypasses the proxy, so transaction boundaries do not start unless extracted into another bean.',
    ],
    advanced: [
      'How do you solve the JPA N+1 query problem and protect a Spring Boot API with stateless JWT validation and rate limiting?',
      ['N+1', 'JOIN FETCH', 'EntityGraph', 'Filter', 'JWT', 'stateless'],
      'Fix N+1 queries using `JOIN FETCH`, `@EntityGraph`, or batch fetching (`@BatchSize`) verified with SQL logging. For stateless security, place a `OncePerRequestFilter` in the Spring Security filter chain to validate JWT signatures/claims, paired with Redis token-bucket rate limiting.',
    ],
  },
  'System Design': {
    beginner: [
      'Compare horizontal vs vertical scaling, and explain the role of a reverse proxy / load balancer in a web architecture.',
      ['horizontal', 'vertical', 'load balancer', 'health check', 'stateless'],
      'Vertical scaling adds CPU/RAM to one machine (limited ceiling, single point of failure). Horizontal scaling adds stateless servers behind a load balancer that distributes traffic, terminates TLS, and performs health checks.',
    ],
    intermediate: [
      'Design a URL Shortener (like Bit.ly) handling 100M daily redirects. Cover API design, ID generation, caching, and database partitioning.',
      ['Base62', 'cache', 'read-heavy', 'shard', '301', '302'],
      'Separate write (`POST /shorten`) and read (`GET /:code`) paths. Generate unique IDs via distributed counter/Snowflake + Base62 encoding to avoid collisions. Since traffic is ~100:1 read-heavy, place Redis/CDN caching in front of sharded key-value or SQL storage.',
    ],
    advanced: [
      'Design a distributed rate limiter across multiple API gateway instances. Compare token bucket vs sliding window log and handle Redis failures.',
      ['token bucket', 'Redis', 'Lua', 'atomic', 'fail-open', 'consistent'],
      'Use Redis with atomic Lua scripts implementing token bucket or sliding window counter per `(user_id, endpoint)` key. Shard Redis by key hash across a cluster, keep low latency with connection pooling, and decide fail-open vs fail-closed fallback using local in-memory rate limits if Redis degrades.',
    ],
  },
}

const FOLLOWUP_TEMPLATES: {
  suffix: string
  extraKeys: string[]
  idealPrefix: string
  tip: string
}[] = [
  {
    suffix: 'Also explain one real production pitfall or edge case you would watch out for.',
    extraKeys: ['edge case', 'trade-off', 'production', 'latency', 'failure'],
    idealPrefix: 'Core Answer + Production Edge Case: ',
    tip: 'Explicitly mention one failure mode or boundary condition (timeouts, null inputs, memory pressure, or concurrency races).',
  },
  {
    suffix: 'How would you verify or test this behavior in practice?',
    extraKeys: ['test', 'benchmark', 'log', 'metric', 'verify'],
    idealPrefix: 'Core Answer + Verification Strategy: ',
    tip: 'Include concrete verification steps such as unit/integration tests, profiling, `EXPLAIN`, or observability metrics.',
  },
]

export function getQuestionsForTrack(
  category: string,
  difficulty: DifficultyLevel,
): PracticeQuestionItem[] {
  const entry = CATEGORY_TOPICS[category] ?? CATEGORY_TOPICS['System Design']
  const tierKey = difficulty.toLowerCase() as 'beginner' | 'intermediate' | 'advanced'
  const [prompt, keyPoints, idealAnswer] = entry[tierKey]

  return [
    {
      id: `${category}-${tierKey}-1`,
      category,
      difficulty,
      prompt,
      keyPoints,
      idealAnswer,
      tips: [
        'Structure your response: core definition -> mechanism -> trade-off.',
        'Include time/space complexity or concrete system constraints where relevant.',
      ],
    },
    {
      id: `${category}-${tierKey}-2`,
      category,
      difficulty,
      prompt: `${prompt} ${FOLLOWUP_TEMPLATES[0].suffix}`,
      keyPoints: [...keyPoints.slice(0, 3), ...FOLLOWUP_TEMPLATES[0].extraKeys],
      idealAnswer: `${FOLLOWUP_TEMPLATES[0].idealPrefix}${idealAnswer} In production, guard against overload, unexpected inputs, and monitor tail latency.`,
      tips: [FOLLOWUP_TEMPLATES[0].tip, 'Quantify the impact when discussing trade-offs.'],
    },
    {
      id: `${category}-${tierKey}-3`,
      category,
      difficulty,
      prompt: `Scenario Follow-Up (${category} · ${difficulty}): ${prompt} ${FOLLOWUP_TEMPLATES[1].suffix}`,
      keyPoints: [...keyPoints.slice(0, 3), ...FOLLOWUP_TEMPLATES[1].extraKeys],
      idealAnswer: `${FOLLOWUP_TEMPLATES[1].idealPrefix}${idealAnswer} Validate with targeted automated tests, benchmarks, and production metrics.`,
      tips: [FOLLOWUP_TEMPLATES[1].tip, 'Keep answers concise and outcome-focused.'],
    },
  ]
}

export interface SimulatedEvaluation {
  score: number
  feedback: string
  strengths: string[]
  weaknesses: string[]
  idealAnswer: string
  tips: string[]
}

export function evaluateAnswerSimulated(
  question: PracticeQuestionItem,
  answer: string,
): SimulatedEvaluation {
  const normalized = answer.toLowerCase()
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length

  const matchedKeys = question.keyPoints.filter((kw) =>
    normalized.includes(kw.toLowerCase()),
  )
  const missingKeys = question.keyPoints.filter(
    (kw) => !normalized.includes(kw.toLowerCase()),
  )

  const lengthScore = Math.min(35, Math.round((wordCount / 45) * 35))
  const keywordScore = Math.round(
    (matchedKeys.length / Math.max(1, question.keyPoints.length)) * 55,
  )
  const structureBonus = /[,.;:\n]/.test(answer) && wordCount >= 18 ? 10 : 4
  const score = Math.max(38, Math.min(96, lengthScore + keywordScore + structureBonus))

  const strengths: string[] = []
  if (matchedKeys.length > 0) {
    strengths.push(`Addressed key concepts: ${matchedKeys.slice(0, 4).join(', ')}.`)
  } else {
    strengths.push('Attempted a direct explanation of the prompt.')
  }
  if (wordCount >= 30) {
    strengths.push('Provided solid supporting detail and explanation depth.')
  }

  const weaknesses: string[] = []
  if (missingKeys.length > 0) {
    weaknesses.push(
      `Consider covering missing concepts: ${missingKeys.slice(0, 3).join(', ')}.`,
    )
  }
  if (wordCount < 25) {
    weaknesses.push('Answer is brief — expand on mechanics, edge cases, or trade-offs.')
  }
  if (weaknesses.length === 0) {
    weaknesses.push('Could add a brief concrete code snippet or numeric benchmark.')
  }

  const feedback =
    score >= 82
      ? 'Strong simulated evaluation: clear technical reasoning and good concept coverage.'
      : score >= 65
        ? 'Solid foundation, though adding deeper mechanism details and trade-offs will elevate your answer.'
        : 'Partial answer: expand on the core technical terms, complexity, and practical trade-offs.'

  return {
    score,
    feedback,
    strengths,
    weaknesses,
    idealAnswer: question.idealAnswer,
    tips: question.tips,
  }
}

export const LEARNING_GUIDE_TOPICS: GuideTopic[] = [
  {
    id: 'guide-dsa-trees',
    title: 'Trees, Graphs & Shortest Paths',
    category: 'DSA',
    accent: 'green',
    readTime: '12 min read',
    summary: 'Master BFS, DFS, topological sort, and Dijkstra invariants for coding rounds.',
    notes: [
      'Use BFS when finding shortest paths in unweighted graphs or level-order tree traversals.',
      'Use DFS for cycle detection, connected components, backtracking, and topological sorting.',
      'Dijkstra relies on a min-heap and non-negative edge weights; never use it when negative edges exist.',
    ],
    keyConcepts: [
      'Adjacency List vs Matrix (`O(V + E)` space vs `O(V^2)`)',
      'Visited set tracking before enqueuing to avoid duplicate BFS visits',
      'Kahn’s Algorithm (in-degree queue) for DAG ordering & cycle detection',
    ],
    exampleTitle: 'BFS Shortest Path Template (TypeScript)',
    exampleCode: `function shortestPath(adj: number[][], start: number, target: number): number {
  const dist = Array(adj.length).fill(-1);
  const queue: number[] = [start];
  dist[start] = 0;

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    if (node === target) return dist[node];
    for (const next of adj[node]) {
      if (dist[next] === -1) {
        dist[next] = dist[node] + 1;
        queue.push(next);
      }
    }
  }
  return -1;
}`,
    practiceQuestions: [
      {
        question: 'When does Kahn’s algorithm detect a cycle in a directed graph?',
        answer: 'When the number of popped zero-in-degree nodes is less than total vertices V.',
      },
      {
        question: 'What is the time complexity of Dijkstra with a binary heap?',
        answer: 'O((V + E) log V) on sparse graphs using an adjacency list.',
      },
    ],
  },
  {
    id: 'guide-sql-indexing',
    title: 'SQL Indexing & Query Plans',
    category: 'SQL / DBMS',
    accent: 'blue',
    readTime: '10 min read',
    summary: 'Understand B+ Tree indexes, leftmost prefix rules, covering indexes, and EXPLAIN.',
    notes: [
      'B+ Trees keep sorted keys in internal nodes and linked leaf pages, making range queries (`BETWEEN`, `>`) fast.',
      'Composite index `(a, b, c)` accelerates queries filtering on `(a)`, `(a, b)`, or `(a, b, c)`—not `(b)` alone.',
      'Place equality columns before range columns in composite indexes.',
    ],
    keyConcepts: [
      'Leftmost Prefix Rule in Composite Indexes',
      'Index-Only / Covering Scans (`INCLUDE` columns)',
      'Cardinality & Selectivity impact on Sequential Scan vs Index Scan',
    ],
    exampleTitle: 'Composite Index & Verification Query',
    exampleCode: `CREATE INDEX idx_orders_status_created
ON orders (status, created_at DESC)
INCLUDE (total_cents);

EXPLAIN ANALYZE
SELECT id, total_cents
FROM orders
WHERE status = 'PAID'
  AND created_at >= NOW() - INTERVAL '7 days';`,
    practiceQuestions: [
      {
        question: 'Why might a database ignore an index on a boolean column?',
        answer: 'Low selectivity (~50% rows match), making a sequential scan cheaper than random index I/O.',
      },
    ],
  },
  {
    id: 'guide-java-concurrency',
    title: 'JVM Memory & Concurrency',
    category: 'Java',
    accent: 'orange',
    readTime: '14 min read',
    summary: 'Heap generations, volatile happens-before guarantees, thread pools, and CompletableFuture.',
    notes: [
      '`volatile` guarantees visibility and ordering across threads, not compound atomicity (`count++`).',
      'Use `ThreadPoolExecutor` with bounded queues instead of unbounded `Executors.newCachedThreadPool()` in production.',
      '`CompletableFuture.supplyAsync` enables non-blocking pipelines; pass a custom executor for I/O work.',
    ],
    keyConcepts: [
      'Java Memory Model (JMM) Happens-Before Relationship',
      'CAS & Atomic classes (`AtomicInteger`, `LongAdder`)',
      'G1GC vs ZGC pause-time trade-offs',
    ],
    exampleTitle: 'Bounded Executor + CompletableFuture',
    exampleCode: `ExecutorService ioPool = Executors.newFixedThreadPool(16);
CompletableFuture<String> profileFuture = CompletableFuture
    .supplyAsync(() -> fetchUser(userId), ioPool)
    .thenCombine(
        CompletableFuture.supplyAsync(() -> fetchOrders(userId), ioPool),
        (user, orders) -> formatSummary(user, orders)
    );`,
    practiceQuestions: [
      {
        question: 'Does `volatile int x` make `x++` thread-safe?',
        answer: 'No. `x++` is read-modify-write; use `AtomicInteger` or synchronization.',
      },
    ],
  },
  {
    id: 'guide-system-design',
    title: 'Consistent Hashing & Caching',
    category: 'System Design',
    accent: 'green',
    readTime: '15 min read',
    summary: 'Minimize key remapping across cache nodes, prevent cache stampedes, and pick eviction policies.',
    notes: [
      'Modulo hashing (`hash(key) % N`) remaps nearly all keys when `N` changes; consistent hashing remaps only `~1/N` keys.',
      'Virtual nodes balance load unevenly distributed around the hash ring.',
      'Protect databases from cache stampedes with request coalescing (singleflight) or jittered TTLs.',
    ],
    keyConcepts: [
      'Cache-Aside vs Write-Through vs Write-Back',
      'Consistent Hashing Ring with Virtual Nodes',
      'Thundering Herd & Hot-Key Mitigation',
    ],
    exampleTitle: 'Cache-Aside Pattern with Jittered TTL',
    exampleCode: `async function getCachedProfile(userId: string) {
  const key = \`profile:\${userId}\`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  const row = await db.users.findById(userId);
  const jitter = Math.floor(Math.random() * 60);
  await redis.set(key, JSON.stringify(row), { EX: 300 + jitter });
  return row;
}`,
    practiceQuestions: [
      {
        question: 'Why add random jitter to cache TTLs?',
        answer: 'To spread out expirations and prevent simultaneous cache misses from overwhelming the database.',
      },
    ],
  },
  {
    id: 'guide-react-rendering',
    title: 'React Fiber & Hook Lifecycle',
    category: 'React',
    accent: 'blue',
    readTime: '11 min read',
    summary: 'Master reconciliation, effect timing, referential stability, and concurrent transitions.',
    notes: [
      'Keep render functions pure: never mutate state or run side effects during render.',
      'Prefer deriving values during render rather than syncing redundant state via `useEffect`.',
      'Use `useTransition` for heavy filtering or navigation so typing stays crisp.',
    ],
    keyConcepts: [
      'Render Phase vs Commit Phase',
      'Referential Equality in Dependency Arrays',
      'Derived State vs Redundant Effect Synchronization',
    ],
    exampleTitle: 'Derived Filtering Without Extra Effect State',
    exampleCode: `const visibleItems = useMemo(
  () => items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())),
  [items, query]
);`,
    practiceQuestions: [
      {
        question: 'When does a `useEffect` cleanup function execute?',
        answer: 'Before the effect re-runs on dependency changes and when the component unmounts.',
      },
    ],
  },
  {
    id: 'guide-cn-http',
    title: 'TCP Handshake, TLS & HTTP/3',
    category: 'Computer Networks',
    accent: 'orange',
    readTime: '9 min read',
    summary: 'Understand latency across DNS, TCP 3-way handshake, TLS 1.3, and QUIC multiplexing.',
    notes: [
      'TLS 1.3 cuts handshake latency down to 1-RTT (or 0-RTT for resumed sessions).',
      'HTTP/2 solves HTTP/1.1 HoL blocking but still shares one TCP stream.',
      'HTTP/3 uses QUIC over UDP so packet loss in one stream does not stall other streams.',
    ],
    keyConcepts: [
      'TCP SYN / SYN-ACK / ACK & Congestion Window',
      'TLS 1.3 Key Exchange & Certificates',
      'QUIC Independent Stream Multiplexing',
    ],
    exampleTitle: 'Inspecting Handshake & Protocol Timing',
    exampleCode: `curl -w "dns:%{time_namelookup} connect:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\\n" -o /dev/null -s https://example.com`,
    practiceQuestions: [
      {
        question: 'Why does HTTP/3 run over UDP instead of TCP?',
        answer: 'To avoid TCP-level head-of-line blocking and allow faster user-space congestion & stream evolution via QUIC.',
      },
    ],
  },
]

export const PREPARATION_KITS: PrepKit[] = [
  {
    id: 'kit-faang-30',
    title: '30-Day FAANG Prep Kit',
    accent: 'blue',
    level: 'Intermediate–Advanced',
    summary: 'High-impact DSA patterns, scalable system design, and concurrency mastery.',
    stages: [
      {
        id: 'faang-s1',
        stageTitle: 'Stage 1 · Core Algorithmic Patterns',
        topics: [
          {
            id: 'faang-t1',
            title: 'Sliding Window & Two Pointers',
            notes: 'Shrink left pointer whenever window invariant breaks; track counts with a fixed array or map.',
            practiceQuestion: 'Find the longest substring without repeating characters in O(n) time.',
            sampleAnswer: 'Maintain last-seen index map; jump `left = Math.max(left, seen[ch] + 1)` on duplicates.',
          },
          {
            id: 'faang-t2',
            title: 'Graphs: BFS, DFS & Union-Find',
            notes: 'Use Disjoint Set Union with path compression and union by rank for dynamic connectivity.',
            practiceQuestion: 'How do you count connected components or detect cycles in an undirected graph?',
            sampleAnswer: 'Iterate edges with Union-Find; an edge connecting two nodes with the same root forms a cycle.',
          },
        ],
      },
      {
        id: 'faang-s2',
        stageTitle: 'Stage 2 · Distributed Systems & Architecture',
        topics: [
          {
            id: 'faang-t3',
            title: 'Rate Limiting & API Gateways',
            notes: 'Compare Fixed Window, Sliding Window Log, and Token Bucket implementations.',
            practiceQuestion: 'Why is Token Bucket popular for public APIs?',
            sampleAnswer: 'It allows short controlled traffic bursts while enforcing a steady average refill rate.',
          },
          {
            id: 'faang-t4',
            title: 'Database Sharding & Replication',
            notes: 'Choose shard keys with high cardinality to avoid hot partitions.',
            practiceQuestion: 'What happens if you shard a social app purely by `country`?',
            sampleAnswer: 'Large countries create hot shards; composite or hash-based user_id sharding balances load.',
          },
        ],
      },
    ],
  },
  {
    id: 'kit-fullstack',
    title: 'Full-Stack Core Kit',
    accent: 'green',
    level: 'Beginner–Intermediate',
    summary: 'End-to-end web engineering across React, TypeScript, REST APIs, and SQL.',
    stages: [
      {
        id: 'fs-s1',
        stageTitle: 'Stage 1 · Frontend Architecture',
        topics: [
          {
            id: 'fs-t1',
            title: 'React State & Rendering Optimization',
            notes: 'Colocate state close to consumers and avoid unnecessary context churn.',
            practiceQuestion: 'How do you prevent an entire tree from re-rendering on high-frequency input?',
            sampleAnswer: 'Lift state down into isolated leaf components or split read/dispatch contexts.',
          },
          {
            id: 'fs-t2',
            title: 'JavaScript Async & Event Loop',
            notes: 'Use `Promise.all` for independent requests and `AbortController` to cancel stale fetches.',
            practiceQuestion: 'How do you prevent race conditions in search autocomplete fetches?',
            sampleAnswer: 'Pass an `AbortSignal` to `fetch` and abort the previous request inside `useEffect` cleanup.',
          },
        ],
      },
      {
        id: 'fs-s2',
        stageTitle: 'Stage 2 · Backend & Persistence',
        topics: [
          {
            id: 'fs-t3',
            title: 'REST Design, Pagination & Idempotency',
            notes: 'Prefer cursor-based pagination for large changing feeds; support `Idempotency-Key` on payments.',
            practiceQuestion: 'Why does OFFSET pagination degrade on deep pages?',
            sampleAnswer: 'The database still scans and discards `OFFSET` rows and can skip/duplicate items during inserts.',
          },
        ],
      },
    ],
  },
  {
    id: 'kit-cs-sprint',
    title: 'CS Fundamentals Sprint',
    accent: 'orange',
    level: 'All Levels',
    summary: 'Rapid revision across Operating Systems, DBMS, SQL, and Computer Networks.',
    stages: [
      {
        id: 'cs-s1',
        stageTitle: 'Stage 1 · OS & Databases',
        topics: [
          {
            id: 'cs-t1',
            title: 'Processes, Threads & Deadlocks',
            notes: 'Understand virtual memory, mutexes vs semaphores, and Coffman deadlock conditions.',
            practiceQuestion: 'What is the difference between a mutex and a binary semaphore?',
            sampleAnswer: 'A mutex has thread ownership (only the locker unlocks); a semaphore is a signaling count without ownership.',
          },
          {
            id: 'cs-t2',
            title: 'Normalization & ACID Transactions',
            notes: 'Balance 3NF integrity against read-heavy denormalization and MVCC isolation.',
            practiceQuestion: 'What anomaly does `REPEATABLE READ` prevent that `READ COMMITTED` allows?',
            sampleAnswer: 'Non-repeatable reads where reading the same row twice in one transaction returns different values.',
          },
        ],
      },
    ],
  },
]
