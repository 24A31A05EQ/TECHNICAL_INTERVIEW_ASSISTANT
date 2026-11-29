import { CERTIFICATION_TRACKS } from './mockAssessments'
import type { CertificationTrack } from './mockAssessments'

export type CertCatalogCategory =
  | 'Cloud Computing'
  | 'Data and Analytics'
  | 'Developer and Software'
  | 'Networking and Security'
  | 'AI and Automation'

export type CertQuestionFormat =
  | 'mcq'
  | 'multi_select'
  | 'descriptive'
  | 'programming'
  | 'matching'
  | 'scenario'
  | 'sql'
  | 'troubleshooting'

export type CertExamLength = 10 | 12 | 15

export interface CertDomainBlueprint {
  name: string
  weightPercent: number
  topics: string[]
}

export interface CertificationCatalogTrack {
  id: string
  name: string
  catalogCategory: CertCatalogCategory
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  accent: 'green' | 'blue' | 'orange'
  description: string
  domains: CertDomainBlueprint[]
  allowedFormats: CertQuestionFormat[]
  durationMinutesByCount: Record<CertExamLength, number>
  defaultPassingPercent: number
  legacyTrack?: CertificationTrack
}

export const CERT_CATALOG_CATEGORIES: CertCatalogCategory[] = [
  'Cloud Computing',
  'Data and Analytics',
  'Developer and Software',
  'Networking and Security',
  'AI and Automation',
]

export const CERT_EXAM_LENGTHS: CertExamLength[] = [10, 12, 15]
export const DEFAULT_CERT_EXAM_LENGTH: CertExamLength = 12
export const CERT_PASS_THRESHOLDS = [70, 75, 80, 85] as const

const legacyById = new Map<string, CertificationTrack>(
  CERTIFICATION_TRACKS.map((t) => [t.id, t]),
)

export const EXPANDED_CERTIFICATION_CATALOG: CertificationCatalogTrack[] = [
  // ---------------------------------------------------------------------------
  // 1. CLOUD COMPUTING
  // ---------------------------------------------------------------------------
  {
    id: 'cert-aws-cp',
    name: 'AWS Cloud Practitioner',
    catalogCategory: 'Cloud Computing',
    category: 'AWS Cloud',
    difficulty: 'Beginner',
    accent: 'orange',
    description:
      'Practice core AWS cloud concepts, shared responsibility security, foundational compute/storage/database services, and billing models.',
    domains: [
      {
        name: 'Cloud Concepts & Architecture',
        weightPercent: 25,
        topics: ['Well-Architected Framework', 'Regions & Availability Zones', 'Elasticity & High Availability'],
      },
      {
        name: 'Security & Shared Responsibility',
        weightPercent: 30,
        topics: ['IAM Users/Roles/Policies', 'Shared Responsibility Model', 'KMS & Security Groups vs NACLs'],
      },
      {
        name: 'Core AWS Services',
        weightPercent: 30,
        topics: ['EC2, Lambda & ECS', 'S3, EBS & EFS', 'RDS, DynamoDB & VPC Routing'],
      },
      {
        name: 'Billing, Pricing & Support',
        weightPercent: 15,
        topics: ['On-Demand vs Reserved vs Spot', 'AWS Organizations & Budgets', 'Support Plans'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 18, 12: 22, 15: 28 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-az-900',
    name: 'Microsoft Azure Fundamentals (AZ-900)',
    catalogCategory: 'Cloud Computing',
    category: 'Microsoft Azure',
    difficulty: 'Beginner',
    accent: 'blue',
    description:
      'Prepare for Azure cloud models, core compute/networking/storage services, Microsoft Entra ID, and cost governance.',
    domains: [
      {
        name: 'Cloud Concepts & Service Models',
        weightPercent: 25,
        topics: ['IaaS vs PaaS vs SaaS', 'Shared Responsibility', 'Public/Private/Hybrid Cloud'],
      },
      {
        name: 'Azure Architecture & Services',
        weightPercent: 40,
        topics: ['Regions & Availability Zones', 'VMs, App Service & AKS', 'Blob Storage, VNets & Azure SQL'],
      },
      {
        name: 'Management, Identity & Governance',
        weightPercent: 35,
        topics: ['Microsoft Entra ID & RBAC', 'Azure Policy & Resource Locks', 'Cost Management & Tags'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 18, 12: 22, 15: 28 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-gcp-dl',
    name: 'Google Cloud Digital Leader',
    catalogCategory: 'Cloud Computing',
    category: 'Google Cloud',
    difficulty: 'Beginner',
    accent: 'green',
    description:
      'Build fluency in GCP cloud transformation, data/AI offerings, infrastructure modernization, and cloud security fundamentals.',
    domains: [
      {
        name: 'Digital Transformation & TCO',
        weightPercent: 20,
        topics: ['CapEx vs OpEx', 'Cloud Adoption Benefits', 'Sustainability & Shared Responsibility'],
      },
      {
        name: 'Innovating with Data & AI',
        weightPercent: 30,
        topics: ['BigQuery & Cloud Storage', 'Pub/Sub & Dataflow', 'Vertex AI & Pre-trained APIs'],
      },
      {
        name: 'Infrastructure & App Modernization',
        weightPercent: 30,
        topics: ['Compute Engine, GKE & Cloud Run', 'Anthos & Hybrid APIs', 'Apigee'],
      },
      {
        name: 'Trust, Security & Operations',
        weightPercent: 20,
        topics: ['Cloud IAM & KMS', 'Cloud Armor & DDoS', 'Cloud Monitoring & SLAs'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 18, 12: 22, 15: 28 },
    defaultPassingPercent: 75,
  },

  // ---------------------------------------------------------------------------
  // 2. DATA AND ANALYTICS
  // ---------------------------------------------------------------------------
  {
    id: 'cert-dp-900',
    name: 'Microsoft Azure Data Fundamentals (DP-900)',
    catalogCategory: 'Data and Analytics',
    category: 'Azure Data',
    difficulty: 'Beginner',
    accent: 'blue',
    description:
      'Practice core relational vs non-relational data concepts, Azure SQL/Cosmos DB workloads, and batch vs streaming analytics.',
    domains: [
      {
        name: 'Core Data Concepts',
        weightPercent: 25,
        topics: ['Structured vs Semi/Unstructured', 'OLTP vs OLAP', 'ETL vs ELT'],
      },
      {
        name: 'Relational Data on Azure',
        weightPercent: 30,
        topics: ['Normalization & Indexes', 'Azure SQL Database vs Managed Instance', 'SQL Query Concepts'],
      },
      {
        name: 'Non-Relational Data',
        weightPercent: 25,
        topics: ['Azure Cosmos DB APIs', 'Blob & Data Lake Storage', 'Partitioning & Key-Value Stores'],
      },
      {
        name: 'Analytics & Reporting Workloads',
        weightPercent: 20,
        topics: ['Star Schema & Synapse Analytics', 'Stream Analytics', 'Power BI Integration'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'sql', 'descriptive'],
    durationMinutesByCount: { 10: 20, 12: 24, 15: 30 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-pl-300',
    name: 'Power BI Data Analyst (PL-300)',
    catalogCategory: 'Data and Analytics',
    category: 'Power BI & BI Analytics',
    difficulty: 'Intermediate',
    accent: 'orange',
    description:
      'Test practical Power Query transformations, star-schema data modeling, DAX measures/filter context, visuals, and RLS workspaces.',
    domains: [
      {
        name: 'Prepare Data (Power Query)',
        weightPercent: 25,
        topics: ['Data Profiling & Cleansing', 'Merge vs Append Queries', 'Query Folding'],
      },
      {
        name: 'Model Data & DAX',
        weightPercent: 35,
        topics: ['Star Schema & Cardinality', 'Calculated Columns vs Measures', 'CALCULATE & Filter Context'],
      },
      {
        name: 'Visualize & Analyze',
        weightPercent: 25,
        topics: ['Visual Selection & Tooltips', 'Drill-through & Bookmarks', 'Q&A & Key Influencers'],
      },
      {
        name: 'Deploy & Secure Assets',
        weightPercent: 15,
        topics: ['Workspaces & Apps', 'Row-Level Security (RLS)', 'Scheduled Refresh & Gateways'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 20, 12: 25, 15: 32 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-sql-db',
    name: 'SQL and Database Fundamentals',
    catalogCategory: 'Data and Analytics',
    category: 'SQL & Databases',
    difficulty: 'Beginner',
    accent: 'blue',
    description:
      'Comprehensive practice across SQL querying, joins, aggregations, keys/constraints, normalization, B-tree indexes, and ACID transactions.',
    domains: [
      {
        name: 'Querying, Filtering & Joins',
        weightPercent: 35,
        topics: ['SELECT/WHERE/ORDER BY', 'INNER vs LEFT JOIN & ON vs WHERE', 'GROUP BY & HAVING'],
      },
      {
        name: 'Schema Design & Constraints',
        weightPercent: 25,
        topics: ['Primary/Foreign Keys', '1NF–3NF Normalization', 'NOT NULL, UNIQUE & CHECK'],
      },
      {
        name: 'Indexing, Window Functions & ACID',
        weightPercent: 40,
        topics: ['Composite B-Tree Indexes', 'ROW_NUMBER / DENSE_RANK', 'Transactions & Isolation Levels'],
      },
    ],
    allowedFormats: ['mcq', 'sql', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 22, 12: 26, 15: 32 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-sql',
    name: 'SQL & Relational Databases',
    catalogCategory: 'Data and Analytics',
    category: 'SQL / DBMS',
    difficulty: 'Intermediate',
    accent: 'blue',
    description:
      'Preserved relational database assessment covering joins, window rankings, ACID durability, and composite index selectivity.',
    domains: [
      {
        name: 'Joins & Subqueries',
        weightPercent: 30,
        topics: ['LEFT JOIN ON vs WHERE', 'CTEs & EXISTS'],
      },
      {
        name: 'Window Functions & Analytics',
        weightPercent: 35,
        topics: ['DENSE_RANK vs RANK', 'LAG/LEAD & Running Sums'],
      },
      {
        name: 'ACID & Query Optimization',
        weightPercent: 35,
        topics: ['Durability & WAL', 'Composite Index Ordering'],
      },
    ],
    allowedFormats: ['mcq', 'sql', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 22, 12: 26, 15: 32 },
    defaultPassingPercent: 75,
    legacyTrack: legacyById.get('cert-sql'),
  },

  // ---------------------------------------------------------------------------
  // 3. DEVELOPER AND SOFTWARE
  // ---------------------------------------------------------------------------
  {
    id: 'cert-github',
    name: 'GitHub Foundations',
    catalogCategory: 'Developer and Software',
    category: 'Git & GitHub',
    difficulty: 'Beginner',
    accent: 'green',
    description:
      'Practice Git workflows, branching & pull requests, GitHub Actions CI/CD, Issues/Projects, and repository security.',
    domains: [
      {
        name: 'Git & Repository Basics',
        weightPercent: 30,
        topics: ['Commits, Branches & Tags', 'Merge vs Rebase', '.gitignore & Forks'],
      },
      {
        name: 'Collaboration & Pull Requests',
        weightPercent: 30,
        topics: ['PR Reviews & Draft PRs', 'CODEOWNERS & Branch Protection', 'Issues & Projects'],
      },
      {
        name: 'GitHub Actions & Security',
        weightPercent: 40,
        topics: ['Workflows, Triggers & Secrets', 'Dependabot & Secret Scanning', 'Markdown & Pages'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 18, 12: 22, 15: 28 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-java-prog',
    name: 'Java Programming',
    catalogCategory: 'Developer and Software',
    category: 'Java',
    difficulty: 'Intermediate',
    accent: 'orange',
    description:
      'Evaluate mastery of Java OOP, Collections & Generics, Streams/Lambdas, Exception Handling, Concurrency, and JVM internals.',
    domains: [
      {
        name: 'Core Language & OOP',
        weightPercent: 25,
        topics: ['Primitives, Strings & Immutability', 'Inheritance, Interfaces & Records', 'equals/hashCode Contract'],
      },
      {
        name: 'Collections, Generics & Streams',
        weightPercent: 35,
        topics: ['HashMap vs TreeMap', 'PECS Wildcards', 'Streams & Collectors'],
      },
      {
        name: 'Exceptions, Concurrency & JVM',
        weightPercent: 40,
        topics: ['Try-with-Resources', 'Executors, CompletableFuture & volatile', 'Heap, Metaspace & GC'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'programming', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 25, 12: 30, 15: 38 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-python-prog',
    name: 'Python Programming',
    catalogCategory: 'Developer and Software',
    category: 'Python',
    difficulty: 'Intermediate',
    accent: 'blue',
    description:
      'Practice Python data structures, comprehensions, decorators, generators, OOP, async/concurrency, and idiomatic debugging.',
    domains: [
      {
        name: 'Data Structures & Idioms',
        weightPercent: 30,
        topics: ['Lists/Tuples/Dicts/Sets', 'Comprehensions & Slicing', 'Mutability & Default Arg Traps'],
      },
      {
        name: 'Functions, OOP & Generators',
        weightPercent: 35,
        topics: ['Closures & Decorators', 'yield Generators & Iterators', 'Dataclasses & Dunder Methods'],
      },
      {
        name: 'Concurrency, Typing & Testing',
        weightPercent: 35,
        topics: ['GIL: Threading vs Multiprocessing vs asyncio', 'Context Managers (`with`)', 'pytest & Type Hints'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'programming', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 25, 12: 30, 15: 38 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-js-dev',
    name: 'JavaScript Developer Fundamentals',
    catalogCategory: 'Developer and Software',
    category: 'JavaScript',
    difficulty: 'Intermediate',
    accent: 'orange',
    description:
      'Test execution context, closures, `this` binding, ES6+ immutability, DOM events, Promises, and Event Loop sequencing.',
    domains: [
      {
        name: 'Scope, Closures & `this`',
        weightPercent: 30,
        topics: ['var/let/const & TDZ', 'Lexical Closures', 'Arrow vs Regular `this` Binding'],
      },
      {
        name: 'Objects, Arrays & ES6+',
        weightPercent: 35,
        topics: ['map/filter/reduce', 'Shallow vs structuredClone', 'Strict Equality & Nullish Coalescing'],
      },
      {
        name: 'Async JS, DOM & Event Loop',
        weightPercent: 35,
        topics: ['Microtasks vs Macrotasks', 'Promise.all vs allSettled', 'Event Delegation & Bubbling'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'programming', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 24, 12: 28, 15: 36 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-dsa',
    name: 'DSA Core Certification',
    catalogCategory: 'Developer and Software',
    category: 'DSA',
    difficulty: 'Intermediate',
    accent: 'green',
    description:
      'Preserved algorithms track expanded to full mock-exam length covering complexity, trees, graphs, heaps, and dynamic programming.',
    domains: [
      {
        name: 'Linear Patterns & Complexity',
        weightPercent: 30,
        topics: ['Big-O Bounds', 'Sliding Window & Hashing', 'Stacks/Queues'],
      },
      {
        name: 'Trees, BSTs & Heaps',
        weightPercent: 35,
        topics: ['BFS/DFS & LCA', 'AVL/BST Invariants', 'Top-K Min-Heaps'],
      },
      {
        name: 'Graphs & Dynamic Programming',
        weightPercent: 35,
        topics: ['Dijkstra & Topological Sort', 'Memoization & Tabulation', 'Backtracking'],
      },
    ],
    allowedFormats: ['mcq', 'programming', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 25, 12: 30, 15: 38 },
    defaultPassingPercent: 75,
    legacyTrack: legacyById.get('cert-dsa'),
  },
  {
    id: 'cert-java-spring',
    name: 'Java & Spring Boot',
    catalogCategory: 'Developer and Software',
    category: 'Java / Spring Boot',
    difficulty: 'Intermediate',
    accent: 'orange',
    description:
      'Preserved enterprise Java backend track covering Spring IoC/DI, Boot auto-configuration, JPA/Hibernate N+1 fixes, and Spring Security.',
    domains: [
      {
        name: 'Spring IoC, DI & Boot',
        weightPercent: 35,
        topics: ['Constructor Injection', 'Bean Scopes & AOP Proxies', 'Auto-Configuration'],
      },
      {
        name: 'REST APIs & Data JPA/Hibernate',
        weightPercent: 35,
        topics: ['DTO Validation & ProblemDetail', 'N+1 Query Fixes', 'Entity Lifecycle'],
      },
      {
        name: 'Security & Concurrency',
        weightPercent: 30,
        topics: ['Stateless JWT & SecurityFilterChain', 'BCrypt & CSRF', 'JVM & Threads'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'programming', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 25, 12: 30, 15: 36 },
    defaultPassingPercent: 75,
    legacyTrack: legacyById.get('cert-java-spring'),
  },
  {
    id: 'cert-sysdesign',
    name: 'System Design Foundations',
    catalogCategory: 'Developer and Software',
    category: 'System Design',
    difficulty: 'Advanced',
    accent: 'green',
    description:
      'Preserved distributed systems architecture exam covering scaling, caching, consistent hashing, rate limiting, and fault tolerance.',
    domains: [
      {
        name: 'Scaling, Load Balancing & Caching',
        weightPercent: 35,
        topics: ['L4 vs L7 Load Balancers', 'Consistent Hashing', 'Cache-Aside & Stampede Prevention'],
      },
      {
        name: 'Storage & API Architecture',
        weightPercent: 35,
        topics: ['SQL vs NoSQL & Sharding', 'Rate Limiting & Idempotency', 'AuthN/AuthZ'],
      },
      {
        name: 'Distributed Systems & Reliability',
        weightPercent: 30,
        topics: ['CAP & Quorums', 'Circuit Breakers & Backoff Jitter', 'Case Studies'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 24, 12: 28, 15: 35 },
    defaultPassingPercent: 75,
    legacyTrack: legacyById.get('cert-sysdesign'),
  },

  // ---------------------------------------------------------------------------
  // 4. NETWORKING AND SECURITY
  // ---------------------------------------------------------------------------
  {
    id: 'cert-cisco-net',
    name: 'Cisco Networking Fundamentals',
    catalogCategory: 'Networking and Security',
    category: 'Cisco Networking',
    difficulty: 'Intermediate',
    accent: 'blue',
    description:
      'Practice subnetting (CIDR/VLSM), VLANs & trunking, Spanning Tree, OSPF routing, NAT/ACL troubleshooting, and IOS concepts.',
    domains: [
      {
        name: 'IPv4/IPv6 & Subnetting',
        weightPercent: 25,
        topics: ['CIDR & VLSM Masks', 'Private IP Ranges', 'IPv6 Addressing'],
      },
      {
        name: 'Switching, VLANs & STP',
        weightPercent: 25,
        topics: ['802.1Q Trunking', 'MAC Table Learning', 'Spanning Tree Protocol (STP)'],
      },
      {
        name: 'Routing, NAT & ACLs',
        weightPercent: 30,
        topics: ['Static vs OSPF Routing', 'Administrative Distance', 'PAT/NAT & Standard vs Extended ACLs'],
      },
      {
        name: 'Network Troubleshooting',
        weightPercent: 20,
        topics: ['ARP, DHCP & DNS Failures', 'traceroute / ping Diagnostics', 'Duplex/MTU Mismatch'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 22, 12: 26, 15: 34 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-cybersec',
    name: 'Cybersecurity Fundamentals',
    catalogCategory: 'Networking and Security',
    category: 'Cybersecurity',
    difficulty: 'Intermediate',
    accent: 'orange',
    description:
      'Practice CIA triad, threat modeling, OWASP Top 10 web vulnerabilities, cryptography/TLS, IAM/Zero Trust, and incident response.',
    domains: [
      {
        name: 'Security Principles & IAM',
        weightPercent: 25,
        topics: ['CIA Triad & Least Privilege', 'MFA & Zero Trust', 'Symmetric vs Asymmetric Encryption'],
      },
      {
        name: 'Application & Web Threats',
        weightPercent: 30,
        topics: ['SQL Injection & XSS', 'CSRF & SSRF', 'Broken Access Control (IDOR)'],
      },
      {
        name: 'Network & Infrastructure Defense',
        weightPercent: 25,
        topics: ['TLS Handshake & PKI', 'Firewalls, IDS/IPS & VPNs', 'Phishing & Ransomware'],
      },
      {
        name: 'Security Operations & Response',
        weightPercent: 20,
        topics: ['Incident Response Lifecycle', 'SIEM & Log Triage', 'Patch & Vulnerability Management'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 22, 12: 26, 15: 32 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-net-basics',
    name: 'Networking Basics',
    catalogCategory: 'Networking and Security',
    category: 'Computer Networks',
    difficulty: 'Beginner',
    accent: 'blue',
    description:
      'Master OSI vs TCP/IP layers, DNS resolution, TCP 3-way handshake, common ports, HTTP/HTTPS, and connectivity debugging.',
    domains: [
      {
        name: 'OSI & TCP/IP Layers',
        weightPercent: 30,
        topics: ['Layer 2 MAC vs Layer 3 IP', 'TCP vs UDP Trade-offs', 'Encapsulation'],
      },
      {
        name: 'Core Protocols & Ports',
        weightPercent: 35,
        topics: ['DNS, DHCP & ARP', 'HTTP/HTTPS, SSH, SMTP & TLS', 'TCP 3-Way Handshake'],
      },
      {
        name: 'Practical Diagnostics',
        weightPercent: 35,
        topics: ['Default Gateway & Subnet Masks', 'Firewall Port Blocking', 'Latency vs Bandwidth'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting'],
    durationMinutesByCount: { 10: 18, 12: 22, 15: 28 },
    defaultPassingPercent: 75,
  },

  // ---------------------------------------------------------------------------
  // 5. AI AND AUTOMATION
  // ---------------------------------------------------------------------------
  {
    id: 'cert-ai-fund',
    name: 'AI Fundamentals',
    catalogCategory: 'AI and Automation',
    category: 'Artificial Intelligence',
    difficulty: 'Beginner',
    accent: 'green',
    description:
      'Cover supervised vs unsupervised ML, train/val/test splits, classification/regression metrics, neural basics, and responsible AI.',
    domains: [
      {
        name: 'Machine Learning Paradigms',
        weightPercent: 30,
        topics: ['Supervised vs Unsupervised vs RL', 'Features, Labels & Overfitting', 'Bias-Variance Trade-off'],
      },
      {
        name: 'Model Evaluation & Metrics',
        weightPercent: 30,
        topics: ['Precision, Recall & F1', 'ROC-AUC vs Accuracy on Imbalanced Data', 'RMSE & MAE'],
      },
      {
        name: 'Computer Vision, NLP & Neural Nets',
        weightPercent: 20,
        topics: ['Embeddings & Tokenization', 'CNNs & Transformers Overview', 'Inference vs Training'],
      },
      {
        name: 'Responsible & Ethical AI',
        weightPercent: 20,
        topics: ['Fairness & Dataset Bias', 'Explainability & Privacy', 'Human-in-the-Loop'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 18, 12: 22, 15: 28 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-genai-fund',
    name: 'Generative AI Fundamentals',
    catalogCategory: 'AI and Automation',
    category: 'Generative AI & LLMs',
    difficulty: 'Intermediate',
    accent: 'green',
    description:
      'Practice LLM architecture basics, prompt engineering, structured JSON outputs, RAG + vector search, evaluation, and safety guardrails.',
    domains: [
      {
        name: 'LLM Foundations & Inference',
        weightPercent: 25,
        topics: ['Tokens, Context Windows & Attention', 'Temperature & Top-p', 'Latency vs Quality'],
      },
      {
        name: 'Prompt Engineering & Structured Outputs',
        weightPercent: 25,
        topics: ['Zero-Shot vs Few-Shot', 'System Prompts & JSON Schemas', 'Tool / Function Calling'],
      },
      {
        name: 'RAG, Embeddings & Fine-Tuning',
        weightPercent: 30,
        topics: ['Chunking & Vector Similarity', 'RAG vs Fine-Tuning Decisions', 'Grounding & Citations'],
      },
      {
        name: 'Safety, Guardrails & Evaluation',
        weightPercent: 20,
        topics: ['Hallucination Mitigation', 'Prompt Injection Defense', 'Server-Side API Key Isolation'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'descriptive'],
    durationMinutesByCount: { 10: 20, 12: 24, 15: 30 },
    defaultPassingPercent: 75,
  },
  {
    id: 'cert-uipath',
    name: 'UiPath Automation Fundamentals',
    catalogCategory: 'AI and Automation',
    category: 'RPA & UiPath',
    difficulty: 'Intermediate',
    accent: 'orange',
    description:
      'Prepare for UiPath Studio workflows, selectors & UI automation, DataTables, REFramework error handling, and Orchestrator queues.',
    domains: [
      {
        name: 'Studio Workflows & Control Flow',
        weightPercent: 25,
        topics: ['Sequences vs Flowcharts vs State Machines', 'Variables & Arguments (In/Out/InOut)', 'Invoke Workflow'],
      },
      {
        name: 'UI Automation & Selectors',
        weightPercent: 30,
        topics: ['Static vs Dynamic Selectors', 'Wildcards & Anchors', 'Modern Design Experience & Simulate Click'],
      },
      {
        name: 'Data Manipulation & Excel/PDF',
        weightPercent: 20,
        topics: ['DataTables & For Each Row', 'String/Regex Parsing', 'Workbook vs Excel Scope'],
      },
      {
        name: 'Orchestrator & Exception Handling',
        weightPercent: 25,
        topics: ['Try-Catch & Rethrow', 'Business vs System Exceptions', 'Queues, Assets & Unattended Robots'],
      },
    ],
    allowedFormats: ['mcq', 'multi_select', 'matching', 'scenario', 'troubleshooting', 'descriptive'],
    durationMinutesByCount: { 10: 20, 12: 24, 15: 30 },
    defaultPassingPercent: 75,
  },
]

export function findCatalogTrackById(id: string | null | undefined): CertificationCatalogTrack | null {
  if (!id) return null
  return EXPANDED_CERTIFICATION_CATALOG.find((t) => t.id === id) ?? null
}
