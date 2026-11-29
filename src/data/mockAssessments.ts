import type { DifficultyLevel } from './navigation'

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface CertificationTrack {
  id: string
  name: string
  category: string
  durationMinutes: number
  passingPercent: number
  accent: 'green' | 'blue' | 'orange'
  instructions: string[]
  questions: QuizQuestion[]
}

export interface ContestItem {
  id: string
  title: string
  category: string
  difficulty: DifficultyLevel
  status: 'upcoming' | 'archived'
  scheduleLabel: string
  durationLabel: string
  participantsLabel: string
  accent: 'green' | 'blue' | 'orange'
  instructions: string[]
  rules: string[]
  sampleProblems: {
    title: string
    difficulty: DifficultyLevel
    summary: string
  }[]
  isCustom?: boolean
}

export interface LeaderboardEntry {
  id: string
  name: string
  handle: string
  track: string
  score: number
  accuracy: number
  streak: number
  interviews: number
}

export interface InterviewAnswerRecord {
  questionId: string
  prompt: string
  userAnswer: string
  score: number
  feedback: string
  strengths: string[]
  weaknesses: string[]
  idealAnswer: string
  tips: string[]
}

export interface InterviewHistoryRecord {
  id: string
  category: string
  difficulty: DifficultyLevel
  overallScore: number
  dateLabel: string
  createdAt?: string
  durationLabel: string
  isDemoSeed?: boolean
  answers: InterviewAnswerRecord[]
}

export interface ResumeData {
  fullName: string
  role: string
  email: string
  phone: string
  location: string
  website: string
  github: string
  linkedin: string
  leetcode: string
  summary: string
  skills: string[]
  education: {
    id: string
    school: string
    degree: string
    period: string
    details: string
  }[]
  experience: {
    id: string
    company: string
    role: string
    period: string
    highlights: string
  }[]
  projects: {
    id: string
    name: string
    tech: string
    highlights: string
  }[]
  certifications: {
    id: string
    title: string
    issuer: string
    year: string
  }[]
  achievements: string[]
}

export const CERTIFICATION_TRACKS: CertificationTrack[] = [
  {
    id: 'cert-dsa',
    name: 'DSA Core Certification',
    category: 'DSA',
    durationMinutes: 15,
    passingPercent: 75,
    accent: 'green',
    instructions: [
      'Timed simulated assessment with 4 multiple-choice questions.',
      'Select one answer per question; you can navigate freely before submitting.',
      'Score 75% or higher to unlock a Demo Certificate preview.',
    ],
    questions: [
      {
        id: 'dsa-q1',
        prompt: 'Which data structure combination enables O(1) average get() and put() in an LRU Cache?',
        options: [
          'Binary Search Tree + Stack',
          'Hash Map + Doubly Linked List',
          'Min-Heap + Array',
          'Trie + Queue',
        ],
        correctIndex: 1,
        explanation: 'A hash map gives O(1) key lookup while a doubly linked list moves/evicts nodes in O(1).',
      },
      {
        id: 'dsa-q2',
        prompt: 'What is the worst-case time complexity of looking up a key in a balanced AVL tree?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'AVL trees maintain strict height balance O(log n), bounding lookup time.',
      },
      {
        id: 'dsa-q3',
        prompt: 'When does Dijkstra’s shortest path algorithm fail to guarantee the optimal answer?',
        options: [
          'When the graph is disconnected',
          'When edge weights are negative',
          'When the graph contains cycles of positive edges',
          'When the graph is directed',
        ],
        correctIndex: 1,
        explanation: 'Negative edge weights can lower paths to already finalized vertices.',
      },
      {
        id: 'dsa-q4',
        prompt: 'Which traversal of a Binary Search Tree yields elements in non-decreasing sorted order?',
        options: ['Pre-order', 'Post-order', 'In-order', 'Level-order'],
        correctIndex: 2,
        explanation: 'In-order visits Left -> Root -> Right, producing sorted values in a BST.',
      },
    ],
  },
  {
    id: 'cert-sql',
    name: 'SQL & Relational Databases',
    category: 'SQL / DBMS',
    durationMinutes: 12,
    passingPercent: 75,
    accent: 'blue',
    instructions: [
      'Simulated timed quiz covering SQL joins, indexing, and ACID isolation.',
      'No external connection required; graded immediately in browser.',
      'Passing threshold: 75%.',
    ],
    questions: [
      {
        id: 'sql-q1',
        prompt: 'Where should a filter on the right-side table be placed to keep unmatched left rows in a LEFT JOIN?',
        options: ['In the WHERE clause', 'In the ON clause', 'In the HAVING clause', 'In ORDER BY'],
        correctIndex: 1,
        explanation: 'Placing right-table predicates in ON preserves unmatched left rows with NULLs.',
      },
      {
        id: 'sql-q2',
        prompt: 'Which window function assigns consecutive ranks without gaps on ties (e.g., 1, 1, 2)?',
        options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE()'],
        correctIndex: 2,
        explanation: 'DENSE_RANK leaves no gaps after tied ranks.',
      },
      {
        id: 'sql-q3',
        prompt: 'Which ACID property ensures committed transactions survive a sudden power failure?',
        options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        correctIndex: 3,
        explanation: 'Durability persists committed state (commonly via Write-Ahead Logging).',
      },
      {
        id: 'sql-q4',
        prompt: 'For `WHERE status = "ACTIVE" AND created_at > ...`, what is the best composite B-tree index order?',
        options: [
          '(created_at, status)',
          '(status, created_at)',
          'Two separate hash indexes',
          'Full-text index on status',
        ],
        correctIndex: 1,
        explanation: 'Put equality columns (`status`) before range columns (`created_at`).',
      },
    ],
  },
  {
    id: 'cert-java-spring',
    name: 'Java & Spring Boot',
    category: 'Java / Spring Boot',
    durationMinutes: 15,
    passingPercent: 75,
    accent: 'orange',
    instructions: [
      'Covers JVM concurrency, collections, Spring IoC, and transaction proxies.',
      'Passing threshold: 75% unlocks a Demo Certificate.',
    ],
    questions: [
      {
        id: 'jsb-q1',
        prompt: 'Why does calling a `@Transactional` method from another method in the same class bypass the transaction?',
        options: [
          'Spring disables transactions for private/public methods',
          'Self-invocation via `this` bypasses the Spring AOP proxy',
          'Spring only commits on checked exceptions',
          'JVM JIT optimizes out the annotation',
        ],
        correctIndex: 1,
        explanation: 'Spring AOP wraps beans in proxies; internal `this.method()` calls bypass the proxy.',
      },
      {
        id: 'jsb-q2',
        prompt: 'Which feature does Java `volatile` provide?',
        options: [
          'Atomic compound increment (`x++`)',
          'Cross-thread visibility and instruction reordering prevention',
          'Deadlock detection',
          'Mutual exclusion lock',
        ],
        correctIndex: 1,
        explanation: '`volatile` enforces visibility and happens-before ordering, not compound atomicity.',
      },
      {
        id: 'jsb-q3',
        prompt: 'How do you typically eliminate the JPA N+1 query issue for an associated collection?',
        options: [
          'Use `JOIN FETCH` or `@EntityGraph`',
          'Switch all methods to `FetchType.EAGER` everywhere',
          'Remove primary keys',
          'Disable connection pooling',
        ],
        correctIndex: 0,
        explanation: '`JOIN FETCH` or `@EntityGraph` loads associations in a single query.',
      },
      {
        id: 'jsb-q4',
        prompt: 'Why is constructor injection preferred in Spring Boot services?',
        options: [
          'Allows immutable `final` fields and explicit required dependencies',
          'Requires `@Autowired` on every private field',
          'Prevents unit testing without Spring context',
          'Allows circular dependencies silently',
        ],
        correctIndex: 0,
        explanation: 'Constructor injection enforces mandatory dependencies and makes plain unit testing easy.',
      },
    ],
  },
  {
    id: 'cert-sysdesign',
    name: 'System Design Foundations',
    category: 'System Design',
    durationMinutes: 15,
    passingPercent: 75,
    accent: 'green',
    instructions: [
      'Evaluates caching, load balancing, consistent hashing, and rate limiting concepts.',
      'Score 75%+ to view your Demo Certificate.',
    ],
    questions: [
      {
        id: 'sd-q1',
        prompt: 'Why is consistent hashing preferred over `hash(key) % N` in distributed caches?',
        options: [
          'It eliminates network latency completely',
          'Only ~1/N keys remap when a node joins or leaves',
          'It removes the need for replication',
          'It compresses values automatically',
        ],
        correctIndex: 1,
        explanation: 'Consistent hashing minimizes cache invalidations during cluster scaling.',
      },
      {
        id: 'sd-q2',
        prompt: 'What problem does adding random jitter to cache TTLs help prevent?',
        options: ['SQL injection', 'Cache stampede / thundering herd', 'DNS poisoning', 'Memory fragmentation'],
        correctIndex: 1,
        explanation: 'Jitter prevents synchronized expirations from slamming the origin DB simultaneously.',
      },
      {
        id: 'sd-q3',
        prompt: 'Which HTTP status code is most appropriate when a client exceeds an API rate limit?',
        options: ['401 Unauthorized', '404 Not Found', '429 Too Many Requests', '502 Bad Gateway'],
        correctIndex: 2,
        explanation: '429 Too Many Requests signals rate-limit throttling (often paired with `Retry-After`).',
      },
      {
        id: 'sd-q4',
        prompt: 'Why do read-heavy services like URL shorteners rely heavily on caching?',
        options: [
          'Redirects can be served in sub-millisecond memory latency without hitting disk DB',
          'Caches guarantee ACID durability',
          'DNS cannot resolve URLs without Redis',
          'Caches replace HTTPS certificates',
        ],
        correctIndex: 0,
        explanation: 'Hot short codes fit in memory and avoid repeated database round-trips.',
      },
    ],
  },
]

export const INITIAL_CONTESTS: ContestItem[] = [
  {
    id: 'contest-14',
    title: 'Weekly Algo Sprint #14 (Simulated)',
    category: 'DSA',
    difficulty: 'Intermediate',
    status: 'upcoming',
    scheduleLabel: 'Upcoming · Saturday 8:00 PM IST',
    durationLabel: '90 mins',
    participantsLabel: '142 Demo Entries',
    accent: 'orange',
    instructions: [
      'Solve 3 algorithmic prompts covering sliding window, trees, and graph traversal.',
      'This is a simulated contest preview stored locally in your browser.',
    ],
    rules: [
      'Original solutions only during live rounds.',
      'Time complexity targets must be met to pass large constraints.',
      'Tie-breakers use total penalty time.',
    ],
    sampleProblems: [
      {
        title: 'A. Minimum Window Subarray Sum',
        difficulty: 'Beginner',
        summary: 'Find minimal contiguous subarray length with sum >= target.',
      },
      {
        title: 'B. Network Delay Propagation',
        difficulty: 'Intermediate',
        summary: 'Compute time for a signal to reach all nodes in a weighted directed graph.',
      },
      {
        title: 'C. Dynamic Job Scheduler',
        difficulty: 'Advanced',
        summary: 'Maximize weighted non-overlapping interval profit in O(n log n).',
      },
    ],
  },
  {
    id: 'contest-sql-1',
    title: 'Backend & SQL Speedrun (Simulated)',
    category: 'SQL',
    difficulty: 'Intermediate',
    status: 'upcoming',
    scheduleLabel: 'Upcoming · Wednesday 7:30 PM IST',
    durationLabel: '60 mins',
    participantsLabel: '96 Demo Entries',
    accent: 'blue',
    instructions: [
      'Write analytical SQL queries using CTEs, window functions, and index-friendly predicates.',
    ],
    rules: [
      'Standard ANSI SQL syntax.',
      'Avoid correlated subqueries where window functions suffice.',
    ],
    sampleProblems: [
      {
        title: 'A. Top 3 Salaries Per Department',
        difficulty: 'Intermediate',
        summary: 'Use `DENSE_RANK()` partitioned by department_id.',
      },
      {
        title: 'B. 7-Day Rolling Active Users',
        difficulty: 'Advanced',
        summary: 'Aggregate distinct daily active users across sliding 7-day frames.',
      },
    ],
  },
  {
    id: 'contest-sys-12',
    title: 'System Design Showdown #12 (Simulated Archive)',
    category: 'System Design',
    difficulty: 'Advanced',
    status: 'archived',
    scheduleLabel: 'Archived · Last Week',
    durationLabel: '75 mins',
    participantsLabel: '218 Demo Entries',
    accent: 'green',
    instructions: [
      'Review archived architecture prompts and benchmark expectations.',
    ],
    rules: [
      'Address functional requirements, capacity math, data model, and bottleneck mitigation.',
    ],
    sampleProblems: [
      {
        title: 'A. Multi-Region Notification Dispatcher',
        difficulty: 'Advanced',
        summary: 'Design reliable fan-out across email, push, and SMS with retry queues and deduplication.',
      },
    ],
  },
]

export const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', name: 'Aarav Mehta', handle: '@aarav_sys', track: 'System Design', score: 940, accuracy: 92, streak: 14, interviews: 24 },
  { id: 'lb-2', name: 'Elena Rostova', handle: '@elena_jvm', track: 'Java / Spring Boot', score: 905, accuracy: 89, streak: 11, interviews: 21 },
  { id: 'lb-3', name: 'Marcus Chen', handle: '@mchen_dsa', track: 'DSA', score: 882, accuracy: 88, streak: 9, interviews: 19 },
  { id: 'lb-4', name: 'Priya Nair', handle: '@priya_sql', track: 'SQL / Python', score: 856, accuracy: 86, streak: 8, interviews: 17 },
  { id: 'lb-5', name: 'Liam O’Connor', handle: '@liam_ui', track: 'React / JS', score: 830, accuracy: 84, streak: 6, interviews: 15 },
  { id: 'lb-6', name: 'Sofia Alvarez', handle: '@sofia_net', track: 'Computer Networks', score: 804, accuracy: 82, streak: 5, interviews: 13 },
]

export const INITIAL_INTERVIEW_HISTORY: InterviewHistoryRecord[] = [
  {
    id: 'hist-1',
    category: 'System Design',
    difficulty: 'Advanced',
    overallScore: 88,
    dateLabel: 'Sample · 2h ago',
    durationLabel: '18 mins',
    isDemoSeed: true,
    answers: [
      {
        questionId: 'sd-seed-1',
        prompt: 'Design a distributed rate limiter across multiple API gateway instances.',
        userAnswer:
          'Use Redis as a centralized store with an atomic Lua script implementing a Token Bucket per user ID and route. If Redis becomes unavailable, fail open with a local in-memory fallback.',
        score: 88,
        feedback: 'Strong architectural clarity with atomic Redis operations and graceful degradation.',
        strengths: ['Selected atomic Lua script to avoid race conditions.', 'Addressed Redis failure fallback.'],
        weaknesses: ['Could quantify Redis memory usage per 1M active keys.'],
        idealAnswer:
          'Use Redis cluster sharded by user key with atomic Token Bucket Lua scripts, connection pooling, and local fallback limits.',
        tips: ['Mention exact HTTP 429 + Retry-After headers.'],
      },
    ],
  },
  {
    id: 'hist-2',
    category: 'DSA',
    difficulty: 'Intermediate',
    overallScore: 84,
    dateLabel: 'Sample · Yesterday',
    durationLabel: '15 mins',
    isDemoSeed: true,
    answers: [
      {
        questionId: 'dsa-seed-1',
        prompt: 'Design an LRU Cache supporting get(key) and put(key, value) in O(1) average time.',
        userAnswer:
          'Pair a HashMap mapping keys to doubly linked list nodes. Move accessed nodes to the head and evict from the tail when capacity is exceeded.',
        score: 84,
        feedback: 'Accurate data structure pairing and O(1) eviction explanation.',
        strengths: ['Clearly paired HashMap + Doubly Linked List.'],
        weaknesses: ['Did not mention dummy head/tail sentinel nodes to simplify edge cases.'],
        idealAnswer:
          'Use HashMap<Key, Node> + Doubly Linked List with sentinel head/tail nodes for clean O(1) insert, promote, and evict.',
        tips: ['Discuss thread-safety considerations if asked as a follow-up.'],
      },
    ],
  },
  {
    id: 'hist-3',
    category: 'Spring Boot',
    difficulty: 'Intermediate',
    overallScore: 79,
    dateLabel: 'Sample · 3d ago',
    durationLabel: '14 mins',
    isDemoSeed: true,
    answers: [
      {
        questionId: 'sb-seed-1',
        prompt: 'Explain how @Transactional works via AOP proxies and why self-invocation bypasses it.',
        userAnswer:
          'Spring wraps beans in a proxy to open and commit transactions. Calling a method on `this` skips the proxy.',
        score: 79,
        feedback: 'Correct core explanation; expand on how to refactor to avoid self-invocation.',
        strengths: ['Identified AOP proxy mechanism and `this` self-invocation issue.'],
        weaknesses: ['Add solutions such as moving the method into a separate collaborator bean.'],
        idealAnswer:
          'Spring AOP creates dynamic proxies around beans; internal `this.method()` calls bypass the proxy. Extract the transactional method into another bean.',
        tips: ['Also mention checked vs unchecked exception rollback defaults.'],
      },
    ],
  },
  {
    id: 'hist-4',
    category: 'SQL',
    difficulty: 'Beginner',
    overallScore: 92,
    dateLabel: 'Sample · 5d ago',
    durationLabel: '11 mins',
    isDemoSeed: true,
    answers: [
      {
        questionId: 'sql-seed-1',
        prompt: 'Explain INNER JOIN vs LEFT JOIN and ON vs WHERE filter placement.',
        userAnswer:
          'INNER JOIN matches rows in both tables. LEFT JOIN keeps all left rows and pads NULLs. Filtering the right table in WHERE drops NULL rows, whereas putting it in ON keeps all left rows.',
        score: 92,
        feedback: 'Crisp, accurate distinction between ON and WHERE behavior.',
        strengths: ['Explained NULL preservation cleanly.'],
        weaknesses: ['Could include a tiny 2-line SQL snippet.'],
        idealAnswer:
          'LEFT JOIN preserves all left rows; right-table filters belong in ON to keep unmatched left rows.',
        tips: ['Great concise communication.'],
      },
    ],
  },
]

export const DEFAULT_RESUME_DATA: ResumeData = {
  fullName: 'Jordan Patel',
  role: 'Full-Stack Software Engineer',
  email: 'jordan.patel@example.dev',
  phone: '+1 (555) 234-8910',
  location: 'Bengaluru / Remote',
  website: 'https://jordanpatel.dev',
  github: 'github.com/jordanpatel',
  linkedin: 'linkedin.com/in/jordanpatel',
  leetcode: 'leetcode.com/u/jordanpatel',
  summary:
    'Software Engineer with strong foundations in distributed backend services, relational databases, and modern React/TypeScript interfaces. Proven track record reducing API p95 latency, building resilient microservices, and shipping accessible developer products.',
  skills: [
    'Java 21',
    'Spring Boot',
    'TypeScript',
    'React',
    'Python',
    'PostgreSQL',
    'Redis',
    'Docker',
    'System Design',
    'REST & GraphQL',
  ],
  education: [
    {
      id: 'edu-1',
      school: 'National Institute of Technology',
      degree: 'B.Tech in Computer Science & Engineering',
      period: '2021 – 2025',
      details: 'CGPA: 8.9/10 · Coursework: Data Structures, Operating Systems, DBMS, Computer Networks.',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'CloudPulse Systems',
      role: 'Software Engineering Intern',
      period: 'May 2024 – Aug 2024',
      highlights:
        'Built Spring Boot telemetry ingestion endpoints handling 12k req/min; added composite PostgreSQL indexes and Redis read-through caching, cutting p95 query latency by 42%.',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'PrepForge AI Interview Assistant',
      tech: 'React, TypeScript, Tailwind CSS, Vite',
      highlights:
        'Engineered an interactive technical interview platform with multi-track mock sessions, timed certification quizzes, contest scheduling, and an ATS-ready resume studio.',
    },
    {
      id: 'proj-2',
      name: 'Distributed Rate Limiter Service',
      tech: 'Java, Spring Boot, Redis, Lua',
      highlights:
        'Implemented an atomic Token Bucket rate limiter using Redis Lua scripts with graceful in-memory fallback and Prometheus latency metrics.',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      title: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      year: '2025',
    },
  ],
  achievements: [
    'Solved 450+ algorithmic problems across LeetCode and Codeforces (Knight badge).',
    'Finalist at National Cloud & Distributed Systems Hackathon (Top 5 of 180 teams).',
  ],
}
