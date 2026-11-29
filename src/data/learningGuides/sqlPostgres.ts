import type { LearningChapter } from './types'

export const SQL_POSTGRES_CHAPTERS: LearningChapter[] = [
  {
    id: 'sql-fundamentals',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 1,
    title: 'SQL Fundamentals',
    summary:
      'Understand relational tables, DDL vs DML vs DCL, SQL logical execution order, and NULL three-valued logic.',
    introduction:
      'SQL (Structured Query Language) is declarative: you describe WHAT result set you want, and the query planner optimizes HOW to scan, join, and filter tables. Understanding logical execution order and NULL semantics immediately eliminates subtle query bugs.',
    subtopics: [
      {
        title: '1. Logical Query Execution Order',
        explanation:
          'Although you write `SELECT` first, databases logically evaluate clauses in this order: `FROM / JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` (and window functions) -> `DISTINCT` -> `ORDER BY` -> `LIMIT / OFFSET`. That explains why column aliases defined in `SELECT` work in `ORDER BY` yet fail inside `WHERE`!',
        diagram: `Written Order:  SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT
Logical Order:  FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT`,
      },
      {
        title: '2. Three-Valued NULL Logic & DDL vs DML',
        explanation:
          'In SQL, `NULL` represents unknown/missing—NOT zero or empty string. Comparing `col = NULL` ALWAYS evaluates to UNKNOWN (falsy)! Always use `IS NULL` or `IS NOT NULL` (or PostgreSQL’s `IS DISTINCT FROM`). DDL (`CREATE`, `ALTER`, `DROP`) defines schemas; DML (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) queries and modifies data.',
      },
    ],
    realWorldApplications: [
      'Designing transactional schemas and debugging why aliased computed columns fail in `WHERE`.',
    ],
    keyTakeaways: [
      'Never write `WHERE deleted_at = NULL`; always write `WHERE deleted_at IS NULL`.',
      'Because `SELECT` runs after `WHERE`, wrap expressions in a CTE or subquery if you want to filter by a computed alias.',
    ],
    commonMistakes: [
      'Writing `!= NULL` or `NOT IN (subquery)` when the subquery can return a `NULL` (makes `NOT IN` return 0 rows!).',
    ],
    interviewRelevance: [
      'Logical execution order, `NULL` comparisons, `DELETE` vs `TRUNCATE` vs `DROP`.',
    ],
    practiceQuestions: [
      {
        id: 'sql-fund-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does `SELECT * FROM users WHERE middle_name = NULL` always return zero rows?',
        answer: 'In SQL three-valued logic, any equality comparison with `NULL` evaluates to UNKNOWN rather than TRUE.',
        explanation:
          'Use `WHERE middle_name IS NULL` to match missing values cleanly.',
      },
      {
        id: 'sql-fund-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'Why can `SELECT * FROM orders WHERE id NOT IN (SELECT order_id FROM refunds)` return zero rows if one `refunds.order_id` is NULL?',
        answer: '`x NOT IN (1, NULL)` expands to `x != 1 AND x != NULL` -> `TRUE AND UNKNOWN` -> `UNKNOWN`, filtering out every row!',
        explanation:
          'Use `NOT EXISTS` or filter `WHERE order_id IS NOT NULL` inside the subquery.',
        solutionLanguage: 'sql',
        solutionCode: `SELECT o.id, o.total_cents
FROM orders o
WHERE NOT EXISTS (
  SELECT 1 FROM refunds r WHERE r.order_id = o.id
);`,
      },
      {
        id: 'sql-fund-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Compare `DELETE`, `TRUNCATE`, and `DROP` in PostgreSQL regarding transaction rollback, triggers, and disk reclamation.',
        answer: 'DELETE logs row-level deletes, fires row triggers, and keeps table structure; TRUNCATE deallocates pages immediately with minimal WAL (and still rolls back inside a Postgres transaction); DROP removes the table definition entirely.',
        explanation:
          'Unlike some engines, PostgreSQL DDL and `TRUNCATE` are transactional and can be rolled back inside `BEGIN ... ROLLBACK`.',
      },
    ],
  },
  {
    id: 'sql-select-where-order',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 2,
    title: 'SELECT, WHERE, ORDER BY',
    summary:
      'Filter efficiently with sargable predicates, pattern matching (LIKE/ILIKE), pagination (OFFSET vs Keyset), and NULLS LAST.',
    introduction:
      'Retrieving exact rows cleanly without scanning unnecessary data requires understanding predicate sargability (index friendliness), deterministic sorting, and scalable pagination.',
    subtopics: [
      {
        title: '1. Sargable Predicates & Pattern Matching',
        explanation:
          'A predicate is "sargable" (Search ARGument-able) when the database can still use a B-tree index. Wrapping indexed columns in functions (`WHERE EXTRACT(YEAR FROM created_at) = 2026`) prevents normal index use; write range bounds (`created_at >= "2026-01-01" AND created_at < "2027-01-01"`) instead. In PostgreSQL, `LIKE` is case-sensitive while `ILIKE` is case-insensitive.',
      },
      {
        title: '2. Deterministic Sorting & Keyset (Cursor) Pagination',
        explanation:
          'Sorting by a non-unique column (like `ORDER BY created_at DESC`) can return ties in arbitrary order across pages; append a unique tie-breaker (`ORDER BY created_at DESC, id DESC`). For deep pagination on large tables, prefer keyset cursor filtering over large `OFFSET` scans.',
        codeTitle: 'Keyset Pagination vs Deep OFFSET',
        codeLanguage: 'sql',
        code: `-- Scalable keyset pagination using composite index (user_id, created_at DESC, id DESC)
SELECT id, category, overall_score, created_at
FROM interviews
WHERE user_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
      },
    ],
    realWorldApplications: [
      'Infinite-scroll feeds and audit-log APIs serving millions of rows cleanly.',
    ],
    keyTakeaways: [
      'Avoid wrapping indexed columns in functions inside `WHERE`.',
      'Always add a unique column tie-breaker (`id`) when using `ORDER BY` + `LIMIT` for pagination.',
    ],
    commonMistakes: [
      'Leading wildcard `LIKE "%alice%"` disabling standard B-tree indexes (use pg_trgm GIN indexes for substring search).',
    ],
    interviewRelevance: [
      'Sargable queries, `OFFSET` vs cursor pagination performance, and `NULLS FIRST / LAST`.',
    ],
    practiceQuestions: [
      {
        id: 'sql-swo-b1',
        difficulty: 'Beginner',
        kind: 'SQL Query',
        question: 'Write a query to return the top 5 highest-scoring interviews for a given user, breaking ties by most recent `created_at`.',
        answer: 'Filter by `user_id`, order by `overall_score DESC, created_at DESC`, and apply `LIMIT 5`.',
        explanation:
          'Adding `created_at DESC` ensures deterministic tie-breaking.',
        solutionLanguage: 'sql',
        solutionCode: `SELECT id, category, overall_score, created_at
FROM interviews
WHERE user_id = $1
ORDER BY overall_score DESC NULLS LAST, created_at DESC
LIMIT 5;`,
      },
      {
        id: 'sql-swo-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Why does `WHERE LOWER(email) = "ada@dev.io"` skip a normal B-tree index on `email`?',
        answer: 'The standard index stores original mixed-case strings, not their transformed `LOWER(email)` outputs.',
        explanation:
          'Either create an expression index `CREATE INDEX idx_users_lower_email ON users (LOWER(email))` or use `citext`.',
      },
      {
        id: 'sql-swo-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'Why does `OFFSET 100000 LIMIT 20` slow down dramatically on large feeds, and how does keyset pagination fix it?',
        answer: 'The DB still reads and discards 100,000 rows before returning 20; keyset pagination seeks straight to the cursor in O(log n) via an index.',
        explanation:
          'Keyset pagination also prevents duplicate or skipped items when new rows insert while the user scrolls.',
      },
    ],
  },
  {
    id: 'sql-aggregates',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 3,
    title: 'Aggregate Functions',
    summary:
      'Compute COUNT, SUM, AVG, MIN, MAX accurately—including NULL handling, COUNT(*) vs COUNT(col), and PostgreSQL FILTER.',
    introduction:
      'Aggregate functions collapse multiple rows into summary metrics. Misunderstanding how `NULL` values behave inside `COUNT` and `AVG` is one of the most common SQL analytical bugs.',
    subtopics: [
      {
        title: '1. NULL Behavior & Conditional Aggregation (`FILTER`)',
        explanation:
          '`COUNT(*)` counts every matching row including NULLs, whereas `COUNT(column)` ignores NULLs (`COUNT(DISTINCT column)` ignores duplicates and NULLs). Similarly, `AVG(score)` divides by the count of non-NULL scores—never treating NULL as 0 unless you explicitly write `AVG(COALESCE(score, 0))`!',
        codeTitle: 'PostgreSQL Conditional Aggregation with FILTER',
        codeLanguage: 'sql',
        code: `SELECT
  COUNT(*) AS total_sessions,
  COUNT(*) FILTER (WHERE overall_score >= 75) AS passing_sessions,
  ROUND(AVG(overall_score) FILTER (WHERE overall_score > 0), 1) AS avg_evaluated_score
FROM interviews
WHERE user_id = $1;`,
      },
    ],
    realWorldApplications: [
      'Computing analytics summaries, pass rates, and cohort dashboards in a single database scan.',
    ],
    keyTakeaways: [
      '`COUNT(*)` counts rows; `COUNT(col)` counts non-NULL values.',
      'PostgreSQL’s `COUNT(*) FILTER (WHERE ...)` is cleaner and faster than nested `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`.',
    ],
    commonMistakes: [
      'Assuming `AVG(bonus)` includes NULL rows as zero (it skips NULLs completely!).',
    ],
    interviewRelevance: [
      '`COUNT(*)` vs `COUNT(col)` vs `COUNT(1)` and conditional counting inside a single pass.',
    ],
    practiceQuestions: [
      {
        id: 'sql-agg-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'If a column has values `[10, 20, NULL]`, what do `COUNT(*)`, `COUNT(col)`, and `AVG(col)` return?',
        answer: 'COUNT(*) = 3, COUNT(col) = 2, and AVG(col) = 15.',
        explanation:
          'Aggregate column functions exclude NULLs before summing and dividing.',
      },
      {
        id: 'sql-agg-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'Compute total interviews and passing rate (%) in one query without subqueries.',
        answer: 'Use `FILTER (WHERE overall_score >= 75)` divided by `NULLIF(COUNT(*), 0)`.',
        explanation:
          '`NULLIF(..., 0)` prevents division-by-zero errors on empty sets.',
        solutionLanguage: 'sql',
        solutionCode: `SELECT
  COUNT(*) AS total,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE overall_score >= 75) / NULLIF(COUNT(*), 0),
    2
  ) AS pass_rate_pct
FROM interviews;`,
      },
      {
        id: 'sql-agg-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What does `SELECT MAX(score) FROM interviews WHERE 1 = 0` return?',
        answer: 'One row containing `NULL` (unless `GROUP BY` is also present, which returns zero rows).',
        explanation:
          'Un-grouped aggregates over an empty set always emit 1 summary row (`COUNT` returns 0; `MAX/MIN/SUM/AVG` return NULL).',
      },
    ],
  },
  {
    id: 'sql-groupby-having',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 4,
    title: 'GROUP BY and HAVING',
    summary:
      'Partition rows into groups cleanly, distinguish WHERE vs HAVING, and use ROLLUP / GROUPING SETS.',
    introduction:
      '`GROUP BY` aggregates rows sharing common attributes into category summaries, while `HAVING` filters groups after aggregation completes.',
    subtopics: [
      {
        title: '1. WHERE vs HAVING & Non-Aggregated Columns',
        explanation:
          '`WHERE` filters individual raw rows BEFORE grouping (cheaper because fewer rows enter aggregation and can use indexes!). `HAVING` filters whole groups AFTER `GROUP BY` runs (required when filtering on `COUNT(*) > 3` or `AVG(score) >= 80`). Every non-aggregated column in `SELECT` must be functionally dependent on `GROUP BY` columns.',
        codeTitle: 'Filtering Raw Rows in WHERE and Aggregates in HAVING',
        codeLanguage: 'sql',
        code: `SELECT
  category,
  COUNT(*) AS session_count,
  ROUND(AVG(overall_score), 1) AS avg_score
FROM interviews
WHERE overall_score > 0
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY avg_score DESC;`,
      },
    ],
    realWorldApplications: [
      'Per-category performance breakdowns, cohort retention reports, and duplicate detection (`HAVING COUNT(*) > 1`).',
    ],
    keyTakeaways: [
      'Filter row-level predicates in `WHERE`, and aggregate predicates (`COUNT`, `AVG`) in `HAVING`.',
    ],
    commonMistakes: [
      'Putting row filters (`category = "DSA"`) inside `HAVING` instead of `WHERE`, forcing unnecessary grouping of discarded rows.',
    ],
    interviewRelevance: [
      'Finding duplicate emails (`GROUP BY email HAVING COUNT(*) > 1`) and `WHERE` vs `HAVING` execution difference.',
    ],
    practiceQuestions: [
      {
        id: 'sql-gb-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When must you use `HAVING` instead of `WHERE`?',
        answer: 'Whenever the condition evaluates an aggregate function like `COUNT(*)`, `SUM()`, or `AVG()`.',
        explanation:
          '`WHERE` runs before `GROUP BY`, so aggregates do not exist yet during `WHERE`.',
      },
      {
        id: 'sql-gb-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'Find all user IDs that have earned 2 or more distinct track certificates.',
        answer: 'Group `certificates` by `user_id` and filter `HAVING COUNT(DISTINCT track_id) >= 2`.',
        explanation:
          'Using `COUNT(DISTINCT track_id)` stays accurate even without relying on table unique constraints.',
        solutionLanguage: 'sql',
        solutionCode: `SELECT user_id, COUNT(DISTINCT track_id) AS cert_count
FROM certificates
GROUP BY user_id
HAVING COUNT(DISTINCT track_id) >= 2;`,
      },
      {
        id: 'sql-gb-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'In PostgreSQL, why does `SELECT u.id, u.email, COUNT(i.id) FROM users u LEFT JOIN interviews i ON i.user_id = u.id GROUP BY u.id` succeed without listing `u.email` in `GROUP BY`?',
        answer: 'Because `u.id` is the PRIMARY KEY of `users`, making `u.email` functionally dependent on `u.id` per SQL standard.',
        explanation:
          'PostgreSQL recognizes primary-key functional dependency, whereas grouping by non-PK columns still requires listing all unaggregated columns.',
      },
    ],
  },
  {
    id: 'sql-joins',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 5,
    title: 'Joins',
    summary:
      'Combine normalized tables using INNER, LEFT, RIGHT, FULL OUTER, CROSS, and Self Joins—and master ON vs WHERE filter placement.',
    introduction:
      'Relational databases normalize data across tables to eliminate duplication, then recombine related rows at query time via `JOIN`s. Knowing join semantics and `ON` vs `WHERE` behavior prevents accidentally dropping unmatched rows.',
    subtopics: [
      {
        title: '1. Join Types & Cardinality Checks',
        explanation:
          '`INNER JOIN` returns only matching pairs. `LEFT JOIN` preserves every row from the left table, padding `NULL`s when no right match exists. `FULL OUTER JOIN` preserves unmatched rows from both sides. Always watch join fan-out: joining one parent to 5 children multiplies parent rows 5x unless aggregated first!',
        table: {
          headers: ['Join Type', 'Keeps Left Unmatched', 'Keeps Right Unmatched'],
          rows: [
            ['INNER JOIN', 'No', 'No'],
            ['LEFT JOIN', 'Yes (right = NULL)', 'No'],
            ['RIGHT JOIN', 'No', 'Yes (left = NULL)'],
            ['FULL OUTER JOIN', 'Yes', 'Yes'],
          ],
        },
      },
      {
        title: '2. The Classic LEFT JOIN + WHERE Trap',
        explanation:
          'Filtering columns of the right-side table inside `WHERE` (e.g. `WHERE i.category = "DSA"`) discards NULL-padded left rows, silently turning your `LEFT JOIN` into an `INNER JOIN`! Put right-table match conditions inside the `ON` clause to preserve unmatched left rows.',
        codeTitle: 'Correct Right-Table Filter Placement in LEFT JOIN',
        codeLanguage: 'sql',
        code: `SELECT p.id, p.full_name, COUNT(i.id) AS dsa_count
FROM profiles p
LEFT JOIN interviews i
  ON i.user_id = p.id
 AND i.category = 'DSA'
GROUP BY p.id, p.full_name;`,
      },
    ],
    realWorldApplications: [
      'Fetching user profiles alongside optional interview counts or finding users with zero submissions (`WHERE i.id IS NULL`).',
    ],
    keyTakeaways: [
      'Right-table predicates belong in `ON` for `LEFT JOIN` unless you intentionally want to filter for `IS NULL` anti-joins.',
    ],
    commonMistakes: [
      'Putting `WHERE right_table.status = "PAID"` after a `LEFT JOIN`, unintentionally dropping left rows.',
    ],
    interviewRelevance: [
      'INNER vs LEFT JOIN, `ON` vs `WHERE` trap, Self Joins (Employee/Manager), and finding orphans via `LEFT JOIN ... WHERE r.id IS NULL`.',
    ],
    practiceQuestions: [
      {
        id: 'sql-jn-b1',
        difficulty: 'Beginner',
        kind: 'SQL Query',
        question: 'Write a query using `LEFT JOIN` to find all `profiles` who have never started an interview.',
        answer: 'Left join `interviews` on `user_id` and filter `WHERE i.id IS NULL`.',
        explanation:
          'Rows with no match receive `NULL` for `i.id`, isolating users with zero interviews cleanly.',
        solutionLanguage: 'sql',
        solutionCode: `SELECT p.id, p.full_name, p.email
FROM profiles p
LEFT JOIN interviews i ON i.user_id = p.id
WHERE i.id IS NULL;`,
      },
      {
        id: 'sql-jn-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'How does moving `i.category = "DSA"` from `ON` to `WHERE` change a `LEFT JOIN` result?',
        answer: 'In `ON`, all left rows remain (with `NULL` right columns if non-DSA); in `WHERE`, rows without a DSA match are removed after joining.',
        explanation:
          '`ON` restricts which right rows pair up; `WHERE` removes non-matching joined rows afterward.',
      },
      {
        id: 'sql-jn-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'You join `users` to both `orders` and `support_tickets` at once and notice `SUM(orders.amount)` inflated by 3x. Why?',
        answer: 'Joining two independent 1-to-many child tables creates a Cartesian fan-out (`orders_count * tickets_count` rows per user).',
        explanation:
          'Pre-aggregate each child table in a CTE (or lateral subquery) before joining them to `users`.',
      },
    ],
  },
  {
    id: 'sql-subqueries',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 6,
    title: 'Subqueries',
    summary:
      'Compare scalar subqueries, CTEs (WITH), EXISTS vs IN, correlated subqueries, and PostgreSQL LATERAL joins.',
    introduction:
      'Subqueries and Common Table Expressions (`WITH`) decompose complex multi-step analytics into readable building blocks. Knowing when `EXISTS` outperforms `IN` and when correlated subqueries turn slow avoids N+1 database scans.',
    subtopics: [
      {
        title: '1. CTEs (`WITH`), Scalar vs Table Subqueries & Correlated Queries',
        explanation:
          'A CTE (`WITH summary AS (...)`) improves readability and lets you reference intermediate results cleanly without deeply nested parentheses. Uncorrelated subqueries execute once; **correlated** subqueries reference outer columns (`WHERE a.user_id = p.id`) and may run repeatedly per outer row unless the planner rewrites them as a hash/semi join.',
      },
      {
        title: '2. EXISTS vs IN & PostgreSQL LATERAL Joins',
        explanation:
          '`EXISTS` short-circuits on the first matching row and stays safe with NULLs (unlike `NOT IN`). In PostgreSQL, `CROSS JOIN LATERAL` or `LEFT JOIN LATERAL` lets a subquery on the right access columns from the left row—ideal for "Top 1 latest interview per user"!',
        codeTitle: 'Top Latest Interview Per User with LATERAL',
        codeLanguage: 'sql',
        code: `SELECT p.id, p.full_name, latest.category, latest.overall_score
FROM profiles p
LEFT JOIN LATERAL (
  SELECT i.category, i.overall_score
  FROM interviews i
  WHERE i.user_id = p.id
  ORDER BY i.created_at DESC
  LIMIT 1
) latest ON true;`,
      },
    ],
    realWorldApplications: [
      'Multi-step reporting pipelines with CTEs and top-N-per-group queries with `LATERAL` or window functions.',
    ],
    keyTakeaways: [
      'Prefer `NOT EXISTS` over `NOT IN` when nullable columns could appear.',
      'Recursive CTEs (`WITH RECURSIVE`) traverse tree/graph hierarchies in pure SQL.',
    ],
    commonMistakes: [
      'Writing scalar subqueries in `SELECT` that return >1 row (`more than one row returned by a subquery used as an expression`).',
    ],
    interviewRelevance: [
      'EXISTS vs IN, CTE vs subquery, and Top-N per group.',
    ],
    practiceQuestions: [
      {
        id: 'sql-sub-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What makes a subquery "correlated" vs non-correlated?',
        answer: 'A correlated subquery references columns from the outer query, making its evaluation depend on each outer row.',
        explanation:
          'Non-correlated subqueries are standalone and evaluate independently.',
      },
      {
        id: 'sql-sub-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'Use a CTE to return all interviews whose `overall_score` exceeds the user’s own personal average score.',
        answer: 'Compute average per `user_id` in a CTE, then join back to `interviews` comparing `i.overall_score > u.avg_score`.',
        explanation:
          'A CTE computes each user’s average once cleanly instead of repeating a correlated subquery per row.',
        solutionLanguage: 'sql',
        solutionCode: `WITH user_avgs AS (
  SELECT user_id, AVG(overall_score) AS avg_score
  FROM interviews
  GROUP BY user_id
)
SELECT i.id, i.user_id, i.category, i.overall_score
FROM interviews i
JOIN user_avgs u ON u.user_id = i.user_id
WHERE i.overall_score > u.avg_score;`,
      },
      {
        id: 'sql-sub-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'In PostgreSQL 12+, are CTEs always optimization fences (materialized unconditionally)?',
        answer: 'No. Since PostgreSQL 12, non-recursive CTEs referenced once can be inlined into the outer plan unless explicitly marked `AS MATERIALIZED`.',
        explanation:
          'This allows indexes and predicate pushdowns from the outer query into CTEs automatically.',
      },
    ],
  },
  {
    id: 'sql-constraints',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 7,
    title: 'Constraints',
    summary:
      'Enforce data integrity at the database layer using NOT NULL, UNIQUE, CHECK, DEFAULT, and foreign key ON DELETE actions.',
    introduction:
      'Application validation can have race conditions or get bypassed by scripts/admin tools; database constraints act as the unbreakable last line of defense for data integrity.',
    subtopics: [
      {
        title: '1. Domain Integrity: NOT NULL, CHECK & UNIQUE',
        explanation:
          'In PostgreSQL, `CHECK (score_percent >= 75 AND score_percent <= 100)` guarantees invalid certificates can never enter the table regardless of client code. Note that `UNIQUE` allows multiple `NULL` rows by default because two `NULL`s are treated as distinct (PostgreSQL 15 adds `NULLS NOT DISTINCT` when needed).',
        codeTitle: 'PrepForge Certificates Constraints (PostgreSQL)',
        codeLanguage: 'sql',
        code: `CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_code text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score_percent integer NOT NULL CHECK (score_percent >= 75 AND score_percent <= 100),
  UNIQUE (user_id, track_id)
);`,
      },
      {
        title: '2. Referential Actions (`CASCADE`, `SET NULL`, `RESTRICT`)',
        explanation:
          'Foreign keys keep parent/child tables consistent: `ON DELETE CASCADE` deletes child `interview_answers` when an interview is deleted; `ON DELETE SET NULL` keeps historical certificates even if an intermediate `assessment_results` row is removed; `RESTRICT` blocks deleting parents with active children.',
      },
    ],
    realWorldApplications: [
      'Enforcing unique `(user_id, resource_id)` bookmarks and valid score ranges directly in `supabase/schema.sql`.',
    ],
    keyTakeaways: [
      'Composite `UNIQUE (user_id, track_id)` lets you use idempotent `INSERT ... ON CONFLICT (user_id, track_id) DO UPDATE`.',
      'Always index foreign key columns in PostgreSQL—unlike PKs/UNIQUEs, FK creation does NOT automatically create an index on the child column!',
    ],
    commonMistakes: [
      'Relying only on React UI validation while leaving nullable or unchecked columns in Postgres.',
    ],
    interviewRelevance: [
      'Why database constraints still matter despite app validation, NULL behavior in UNIQUE, and cascading delete pitfalls.',
    ],
    practiceQuestions: [
      {
        id: 'sql-con-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'If a `bookmarks` table has `UNIQUE (user_id, resource_id)`, can User A and User B both bookmark the same `resource_id`?',
        answer: 'Yes. The composite constraint only prevents the same `(user_id, resource_id)` pair from repeating for the same user.',
        explanation:
          'Distinct users have distinct `user_id` values, so their pairs remain unique.',
      },
      {
        id: 'sql-con-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'Why should you add an explicit index on `interview_answers(interview_id)` in PostgreSQL even though `interview_id` has a FOREIGN KEY?',
        answer: 'PostgreSQL automatically indexes PRIMARY KEY and UNIQUE columns, NOT foreign key columns on the referencing table.',
        explanation:
          'Without that index, joining or cascading deletes on `interviews` would sequentially scan `interview_answers`.',
      },
      {
        id: 'sql-con-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What happens in PostgreSQL if you insert two rows with `(user_id, NULL)` into a table with `UNIQUE (user_id, track_id)`?',
        answer: 'By default both rows succeed because NULL != NULL; use `UNIQUE NULLS NOT DISTINCT` (Postgres 15+) or partial unique indexes if only one NULL is desired.',
        explanation:
          'Knowing partial unique indexes (`WHERE track_id IS NULL`) is a strong PostgreSQL-specific strength.',
      },
    ],
  },
  {
    id: 'sql-keys',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 8,
    title: 'Keys',
    summary:
      'Choose effectively between Primary, Candidate, Composite, Surrogate (UUID vs Serial/BIGINT), and Foreign keys.',
    introduction:
      'Keys uniquely identify rows and connect tables reliably across relationships. Choosing UUID vs auto-increment integer keys and single vs composite primary keys directly impacts index locality and API design.',
    subtopics: [
      {
        title: '1. Super, Candidate, Primary & Foreign Keys',
        explanation:
          'A **Super Key** uniquely identifies rows (even with extra attributes). A minimal super key is a **Candidate Key**. One candidate key becomes the **Primary Key** (`NOT NULL` + unique); remaining candidates stay `UNIQUE` alternate keys. **Composite Keys** combine multiple columns (`(contest_id, user_id)` in registrations).',
      },
      {
        title: '2. Surrogate Keys: `BIGINT IDENTITY` vs `UUIDv4` vs `UUIDv7`',
        explanation:
          'Sequential `BIGINT` keys are compact (8 bytes) and append sequentially at the right edge of B-trees. Random `UUIDv4` (16 bytes) avoids exposing sequential user counts and generates safely client-side/distributed, though random inserts fragment B-tree pages under massive write volume—modern `UUIDv7` solves this by embedding a leading timestamp.',
      },
    ],
    realWorldApplications: [
      'Using Supabase `auth.users(id)` UUID foreign keys across user-owned tables and RLS checks.',
    ],
    keyTakeaways: [
      'Prefer immutable surrogate keys (`id`) as Primary Keys rather than mutable business attributes like `email`.',
      'Composite `UNIQUE` constraints work cleanly on join tables (`contest_registrations`).',
    ],
    commonMistakes: [
      'Using mutable fields (user email or username) as Foreign Key targets across 10 child tables.',
    ],
    interviewRelevance: [
      'UUID vs Auto-Increment BIGINT trade-offs and Candidate vs Primary vs Foreign keys.',
    ],
    practiceQuestions: [
      {
        id: 'sql-key-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Can a table have multiple UNIQUE keys, and how many PRIMARY KEYs can it have?',
        answer: 'Multiple UNIQUE (alternate) keys, and at most one PRIMARY KEY (which may span multiple columns as a composite PK).',
        explanation:
          'A composite primary key counts as one primary key composed of multiple attributes.',
      },
      {
        id: 'sql-key-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Why is an immutable surrogate UUID/BIGINT preferred over `email` as a table’s Primary Key?',
        answer: 'Users change their email addresses; updating a PK referenced by many foreign keys requires cascading updates across tables and breaks external references.',
        explanation:
          'Keep `email` as a `UNIQUE` indexed column while referencing surrogate `id` everywhere.',
      },
      {
        id: 'sql-key-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'Why do high-write B-tree tables suffer lower insert throughput with random UUIDv4 primary keys compared to BIGSERIAL or UUIDv7?',
        answer: 'Random UUIDv4 inserts land across random leaf pages instead of the rightmost page, causing frequent B-tree page splits and cache misses.',
        explanation:
          'Time-ordered UUIDv7 keeps inserts mostly monotonic while retaining global uniqueness.',
      },
    ],
  },
  {
    id: 'sql-normalization',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 9,
    title: 'Normalization',
    summary:
      'Eliminate update anomalies with 1NF, 2NF, 3NF, and BCNF—and know when controlled denormalization makes sense.',
    introduction:
      'Normalization structures tables systematically so every piece of truth lives in one authoritative place, preventing insertion, update, and deletion anomalies.',
    subtopics: [
      {
        title: '1. 1NF, 2NF, 3NF & BCNF Explained Clearly',
        explanation:
          '**1NF**: Atomic column values, no repeating groups. **2NF**: 1NF + no partial dependency on part of a composite primary key. **3NF**: 2NF + no transitive dependencies (`non-key -> non-key`, e.g., storing `department_name` inside `employees` when `department_id` determines it). **BCNF**: Every determinant must be a candidate key.',
        table: {
          headers: ['Normal Form', 'Eliminates', 'Practical Example Fix'],
          rows: [
            ['1NF', 'Comma-separated lists / repeating columns', 'Move answers from text list into `interview_answers` rows'],
            ['2NF', 'Partial dependency on composite key', 'Move `course_title` out of `(student_id, course_id)` enrollment table'],
            ['3NF', 'Transitive `PK -> A -> B` dependency', 'Move `city_name` into `postal_codes` table instead of duplicating per user'],
          ],
        },
      },
      {
        title: '2. Intentional Denormalization',
        explanation:
          'Once a schema reaches 3NF cleanly, selective denormalization (such as caching `overall_score` and `question_count` on `interviews` alongside raw `interview_answers`) speeds up read-heavy dashboards while remaining synchronized inside transactions.',
      },
    ],
    realWorldApplications: [
      'Separating `interviews` and `interview_answers`, and selectively caching `overall_score` on `interviews`.',
    ],
    keyTakeaways: [
      'Normalize first (3NF) to guarantee consistency; denormalize only measured read bottlenecks.',
    ],
    commonMistakes: [
      'Storing comma-separated IDs `"12,45,98"` in a single text column instead of a proper join table (violates 1NF and destroys joins/FKs).',
    ],
    interviewRelevance: [
      'Explaining 1NF -> 2NF -> 3NF with concrete anomaly examples and denormalization trade-offs.',
    ],
    practiceQuestions: [
      {
        id: 'sql-norm-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is an "update anomaly" in an unnormalized table?',
        answer: 'When duplicated facts exist across multiple rows, updating one row while missing others leaves contradictory data.',
        explanation:
          'For example, renaming a company in only 2 out of 5 duplicated employee rows corrupts consistency.',
      },
      {
        id: 'sql-norm-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A table `Enrollments(student_id, course_id, course_fee)` has composite PK `(student_id, course_id)`. Which normal form does `course_fee` violate?',
        answer: 'Second Normal Form (2NF), because `course_fee` depends only on `course_id` (a subset of the composite PK).',
        explanation:
          'Move `course_fee` into a dedicated `Courses(course_id, course_fee)` table.',
      },
      {
        id: 'sql-norm-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'When is controlled denormalization justified in PostgreSQL?',
        answer: 'When read-heavy aggregates (like `overall_score`, `follower_count`, or `student_name` snapshot on an issued certificate) cause costly joins or must preserve point-in-time historical snapshots.',
        explanation:
          'Notice `certificates.student_name` intentionally snapshots the graduate name at issuance even if the profile changes later—or updates cleanly when needed.',
      },
    ],
  },
  {
    id: 'sql-indexes',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 10,
    title: 'Indexes',
    summary:
      'Master B+ Tree internals, composite leftmost-prefix rules, covering/partial indexes, GIN indexes, and EXPLAIN ANALYZE.',
    introduction:
      'Without indexes, queries perform Sequential Scans (`O(n)` disk/memory reads). Well-chosen indexes drop query latency from seconds to sub-milliseconds—yet excess unused indexes slow down every `INSERT`, `UPDATE`, and `DELETE`.',
    subtopics: [
      {
        title: '1. B+ Tree Leftmost Prefix & Equality-Before-Range Rule',
        explanation:
          'PostgreSQL’s default index is a B+ Tree storing sorted keys with linked leaf pages for fast `=`, `<`, `>`, `BETWEEN`, and `ORDER BY`. A composite index `(user_id, created_at DESC)` accelerates `WHERE user_id = $1` and `WHERE user_id = $1 ORDER BY created_at DESC`—but NOT `WHERE created_at > ...` alone! Place equality columns (`status = ...`) before range columns (`created_at > ...`).',
        codeTitle: 'Covering & Partial Indexes + EXPLAIN ANALYZE',
        codeLanguage: 'sql',
        code: `-- Partial covering index for frequent active-user query
CREATE INDEX idx_interviews_user_created
  ON public.interviews (user_id, created_at DESC)
  INCLUDE (overall_score);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, overall_score, created_at
FROM public.interviews
WHERE user_id = $1
ORDER BY created_at DESC
LIMIT 10;`,
      },
      {
        title: '2. Partial, Covering (`INCLUDE`) & GIN Indexes',
        explanation:
          '`INCLUDE` appends non-key payload columns to leaf nodes so PostgreSQL can perform an **Index Only Scan** without visiting the main table heap. **Partial indexes** (`WHERE status = "upcoming"`) shrink index size dramatically by indexing only active subsets. **GIN** indexes accelerate `JSONB`, arrays (`text[]`), and full-text search.',
      },
    ],
    realWorldApplications: [
      'Indexing `(user_id, created_at DESC)` across Supabase user-owned tables so RLS queries scale cleanly.',
    ],
    keyTakeaways: [
      'Indexes speed up `SELECT` reads and `UPDATE/DELETE` lookups, while adding write amplification to `INSERT/UPDATE`.',
      'Always verify index usage under realistic data volume with `EXPLAIN (ANALYZE, BUFFERS)`.',
    ],
    commonMistakes: [
      'Putting range columns before equality columns in a composite index (`(created_at, status)` instead of `(status, created_at)`).',
    ],
    interviewRelevance: [
      'B+ Tree structure, leftmost prefix rule, Index-Only Scan, and diagnosing Sequential Scans.',
    ],
    practiceQuestions: [
      {
        id: 'sql-idx-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does adding 10 indexes to a write-heavy logging table hurt insert throughput?',
        answer: 'Every `INSERT` (and indexed-column `UPDATE`) must update all 10 index B-trees and write extra WAL logs.',
        explanation:
          'Index selectively based on real read query patterns.',
      },
      {
        id: 'sql-idx-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'For `SELECT id FROM orders WHERE customer_id = $1 AND status = $2 AND total > 100`, what is the best composite B-tree column order?',
        answer: '`(customer_id, status, total)` — equality columns first, range column (`total > 100`) last.',
        explanation:
          'Equality predicates narrow straight to one contiguous leaf slice where `total` remains sorted for the range scan.',
        solutionLanguage: 'sql',
        solutionCode: `CREATE INDEX idx_orders_cust_status_total
ON orders (customer_id, status, total);`,
      },
      {
        id: 'sql-idx-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why might PostgreSQL ignore an index on `is_active` (boolean) and choose a Sequential Scan even though the index exists?',
        answer: 'When selectivity is low (e.g. >15–20% of rows match), random heap page fetches cost more I/O than scanning the table sequentially.',
        explanation:
          'The cost-based planner checks table statistics (`pg_stats`); a partial index `WHERE is_active = false` helps if only 1% of rows are inactive.',
      },
    ],
  },
  {
    id: 'sql-transactions',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 11,
    title: 'Transactions',
    summary:
      'Understand ACID properties, isolation levels (Read Committed vs Repeatable Read vs Serializable), MVCC, and locking.',
    introduction:
      'Transactions group multiple SQL statements into one atomic unit of work (`BEGIN ... COMMIT` or `ROLLBACK`). Understanding ACID and PostgreSQL’s MVCC concurrency model ensures financial transfers and concurrent bookings never corrupt data.',
    subtopics: [
      {
        title: '1. ACID Properties & MVCC (Readers Do Not Block Writers)',
        explanation:
          '**Atomicity**: all-or-nothing (`WAL` undo/redo). **Consistency**: constraints and invariants hold before and after. **Isolation**: concurrent transactions do not corrupt each other. **Durability**: committed transactions survive crashes via Write-Ahead Logging (WAL). PostgreSQL uses Multi-Version Concurrency Control (MVCC): readers see a consistent snapshot without blocking concurrent writers!',
      },
      {
        title: '2. Isolation Levels & Read Phenomena',
        explanation:
          'PostgreSQL defaults to `READ COMMITTED` (each statement sees committed data as of statement start). `REPEATABLE READ` freezes one snapshot for the entire transaction (preventing non-repeatable reads AND phantom reads in Postgres MVCC!). `SERIALIZABLE` uses SSI (Serializable Snapshot Isolation) to prevent even write-skew anomalies.',
        table: {
          headers: ['Isolation Level (Postgres)', 'Dirty Read', 'Non-Repeatable Read', 'Write Skew'],
          rows: [
            ['READ COMMITTED (default)', 'Prevented', 'Possible', 'Possible'],
            ['REPEATABLE READ', 'Prevented', 'Prevented', 'Possible'],
            ['SERIALIZABLE', 'Prevented', 'Prevented', 'Prevented (may retry)'],
          ],
        },
        codeTitle: 'Safe Balance Update Using Row Lock (FOR UPDATE)',
        codeLanguage: 'sql',
        code: `BEGIN;
SELECT balance_cents FROM wallets WHERE user_id = $1 FOR UPDATE;
UPDATE wallets SET balance_cents = balance_cents - 500
WHERE user_id = $1 AND balance_cents >= 500;
COMMIT;`,
      },
    ],
    realWorldApplications: [
      'Preventing double-spending on wallets, seat reservations, and atomic multi-table inserts.',
    ],
    keyTakeaways: [
      'Always handle serialization failures (`SQLSTATE 40001`) with client retry loops under `REPEATABLE READ` / `SERIALIZABLE`.',
      'Never hold an open transaction waiting for slow external HTTP/AI API calls!',
    ],
    commonMistakes: [
      'Doing `SELECT balance` then `UPDATE balance` in two separate queries without `FOR UPDATE` or atomic `WHERE balance >= amount`, causing lost updates.',
    ],
    interviewRelevance: [
      'ACID definitions, Dirty/Non-Repeatable/Phantom reads, MVCC, and pessimistic (`FOR UPDATE`) vs optimistic (`version` column) locking.',
    ],
    practiceQuestions: [
      {
        id: 'sql-tx-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Which ACID property guarantees that once a transaction commits, its data survives a sudden server power loss?',
        answer: 'Durability (implemented via Write-Ahead Logging flushed to disk before commit acknowledges).',
        explanation:
          'On restart, Postgres replays committed WAL records to restore state.',
      },
      {
        id: 'sql-tx-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'Two concurrent requests read `stock = 1` and both run `UPDATE items SET stock = 0 WHERE id = 42`. How do you prevent overselling?',
        answer: 'Use an atomic conditional update `SET stock = stock - 1 WHERE id = 42 AND stock >= 1` checking affected row count (or `SELECT ... FOR UPDATE`).',
        explanation:
          'PostgreSQL locks the row during the `UPDATE`; the second transaction sees updated `stock = 0` and updates 0 rows.',
      },
      {
        id: 'sql-tx-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does PostgreSQL’s MVCC prevent readers from blocking writers, and what maintenance task cleans up dead row versions?',
        answer: 'Updates write a new tuple version tagged with transaction IDs (`xmin`/`xmax`) so concurrent readers continue reading older snapshots; `VACUUM` reclaims dead tuples.',
        explanation:
          'Without autovacuum, dead tuples bloat tables and risk transaction ID wraparound.',
      },
    ],
  },
  {
    id: 'sql-window-functions',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 12,
    title: 'Window Functions',
    summary:
      'Rank rows, compute running totals, compare prior rows (LAG/LEAD), and extract Top-N per group using OVER (PARTITION BY ... ORDER BY ...).',
    introduction:
      'Unlike `GROUP BY`, which collapses rows into one output row per group, Window Functions compute aggregates and rankings across related rows (`OVER (...)`) while preserving every individual detail row.',
    subtopics: [
      {
        title: '1. ROW_NUMBER vs RANK vs DENSE_RANK',
        explanation:
          'For tied scores `[95, 95, 88]`: `ROW_NUMBER()` assigns `1, 2, 3` (arbitrary tie order unless extra sort column added); `RANK()` assigns `1, 1, 3` (leaves gap); `DENSE_RANK()` assigns `1, 1, 2` (no gaps). Use `PARTITION BY category` to reset rankings independently per category.',
        codeTitle: 'Top 2 Interviews Per Category & Score Delta via LAG',
        codeLanguage: 'sql',
        code: `WITH ranked AS (
  SELECT
    id,
    category,
    overall_score,
    overall_score - LAG(overall_score) OVER (
      PARTITION BY user_id, category ORDER BY created_at
    ) AS score_delta,
    DENSE_RANK() OVER (
      PARTITION BY category ORDER BY overall_score DESC
    ) AS track_rank
  FROM interviews
)
SELECT * FROM ranked WHERE track_rank <= 2;`,
      },
      {
        title: '2. Running Totals & Frame Clauses',
        explanation:
          '`SUM(amount) OVER (ORDER BY day)` calculates cumulative running totals cleanly. Customize sliding windows via `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` for 7-day moving averages.',
      },
    ],
    realWorldApplications: [
      'Leaderboards, Top-N-per-category queries, session-to-session score deltas, and 7-day moving averages.',
    ],
    keyTakeaways: [
      'Window functions execute during `SELECT`—wrap them in a CTE if you want to filter by `WHERE track_rank <= 3` (or use `QUALIFY` in dialects that support it; Postgres uses a CTE).',
    ],
    commonMistakes: [
      'Trying to filter `WHERE ROW_NUMBER() OVER (...) = 1` directly without wrapping in a CTE/subquery.',
    ],
    interviewRelevance: [
      '2nd/Nth highest salary per department (`DENSE_RANK`), running totals, and `LAG`/`LEAD` session diffs.',
    ],
    practiceQuestions: [
      {
        id: 'sql-win-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the key difference between `GROUP BY` and `OVER (PARTITION BY ...)`?',
        answer: '`GROUP BY` collapses rows into one row per group; `OVER (PARTITION BY ...)` preserves every detail row while attaching the group calculation.',
        explanation:
          'This lets you display each individual interview next to the user’s category average on the same row.',
      },
      {
        id: 'sql-win-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'Return each category’s 2nd highest `overall_score` cleanly handling ties.',
        answer: 'Rank scores per category using `DENSE_RANK() OVER (PARTITION BY category ORDER BY overall_score DESC)` in a CTE and select `rk = 2`.',
        explanation:
          '`DENSE_RANK` ensures two tied #1 scores do not skip rank #2.',
        solutionLanguage: 'sql',
        solutionCode: `WITH ranked AS (
  SELECT
    category,
    overall_score,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY overall_score DESC) AS rk
  FROM interviews
)
SELECT DISTINCT category, overall_score
FROM ranked
WHERE rk = 2;`,
      },
      {
        id: 'sql-win-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What subtle difference exists between `ROWS BETWEEN` and `RANGE BETWEEN` inside an `OVER (ORDER BY x)` window frame?',
        answer: '`ROWS` counts physical rows relative to the current row; `RANGE` (the default when `ORDER BY` is present) includes all peer rows sharing the same `ORDER BY` value.',
        explanation:
          'In running totals with duplicate dates, `SUM(amt) OVER (ORDER BY day)` uses `RANGE` by default, jumping all tied days together unless `ROWS` is specified.',
      },
    ],
  },
  {
    id: 'sql-postgres-features',
    pathId: 'sql-postgres',
    category: 'SQL & PostgreSQL',
    accent: 'blue',
    order: 13,
    title: 'PostgreSQL-Specific Features',
    summary:
      'Leverage PostgreSQL superpowers: JSONB + GIN indexes, native Arrays, UPSERT (ON CONFLICT ... RETURNING), Generated Columns, and Row-Level Security (RLS).',
    introduction:
      'PostgreSQL powers modern backends like Supabase because it extends standard SQL with binary JSON (`JSONB`), native arrays, atomic upserts, full-text search, and built-in Row-Level Security policies enforced directly by the database engine.',
    subtopics: [
      {
        title: '1. JSONB, Native Arrays & Atomic UPSERT (`ON CONFLICT`)',
        explanation:
          '`JSONB` stores parsed binary JSON supporting containment queries (`@>`) indexed with `GIN`, combining relational ACID safety with schema flexibility (used in `contests.sample_problems`). `INSERT ... ON CONFLICT (col) DO UPDATE SET ... RETURNING *` makes idempotent saves atomic without race conditions.',
        codeTitle: 'PostgreSQL Upsert, Array Contains & RLS Policy',
        codeLanguage: 'sql',
        code: `-- Atomic Upsert returning saved row
INSERT INTO public.profiles (id, full_name, email)
VALUES ($1, $2, $3)
ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name
RETURNING id, full_name, updated_at;

-- Row-Level Security (enforced on every query for auth users)
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "interviews_select_own"
  ON public.interviews FOR SELECT
  USING (auth.uid() = user_id);`,
      },
      {
        title: '2. Row-Level Security (RLS) & Transactional DDL',
        explanation:
          'PostgreSQL RLS evaluates `USING` / `WITH CHECK` predicates automatically on every row read or written—ensuring even browser clients talking directly to Supabase PostgREST can never view or modify another user’s rows.',
      },
    ],
    realWorldApplications: [
      'Supabase Auth + RLS multi-tenant isolation in PrepForge AI (`profiles`, `interviews`, `certificates`).',
      'Storing semi-structured `sample_problems` in `JSONB` while keeping relational foreign keys intact.',
    ],
    keyTakeaways: [
      'Always prefer `JSONB` over `JSON` in PostgreSQL (`JSONB` parses once on write and supports GIN indexing).',
      'RLS policies check `USING` for reads/existing rows and `WITH CHECK` for inserts/new rows.',
    ],
    commonMistakes: [
      'Enabling RLS on a table without creating any `CREATE POLICY` (blocks ALL reads/writes for non-owners!).',
    ],
    interviewRelevance: [
      'PostgreSQL JSONB vs JSON, `ON CONFLICT` upserts, RLS multi-tenancy, and MVCC/VACUUM.',
    ],
    practiceQuestions: [
      {
        id: 'sql-pg-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does PostgreSQL recommend `JSONB` over `JSON` in nearly all tables?',
        answer: '`JSONB` stores decomposed binary JSON, supports GIN indexing and containment operators (`@>`), and skips re-parsing on reads.',
        explanation:
          'Plain `JSON` keeps raw text verbatim (preserving whitespace/duplicate keys), which slows queries.',
      },
      {
        id: 'sql-pg-i1',
        difficulty: 'Intermediate',
        kind: 'SQL Query',
        question: 'Write an atomic PostgreSQL upsert into `bookmarks (user_id, resource_id, title)` avoiding duplicate-key crashes.',
        answer: 'Use `INSERT ... ON CONFLICT (user_id, resource_id) DO UPDATE SET title = EXCLUDED.title`.',
        explanation:
          '`EXCLUDED` references the proposed incoming row values cleanly.',
        solutionLanguage: 'sql',
        solutionCode: `INSERT INTO public.bookmarks (user_id, resource_id, resource_type, title, category)
VALUES ($1, $2, 'guide', $3, $4)
ON CONFLICT (user_id, resource_id)
DO UPDATE SET title = EXCLUDED.title, category = EXCLUDED.category
RETURNING id;`,
      },
      {
        id: 'sql-pg-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'In PostgreSQL RLS, why must a `certificates` INSERT policy use `WITH CHECK (auth.uid() = user_id AND score_percent >= 75)` instead of `USING`?',
        answer: '`INSERT` creates a brand-new row where no existing row exists yet; PostgreSQL evaluates `WITH CHECK` on newly inserted/updated rows and `USING` on existing rows.',
        explanation:
          'Separating `USING` and `WITH CHECK` prevents users from inserting rows claiming another user’s `user_id` or ineligible scores.',
      },
    ],
  },
]
