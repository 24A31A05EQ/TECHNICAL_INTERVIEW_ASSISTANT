import type { LearningChapter } from './types'

export const DSA_CHAPTERS: LearningChapter[] = [
  {
    id: 'dsa-complexity-analysis',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 1,
    title: 'Complexity Analysis',
    summary:
      'Analyze Big-O time and space complexity accurately, recognize input constraint limits, and distinguish amortized vs worst-case bounds.',
    introduction:
      'Complexity analysis lets engineers predict how algorithms scale as input size n grows from 10 items to 10 million—independent of CPU speed or programming language. Interviewers expect accurate time and auxiliary space analysis on every coding solution.',
    subtopics: [
      {
        title: '1. Big-O Classes & Input Size Heuristics',
        explanation:
          'Drop constant factors and lower-order terms (`3n^2 + 10n` -> `O(n^2)`). Always verify separate dimensions carefully: iterating two different arrays of lengths M and N takes `O(M + N)`, not `O(n)`. In coding interviews, `n <= 10^5` typically requires `O(n log n)` or `O(n)` (`10^8` operations/sec rule of thumb).',
        table: {
          headers: ['Big-O', 'Example Algorithm', 'Safe Max n (~1s)'],
          rows: [
            ['O(1)', 'Hash table lookup, array index', 'Any'],
            ['O(log n)', 'Binary search, heap push/pop', '10^18+'],
            ['O(n)', 'Two pointers, prefix sum, BFS/DFS', '10^7'],
            ['O(n log n)', 'Merge sort, heap sort', '10^5 – 10^6'],
            ['O(n^2)', 'Nested pairs, simple DP', '2,000 – 5,000'],
            ['O(2^n)', 'Subset backtracking without memo', '20 – 24'],
          ],
        },
      },
      {
        title: '2. Auxiliary Space, Recursion Stack & Amortized O(1)',
        explanation:
          'Space complexity includes both explicit data structures (maps, DP arrays) and implicit call-stack frames (`O(h)` for tree recursion). Amortized analysis averages occasional expensive operations across cheap ones: dynamic array (`ArrayList`) doubling copies `n` elements rarely, yielding `O(1)` amortized push.',
      },
    ],
    realWorldApplications: [
      'Avoiding O(n^2) nested loops in backend batch jobs that time out when production tables grow 100x.',
    ],
    keyTakeaways: [
      'Always state both Time and Auxiliary Space complexity (mentioning recursion stack!).',
      'Watch hidden linear costs inside loops (e.g., string concatenation or `array.shift()` inside a loop makes `O(n)` become `O(n^2)`).',
    ],
    commonMistakes: [
      'Ignoring recursion stack memory when claiming "O(1) space" on recursive DFS.',
      'Confusing `O(n * m)` with `O(n^2)` when two independent inputs exist.',
    ],
    interviewRelevance: [
      'Asked on literally every algorithmic round—plus justifying why your solution meets constraints.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-ca-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the time complexity of calling `list.contains(x)` inside a `for` loop over `n` items on an `ArrayList`?',
        answer: 'O(n^2), because `ArrayList.contains()` scans linearly in O(n) on every iteration.',
        explanation:
          'Switching to a `HashSet` reduces each membership check to O(1) average, bringing total time down to O(n).',
      },
      {
        id: 'dsa-ca-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'If a recursive function halves `n` each step (`T(n) = T(n/2) + O(n)`), what is its time complexity?',
        answer: 'O(n), because n + n/2 + n/4 + ... sums to 2n.',
        explanation:
          'Unlike merge sort (`2T(n/2) + O(n)` = O(n log n)), here only one subproblem of half size recurses (like Quickselect average case).',
      },
      {
        id: 'dsa-ca-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does building a heap from an unsorted array via bottom-up heapify run in O(n) instead of O(n log n)?',
        answer: 'Most nodes lie near the bottom leaves and sift down at most 0, 1, or 2 levels; the geometric sum `sum(k / 2^k)` converges to a constant.',
        explanation:
          'Top-down insertion of n items costs O(n log n), while Floyd’s bottom-up heapify runs in linear O(n) time.',
      },
    ],
  },
  {
    id: 'dsa-arrays-strings',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 2,
    title: 'Arrays and Strings',
    summary:
      'Solve linear sequence problems in O(n) using Two Pointers, Sliding Window, Prefix Sums, and Kadane’s algorithm.',
    introduction:
      'Arrays and Strings form the majority of warm-up and medium coding interviews. Recognizing when a brute-force O(n^2) scan collapses into O(n) via Two Pointers, Sliding Window, or Prefix Sums unlocks dozens of standard problems.',
    subtopics: [
      {
        title: '1. Two Pointers & Sliding Window',
        explanation:
          'Two Pointers work cleanly on sorted arrays (pair sum, deduplication) or opposite ends (container with most water, palindrome checks). Sliding Window maintains a contiguous subarray/substring `[left..right]` by expanding `right` and shrinking `left` whenever a constraint breaks (or tracking last-seen indices).',
        codeTitle: 'Longest Substring Without Repeating Characters (O(n))',
        codeLanguage: 'ts',
        code: `function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    const prev = lastSeen.get(ch);
    if (prev !== undefined && prev >= left) {
      left = prev + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      },
      {
        title: '2. Prefix Sums & Hash Map Subarrays',
        explanation:
          'Prefix sum arrays compute any subarray range sum `[l..r]` in `O(1)`. Pairing running `prefixSum` with a `HashMap<sum, count>` solves "Subarray Sum Equals K" in `O(n)` even when negative numbers exist (where Sliding Window fails!).',
      },
    ],
    realWorldApplications: [
      'Rate-limiting sliding logs, streaming telemetry moving averages, and text search matching.',
    ],
    keyTakeaways: [
      'Sliding Window requires monotonicity (adding expands sum/violations)—it fails on negative numbers for target sum problems; use Prefix Sum + HashMap instead.',
    ],
    commonMistakes: [
      'Using Sliding Window on arrays containing negative numbers for "Subarray Sum Equals K".',
      'Forgetting `prev >= left` when jumping `left` backward to an expired index.',
    ],
    interviewRelevance: [
      'Top pattern frequency in technical screens: Two Sum, 3Sum, Longest Unique Substring, Subarray Sum K.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-as-b1',
        difficulty: 'Beginner',
        kind: 'Coding',
        question: 'Given a sorted array and a target sum, find two 0-based indices whose values sum to target in O(n) time and O(1) space.',
        answer: 'Place left=0 and right=n-1 pointers and move inward based on comparing `nums[left] + nums[right]` to target.',
        explanation:
          'Because the array is sorted, increasing `left` strictly increases the sum and decreasing `right` strictly decreases it.',
        solutionLanguage: 'ts',
        solutionCode: `function twoSumSorted(nums: number[], target: number): [number, number] | null {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const sum = nums[l] + nums[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;
    else r--;
  }
  return null;
}`,
      },
      {
        id: 'dsa-as-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Count total contiguous subarrays whose elements sum to `k` (array may contain negative numbers).',
        answer: 'Track running prefix sum counts in a Map initialized with `{ 0: 1 }` and add `counts.get(sum - k)` at each step.',
        explanation:
          'If `prefix[j] - prefix[i] === k`, then subarray `(i, j]` sums to `k`. Works in O(n) time even with negatives.',
        solutionLanguage: 'ts',
        solutionCode: `function subarraySum(nums: number[], k: number): number {
  const counts = new Map<number, number>([[0, 1]]);
  let sum = 0, ans = 0;
  for (const x of nums) {
    sum += x;
    ans += counts.get(sum - k) ?? 0;
    counts.set(sum, (counts.get(sum) ?? 0) + 1);
  }
  return ans;
}`,
      },
      {
        id: 'dsa-as-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does Kadane’s algorithm solve Maximum Subarray Sum in O(n) time and O(1) space?',
        answer: 'At each element `x`, any negative running prefix reduces future sums, so resetting `cur = Math.max(x, cur + x)` is always optimal.',
        explanation:
          'Kadane’s is a 1D DP compressed to two scalar variables (`curMax` and `globalMax`).',
      },
    ],
  },
  {
    id: 'dsa-linked-lists',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 3,
    title: 'Linked Lists',
    summary:
      'Manipulate pointers cleanly with dummy sentinel nodes, Floyd’s cycle detection (fast/slow pointers), reversal, and LRU Cache.',
    introduction:
      'Linked lists test pointer discipline without off-by-one or null-dereference crashes. Mastering dummy head nodes, in-place reversal, and fast/slow pointers turns tricky pointer problems into clean 10-line solutions.',
    subtopics: [
      {
        title: '1. Dummy Head Nodes & In-Place Reversal',
        explanation:
          'Using a `dummy` node before `head` eliminates special-casing empty lists or deleting the first node. In-place reversal walks three pointers (`prev = null`, `curr = head`, `next`) so each node points backward in `O(n)` time and `O(1)` space.',
        codeTitle: 'Iterative Linked List Reversal (O(1) Space)',
        codeLanguage: 'ts',
        code: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
      },
      {
        title: '2. Fast & Slow Pointers (Tortoise & Hare)',
        explanation:
          'Advancing `slow` by 1 and `fast` by 2 finds the middle node in one pass, detects cycles in `O(1)` space, and locates the exact cycle entry when resetting one pointer to `head` after collision and stepping both by 1.',
      },
    ],
    realWorldApplications: [
      'Doubly linked lists combined with HashMaps power O(1) LRU caches; OS process ready queues and undo histories.',
    ],
    keyTakeaways: [
      'Always save `next = curr.next` BEFORE overwriting `curr.next = prev`.',
      'Dummy nodes unify head insertion/deletion edge cases cleanly.',
    ],
    commonMistakes: [
      'Losing the rest of the list by forgetting to store `curr.next` first.',
      'Dereferencing `fast.next.next` without checking `fast !== null && fast.next !== null`.',
    ],
    interviewRelevance: [
      'Reverse Linked List, Detect Cycle II, Merge K Sorted Lists, and Design LRU Cache.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-ll-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does finding the middle node of a singly linked list with fast/slow pointers take O(n) time and O(1) space?',
        answer: 'When `fast` (2 steps) reaches the end, `slow` (1 step) sits at the midpoint in a single pass with only two pointer variables.',
        explanation:
          'This avoids counting length first or storing nodes in an extra array.',
      },
      {
        id: 'dsa-ll-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Remove the n-th node from the end of a singly linked list in one pass.',
        answer: 'Use a dummy node, advance `fast` by `n` steps ahead of `slow`, then move both together until `fast.next === null`.',
        explanation:
          'The dummy node ensures removing the head node (when `n === length`) works with the exact same `slow.next = slow.next.next` logic.',
        solutionLanguage: 'ts',
        solutionCode: `function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = { val: 0, next: head };
  let slow: ListNode = dummy;
  let fast: ListNode | null = dummy;
  for (let i = 0; i < n && fast; i++) fast = fast.next;
  while (fast && fast.next) {
    slow = slow.next!;
    fast = fast.next;
  }
  if (slow.next) slow.next = slow.next.next;
  return dummy.next;
}`,
      },
      {
        id: 'dsa-ll-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why do `slow` (reset to head) and `fast` (at meeting point) always meet at the cycle start when both step by 1?',
        answer: 'By modular arithmetic: if distance before cycle is `a`, cycle length is `c`, and meeting offset is `b`, then `2(a + b) = a + b + k*c`, so `a = k*c - b`.',
        explanation:
          'Stepping `a` nodes from `head` reaches the cycle start at the exact same moment stepping `k*c - b` nodes from offset `b` completes the cycle back to the entry.',
      },
    ],
  },
  {
    id: 'dsa-stacks-queues',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 4,
    title: 'Stacks and Queues',
    summary:
      'Apply LIFO stacks and FIFO queues, monotonic stacks (Next Greater Element), and circular/deque sliding maximums.',
    introduction:
      'Stacks (LIFO) model nested scopes, expression parsing, and undo trails, while Queues (FIFO) model BFS levels, task scheduling, and streaming buffers. Monotonic stacks and deques unlock linear-time solutions to range-extremum problems.',
    subtopics: [
      {
        title: '1. Balanced Brackets, RPN & Queue via Two Stacks',
        explanation:
          'Use a stack whenever the most recent unmatched item must close next (parentheses, HTML tags, iterative DFS). Implement a FIFO queue with two stacks (`inStack`, `outStack`) in `O(1)` amortized time per operation by transferring `inStack` to `outStack` only when `outStack` is empty.',
      },
      {
        title: '2. Monotonic Stack Pattern',
        explanation:
          'A monotonic decreasing stack stores indices whose values decrease from bottom to top. Whenever a larger value arrives, pop smaller indices and immediately resolve their "Next Greater Element" in `O(n)` total time because every index enters and leaves the stack at most once.',
        codeTitle: 'Daily Temperatures / Next Greater Element (O(n))',
        codeLanguage: 'ts',
        code: `function dailyTemperatures(temps: number[]): number[] {
  const ans = Array(temps.length).fill(0);
  const stack: number[] = []; // indices of unresolved cooler days
  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      const prevIdx = stack.pop()!;
      ans[prevIdx] = i - prevIdx;
    }
    stack.push(i);
  }
  return ans;
}`,
      },
    ],
    realWorldApplications: [
      'Browser history stacks, compiler syntax parsers, and message broker FIFO queues.',
    ],
    keyTakeaways: [
      'Store indices (not raw values) inside monotonic stacks/deques so you can compute distances and expire out-of-window elements.',
    ],
    commonMistakes: [
      'Using JavaScript `array.shift()` in a BFS queue loop (O(n) per shift -> O(n^2) total); use a head index pointer or circular buffer.',
    ],
    interviewRelevance: [
      'Valid Parentheses, Min Stack, Next Greater Element, Largest Rectangle in Histogram, and Sliding Window Maximum.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-sq-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'How can `MinStack` support `push`, `pop`, `top`, and `getMin` all in O(1) time?',
        answer: 'Maintain an auxiliary stack storing the running minimum alongside each pushed element (or store `(val, currentMin)` pairs).',
        explanation:
          'When popping from the main stack, popping the minimum state restores the previous minimum in O(1).',
      },
      {
        id: 'dsa-sq-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Implement a Queue using two Stacks (`enqueue` and `dequeue`) with O(1) amortized complexity.',
        answer: 'Push onto `inStack`; on `dequeue`, if `outStack` is empty, pop all from `inStack` into `outStack`, then pop `outStack`.',
        explanation:
          'Each element moves from `inStack` to `outStack` at most once across its lifetime, yielding amortized O(1).',
        solutionLanguage: 'ts',
        solutionCode: `class StackQueue<T> {
  private inStack: T[] = [];
  private outStack: T[] = [];
  enqueue(x: T) { this.inStack.push(x); }
  dequeue(): T | undefined {
    if (this.outStack.length === 0) {
      while (this.inStack.length) this.outStack.push(this.inStack.pop()!);
    }
    return this.outStack.pop();
  }
}`,
      },
      {
        id: 'dsa-sq-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does a monotonic deque solve Sliding Window Maximum in O(n) rather than O(n log k)?',
        answer: 'Maintain a decreasing deque of indices: pop front when out of `[i - k + 1, i]`, and pop back while `nums[back] <= nums[i]` so the front is always the window max.',
        explanation:
          'Elements smaller than an incoming newer element can never become the window maximum again and are discarded immediately.',
      },
    ],
  },
  {
    id: 'dsa-hashing',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 5,
    title: 'Hashing',
    summary:
      'Use hash functions, collision resolution (chaining vs open addressing), load factor, and frequency/index maps for O(1) lookups.',
    introduction:
      'Hashing turns expensive O(n) searches into O(1) average-time lookups, unlocking linear-time solutions for frequency counting, grouping, deduplication, and caching.',
    subtopics: [
      {
        title: '1. Hash Functions & Collision Resolution',
        explanation:
          'A hash function maps keys deterministically into integer bucket indices `[0..capacity-1]`. Collisions occur when distinct keys land in the same bucket. **Separate Chaining** stores a linked list/tree at each bucket; **Open Addressing** (linear/quadratic probing) searches nearby array slots and requires tombstone markers on deletion.',
      },
      {
        title: '2. Load Factor, Resizing & Interview Frequency Maps',
        explanation:
          'Load factor `alpha = size / capacity`. When `alpha` crosses ~0.75, the table doubles capacity and rehashes all entries in O(n) (amortized O(1) per insert). In interviews, use `Map` / `Set` for Two Sum, Anagrams, Longest Consecutive Sequence, and Top-K frequencies.',
        codeTitle: 'Longest Consecutive Sequence in O(n) Using Set',
        codeLanguage: 'ts',
        code: `function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue; // only start counting at sequence beginnings
    let len = 1;
    while (set.has(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}`,
      },
    ],
    realWorldApplications: [
      'In-memory Redis key-value lookup, database hash joins, and request deduplication.',
    ],
    keyTakeaways: [
      'In `longestConsecutive`, checking `!set.has(x - 1)` ensures each element is visited at most twice -> O(n) total!',
      'Consistent hashing prevents full key reshuffling across distributed servers when nodes join/leave.',
    ],
    commonMistakes: [
      'Expecting O(1) worst-case without noting adversarial hash collisions (O(n) without treeification or universal hashing).',
    ],
    interviewRelevance: [
      'Hash table collision resolution strategies, load factor resizing, and O(n) lookup transformations.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-hash-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Compare separate chaining and open addressing when collisions happen.',
        answer: 'Separate chaining attaches a bucket list/tree at each slot; open addressing probes alternative empty slots within the main array itself.',
        explanation:
          'Open addressing enjoys better CPU cache locality at low load factors, whereas chaining tolerates higher load factors gracefully.',
      },
      {
        id: 'dsa-hash-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Find the first non-repeating character index in a string in O(n) time.',
        answer: 'Count character frequencies in pass 1, then scan from index 0 returning the first character with count === 1.',
        explanation:
          'Two linear passes give O(n) time and O(alphabet size) space.',
        solutionLanguage: 'ts',
        solutionCode: `function firstUniqChar(s: string): number {
  const freq = new Map<string, number>();
  for (const ch of s) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (freq.get(s[i]) === 1) return i;
  }
  return -1;
}`,
      },
      {
        id: 'dsa-hash-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does deleting a key in linear-probing open addressing require a "tombstone" marker instead of setting the slot directly back to EMPTY?',
        answer: 'Clearing to EMPTY breaks probe chains for keys that previously collided past that slot, causing subsequent lookups to falsely report "not found".',
        explanation:
          'A tombstone tells lookups "keep probing", while allowing future insertions to reuse the slot.',
      },
    ],
  },
  {
    id: 'dsa-recursion',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 6,
    title: 'Recursion',
    summary:
      'Formulate base cases, recursive invariants, call stack traces, divide-and-conquer, and recursion-to-iteration conversion.',
    introduction:
      'Recursion expresses solutions in terms of smaller subproblems of the same structure—powering tree traversals, divide-and-conquer sorting, backtracking, and dynamic programming.',
    subtopics: [
      {
        title: '1. Base Case, Progress & Call Stack Depth',
        explanation:
          'Every sound recursion needs (1) base case(s) that terminate without recursing and (2) strict reduction toward base cases. Every recursive call pushes a frame onto the call stack; deep linear recursion (`n = 10^5`) risks `StackOverflowError`, whereas balanced divide-and-conquer has depth `O(log n)`.',
      },
      {
        title: '2. Divide & Conquer (Fast Exponentiation)',
        explanation:
          'Computing `x^n` naively takes `O(n)` multiplications. Binary exponentiation splits `x^n` into `(x^(n/2))^2`, cutting time and stack depth to `O(log n)`.',
        codeTitle: 'Binary Exponentiation in O(log n)',
        codeLanguage: 'ts',
        code: `function fastPow(x: number, n: number): number {
  if (n === 0) return 1;
  if (n < 0) return 1 / fastPow(x, -n);
  const half = fastPow(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}`,
      },
    ],
    realWorldApplications: [
      'JSON tree traversal, filesystem walkers, and UI nested comment threads.',
    ],
    keyTakeaways: [
      'Always compute `half` once—calling `fastPow(x, n/2) * fastPow(x, n/2)` twice degrades `O(log n)` back to `O(n)`!',
    ],
    commonMistakes: [
      'Recomputing the same recursive subcall twice instead of saving it in a local variable.',
      'Missing base cases for empty/null inputs.',
    ],
    interviewRelevance: [
      'Drawing recursion trees to derive time/space complexity and converting deep tail/DFS recursions to explicit stacks.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-rec-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What two components are mandatory for every terminating recursive function?',
        answer: 'A base case that returns directly, and a recursive step that moves inputs strictly closer to the base case.',
        explanation:
          'Without both, infinite recursion exhausts the call stack with StackOverflowError.',
      },
      {
        id: 'dsa-rec-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Write a recursive helper to flatten an arbitrarily nested array `[1, [2, [3, 4]], 5]` into `[1, 2, 3, 4, 5]`.',
        answer: 'Accumulate primitives into a shared `out` array and recurse whenever `Array.isArray(item)` is true.',
        explanation:
          'Passing a single accumulator avoids creating O(d) intermediate concat arrays.',
        solutionLanguage: 'ts',
        solutionCode: `function flatten(arr: unknown[], out: unknown[] = []): unknown[] {
  for (const item of arr) {
    if (Array.isArray(item)) flatten(item, out);
    else out.push(item);
  }
  return out;
}`,
      },
      {
        id: 'dsa-rec-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why can `fastPow(x, n/2) * fastPow(x, n/2)` be `O(n)` while storing `const half = fastPow(x, n/2)` is `O(log n)`?',
        answer: 'Calling it twice creates a binary tree of `2^(log n) = n` total calls; calling it once makes a single linear chain of `log n` calls.',
        explanation:
          'Avoid duplicate recursive branching on identical subproblems.',
      },
    ],
  },
  {
    id: 'dsa-searching',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 7,
    title: 'Searching',
    summary:
      'Master Binary Search invariants, lower/upper bounds, rotated sorted arrays, and Binary Search on Answer.',
    introduction:
      'Binary Search is far broader than finding a number in a sorted array: it solves any problem with a monotonic True/False predicate boundary in O(log n) steps.',
    subtopics: [
      {
        title: '1. Exact Match, Lower Bound & Overflow-Safe Midpoint',
        explanation:
          'Use `mid = left + Math.floor((right - left) / 2)` (avoids 32-bit signed integer overflow in Java/C++). For duplicate targets or insertion positions, find the **first** index where `predicate(mid)` is true (`while (l < r)` with `r = mid` when true, `l = mid + 1` when false).',
        codeTitle: 'Binary Search on Answer (Koko Eating Bananas Pattern)',
        codeLanguage: 'ts',
        code: `function minCapacity(weights: number[], days: number): number {
  let lo = Math.max(...weights);
  let hi = weights.reduce((a, b) => a + b, 0);

  const canShip = (cap: number) => {
    let usedDays = 1, cur = 0;
    for (const w of weights) {
      if (cur + w > cap) { usedDays++; cur = 0; }
      cur += w;
    }
    return usedDays <= days;
  };

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canShip(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
      },
      {
        title: '2. Rotated Sorted Arrays',
        explanation:
          'In a rotated sorted array (without duplicates), at least ONE half (`[l..mid]` or `[mid..r]`) is guaranteed strictly sorted. Check which half is sorted, test whether `target` falls inside it, and discard the other half in `O(log n)`.',
      },
    ],
    realWorldApplications: [
      'Git bisect locating bug commits, B-tree page searches, and capacity planning threshold search.',
    ],
    keyTakeaways: [
      'Binary Search applies whenever feasibility transitions monotonically from false to true.',
      'Be explicit about inclusive vs half-open bounds (`[l, r]` vs `[l, r)`) to avoid infinite loops.',
    ],
    commonMistakes: [
      'Writing `while (l <= r)` with `r = mid` -> infinite loop when `l === r`.',
      'Using `(l + r) / 2` in Java/C++ and overflowing 32-bit `int`.',
    ],
    interviewRelevance: [
      'Rotated sorted array search, first/last occurrence, and Binary Search on Answer (Ship Packages / Split Array).',
    ],
    practiceQuestions: [
      {
        id: 'dsa-sr-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why do Java/C++ engineers write `mid = lo + (hi - lo) / 2` instead of `(lo + hi) / 2`?',
        answer: 'To prevent signed 32-bit integer overflow when `lo + hi` exceeds `Integer.MAX_VALUE`.',
        explanation:
          'Subtracting `hi - lo` stays safely within bounds before adding back `lo`.',
      },
      {
        id: 'dsa-sr-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Find the first index in sorted `nums` that is `>= target` (lower bound).',
        answer: 'Maintain `[lo, hi]` with `hi = nums.length`, moving `hi = mid` when `nums[mid] >= target` else `lo = mid + 1`.',
        explanation:
          'The loop terminates when `lo === hi`, pointing cleanly to the leftmost valid index.',
        solutionLanguage: 'ts',
        solutionCode: `function lowerBound(nums: number[], target: number): number {
  let lo = 0, hi = nums.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
      },
      {
        id: 'dsa-sr-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does Search in Rotated Sorted Array degrade from O(log n) to O(n) worst-case when duplicates are allowed?',
        answer: 'When `nums[lo] === nums[mid] === nums[hi]`, you cannot determine which half is sorted and must shrink bounds linearly (`lo++`, `hi--`).',
        explanation:
          'For example `[1, 0, 1, 1, 1]` vs `[1, 1, 1, 0, 1]` look identical at `lo`, `mid`, and `hi`.',
      },
    ],
  },
  {
    id: 'dsa-sorting',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 8,
    title: 'Sorting',
    summary:
      'Compare Merge Sort, Quick Sort, Heap Sort, Timsort, stability guarantees, Counting/Radix Sort, and Quickselect.',
    introduction:
      'Sorting establishes order so subsequent operations run in `O(1)` or `O(log n)`. Knowing algorithm invariants, stability, in-place behavior, and linear-time Quickselect is essential for systems and coding interviews.',
    subtopics: [
      {
        title: '1. Comparison Sorts & Stability',
        explanation:
          'Merge Sort guarantees `O(n log n)` worst-case and is **stable** (equal keys retain original relative order), making it ideal for linked lists and external sorting, at the cost of `O(n)` auxiliary memory. Quick Sort is in-place (`O(log n)` stack) with great cache locality and `O(n log n)` average time, though poor pivots cause `O(n^2)` worst-case unless randomized. Python & Java object sorting uses Timsort (stable hybrid of Merge + Insertion Sort).',
        table: {
          headers: ['Algorithm', 'Avg Time', 'Worst Time', 'Extra Space', 'Stable'],
          rows: [
            ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
            ['Quick Sort', 'O(n log n)', 'O(n^2) (rare w/ rand)', 'O(log n)', 'No'],
            ['Heap Sort', 'O(n log n)', 'O(n log n)', 'O(1)', 'No'],
            ['Counting Sort', 'O(n + k)', 'O(n + k)', 'O(k)', 'Yes'],
          ],
        },
      },
      {
        title: '2. Quickselect & Interval Merging',
        explanation:
          'Partitioning around a pivot finds the K-th smallest/largest element in `O(n)` average time without sorting the entire array. Sorting intervals by `start` reduces Merge Intervals and Meeting Rooms into linear scans.',
        codeTitle: 'Merge Sort Core Implementation',
        codeLanguage: 'ts',
        code: `function mergeSort(nums: number[]): number[] {
  if (nums.length <= 1) return nums;
  const mid = Math.floor(nums.length / 2);
  const left = mergeSort(nums.slice(0, mid));
  const right = mergeSort(nums.slice(mid));
  const merged: number[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    merged.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return merged.concat(left.slice(i), right.slice(j));
}`,
      },
    ],
    realWorldApplications: [
      'PostgreSQL external disk merge sort, Java Arrays.sort (Dual-Pivot Quicksort for primitives, TimSort for Objects).',
    ],
    keyTakeaways: [
      'Comparison sorting has a mathematical `Omega(n log n)` lower bound; only non-comparison sorts (Counting/Radix) beat it for bounded integer/string keys.',
      'Java uses unstable Dual-Pivot Quicksort for primitives (no stability difference among equal `int`s) and stable TimSort for objects.',
    ],
    commonMistakes: [
      'Using `left[i] < right[j]` instead of `<=` during Merge Sort merge step, accidentally breaking stability.',
    ],
    interviewRelevance: [
      'Why Merge Sort suits Linked Lists, Quickselect for Kth Largest, and Merge Intervals.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-sort-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What does it mean for a sorting algorithm to be "stable", and when does stability matter?',
        answer: 'A stable sort preserves the relative order of records with equal keys.',
        explanation:
          'If you sort orders by `date` first and then stably by `status`, orders within each status remain sorted by `date`.',
      },
      {
        id: 'dsa-sort-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Given an array of `[start, end]` intervals, merge all overlapping intervals.',
        answer: 'Sort by `start` ascending, then merge each interval into the last result interval if `cur[0] <= last[1]`.',
        explanation:
          'Sorting takes O(n log n) and the single merge pass takes O(n).',
        solutionLanguage: 'ts',
        solutionCode: `function mergeIntervals(intervals: [number, number][]): [number, number][] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const res: [number, number][] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = res[res.length - 1];
    if (sorted[i][0] <= last[1]) {
      last[1] = Math.max(last[1], sorted[i][1]);
    } else {
      res.push([...sorted[i]]);
    }
  }
  return res;
}`,
      },
      {
        id: 'dsa-sort-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does Quick Sort outperform Merge Sort on average for arrays in RAM even though both are O(n log n)?',
        answer: 'Quick Sort operates in-place sequentially across memory, maximizing CPU cache hits and avoiding `O(n)` temporary array allocations.',
        explanation:
          'Modern cache hierarchies heavily favor sequential in-place partitioning over allocating and copying auxiliary arrays.',
      },
    ],
  },
  {
    id: 'dsa-trees-binary-trees',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 9,
    title: 'Trees and Binary Trees',
    summary:
      'Master DFS traversals (preorder, inorder, postorder), BFS level order, tree height, diameter, and Lowest Common Ancestor.',
    introduction:
      'Trees model hierarchical data from DOM nodes and file systems to ASTs and database indexes. Most binary tree problems decompose cleanly into recursive bottom-up information returning from left and right subtrees.',
    subtopics: [
      {
        title: '1. DFS Traversals & BFS Level-Order',
        explanation:
          'Preorder (`root -> left -> right`) is ideal for copying/serializing trees; Inorder (`left -> root -> right`) produces sorted order on BSTs; Postorder (`left -> right -> root`) computes subtree properties like height or safe deletion bottom-up. BFS uses a queue to process nodes level-by-level.',
        codeTitle: 'Diameter & Height in Single Postorder Pass',
        codeLanguage: 'ts',
        code: `function diameterOfBinaryTree(root: TreeNode | null): number {
  let maxEdges = 0;
  function height(node: TreeNode | null): number {
    if (!node) return 0;
    const lh = height(node.left);
    const rh = height(node.right);
    maxEdges = Math.max(maxEdges, lh + rh);
    return 1 + Math.max(lh, rh);
  }
  height(root);
  return maxEdges;
}`,
      },
      {
        title: '2. Lowest Common Ancestor (LCA)',
        explanation:
          'To find LCA of `p` and `q` in a general binary tree, recurse left and right. If the current node matches `p` or `q`, return it. If both left and right return non-null, the current node is their split-point LCA!',
      },
    ],
    realWorldApplications: [
      'React Virtual DOM diffing, directory hierarchies, and compiler syntax trees.',
    ],
    keyTakeaways: [
      'Avoid calling `height(node)` repeatedly inside another recursion (turns O(n) into O(n^2)); compute height once bottom-up.',
    ],
    commonMistakes: [
      'Returning `maxEdges` vs `1 + max(lh, rh)`: height returns the longest downward branch, while updating global `maxEdges` combines both branches.',
    ],
    interviewRelevance: [
      'Level Order Traversal, Invert Tree, Diameter, Max Path Sum, Serialize/Deserialize Tree, and LCA.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-tree-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Which traversal visits nodes layer-by-layer from top to bottom, and which data structure does it use?',
        answer: 'Breadth-First Search (Level-Order Traversal) using a FIFO Queue.',
        explanation:
          'Capture `levelSize = queue.length` before each level loop to group nodes cleanly by depth.',
      },
      {
        id: 'dsa-tree-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Find the Lowest Common Ancestor of two nodes `p` and `q` in a binary tree.',
        answer: 'Return `root` if `root === null || root === p || root === q`; recurse left/right and return `root` when both sides return non-null.',
        explanation:
          'If only one subtree returns non-null, both nodes reside inside that subtree (or one is ancestor of the other).',
        solutionLanguage: 'ts',
        solutionCode: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left ?? right;
}`,
      },
      {
        id: 'dsa-tree-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does computing `isBalanced` by calling `getHeight(left)` and `getHeight(right)` at every node take O(n^2) in skewed trees?',
        answer: 'Top-down height recomputation visits every lower node repeatedly at each ancestor level.',
        explanation:
          'Returning `-1` as an early unbalanced sentinel from a single bottom-up DFS checks balance in strict `O(n)` time.',
      },
    ],
  },
  {
    id: 'dsa-bst',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 10,
    title: 'Binary Search Trees',
    summary:
      'Validate BST range invariants, perform insert/delete/Kth-smallest, and understand self-balancing AVL / Red-Black trees.',
    introduction:
      'A Binary Search Tree enforces `left.val < node.val < right.val` across ENTIRE subtrees, allowing sorted traversal and logarithmic lookup when balanced.',
    subtopics: [
      {
        title: '1. BST Range Validation & Inorder Sorted Property',
        explanation:
          'Checking only `node.left.val < node.val < node.right.val` is a classic bug because a node deep in the left subtree might still exceed an upper ancestor! Pass strict `(min, max)` bounds downward during recursion, or verify strictly increasing values during Inorder traversal.',
        codeTitle: 'Correct BST Validation with (min, max) Bounds',
        codeLanguage: 'ts',
        code: `function isValidBST(node: TreeNode | null, min = -Infinity, max = Infinity): boolean {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
}`,
      },
      {
        title: '2. Balanced Trees (AVL vs Red-Black) & B+ Trees',
        explanation:
          'Inserting sorted values into an unbalanced BST creates a degenerate `O(n)` linked list. AVL trees strictly bound height difference (`|lh - rh| <= 1`) for ultra-fast reads; Red-Black trees (used in Java `TreeMap` and Linux schedulers) relax balance slightly for fewer rotations on writes; databases use wide multi-way B+ Trees to minimize disk page reads.',
      },
    ],
    realWorldApplications: [
      'Java `TreeMap` / `TreeSet`, C++ `std::map`, and multi-way B+ Trees inside PostgreSQL.',
    ],
    keyTakeaways: [
      'BST invariant applies to ALL descendants in a subtree, not just immediate children.',
      'Deleting a BST node with two children replaces its value with its inorder successor (minimum of right subtree).',
    ],
    commonMistakes: [
      'Only comparing `node.val` with direct children `node.left` and `node.right` during BST validation.',
    ],
    interviewRelevance: [
      'Validate BST, Kth Smallest Element in BST, LCA in BST (`O(h)`), and balanced tree trade-offs.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-bst-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Which traversal of a Binary Search Tree yields all node values in sorted ascending order?',
        answer: 'Inorder traversal (Left -> Root -> Right).',
        explanation:
          'Every element in the left subtree is smaller than root, and every element in the right subtree is larger.',
      },
      {
        id: 'dsa-bst-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Find the Lowest Common Ancestor of two values `p` and `q` in a BST in O(h) time and O(1) iterative space.',
        answer: 'Walk downward from root: step left if both `p, q < cur.val`, right if both `> cur.val`, else `cur` is the split point.',
        explanation:
          'Unlike general binary trees, BST ordering guides us directly down a single branch without exploring both subtrees.',
        solutionLanguage: 'ts',
        solutionCode: `function lcaBST(root: TreeNode | null, p: number, q: number): TreeNode | null {
  let cur = root;
  while (cur) {
    if (p < cur.val && q < cur.val) cur = cur.left;
    else if (p > cur.val && q > cur.val) cur = cur.right;
    else return cur;
  }
  return null;
}`,
      },
      {
        id: 'dsa-bst-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does Java’s `TreeMap` use a Red-Black tree instead of an AVL tree?',
        answer: 'Red-Black trees allow slightly looser balance (height <= 2 log2(n+1)), requiring at most 2 rotations on insert/delete compared to AVL’s stricter rebalancing cascades.',
        explanation:
          'When workloads mix frequent insertions/deletions with lookups, Red-Black trees offer better amortized mutation performance.',
      },
    ],
  },
  {
    id: 'dsa-heaps',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 11,
    title: 'Heaps',
    summary:
      'Implement binary heaps (Priority Queues), Top-K streaming problems, K-way merge, and dual-heap Running Median.',
    introduction:
      'A Heap (Priority Queue) maintains quick `O(1)` access to the minimum or maximum element with `O(log n)` insertion and extraction—perfect whenever you repeatedly need the next smallest/largest item without maintaining full sorted order.',
    subtopics: [
      {
        title: '1. Complete Binary Tree Array Representation',
        explanation:
          'A binary heap sits inside a flat array where node `i` has parent `floor((i - 1) / 2)`, left child `2i + 1`, and right child `2i + 2`. No node pointers are needed. `push` appends and bubbles up (`siftUp`); `pop` swaps root with last element and bubbles down (`siftDown`).',
      },
      {
        title: '2. Top-K Elements & Two-Heap Median',
        explanation:
          'To find the Top-K largest elements in a stream of N items, maintain a **min-heap** of size `K`: whenever heap size exceeds `K`, pop the smallest (`O(N log K)` time, `O(K)` space). To track the running median dynamically, balance a max-heap for the lower half and a min-heap for the upper half.',
        codeTitle: 'Min-Heap Core (Push & Pop)',
        codeLanguage: 'ts',
        code: `class MinHeap {
  private a: number[] = [];
  peek() { return this.a[0]; }
  size() { return this.a.length; }
  push(val: number) {
    this.a.push(val);
    let i = this.a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.a[p] <= this.a[i]) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
      i = p;
    }
  }
}`,
      },
    ],
    realWorldApplications: [
      'Dijkstra’s shortest path priority queue, OS task schedulers, and merging sorted log shards.',
    ],
    keyTakeaways: [
      'To keep Top-K **largest**, keep a **min-heap** of size K (evicting the weakest candidate).',
      'To keep Top-K **smallest**, keep a **max-heap** of size K.',
    ],
    commonMistakes: [
      'Using a max-heap of size N (`O(N log N)`) for Top-K largest instead of a min-heap of size K (`O(N log K)`).',
    ],
    interviewRelevance: [
      'Kth Largest Element, Top K Frequent Elements, Merge K Sorted Lists, and Find Median from Data Stream.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-heap-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'In a 0-indexed array representation of a binary heap, what are the parent and child indices for node `i`?',
        answer: 'Parent: `Math.floor((i - 1) / 2)`, Left child: `2 * i + 1`, Right child: `2 * i + 2`.',
        explanation:
          'Packing nodes densely into an array eliminates pointer overhead and improves cache efficiency.',
      },
      {
        id: 'dsa-heap-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'You want to maintain the 100 highest scores from a stream of 10 million submissions. Which heap type and size should you use?',
        answer: 'A Min-Heap of size 100.',
        explanation:
          'Whenever a new score exceeds `minHeap.peek()`, pop the current 100th-place minimum and push the new score in `O(log 100)` time.',
      },
      {
        id: 'dsa-heap-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Explain how Two Heaps compute `findMedian()` in O(1) and `addNum()` in O(log n).',
        answer: 'Keep `low` (max-heap of smaller half) and `high` (min-heap of larger half) balanced so `low.size >= high.size` and `low.size - high.size <= 1`.',
        explanation:
          'If counts are unequal, `low.peek()` is the median; if equal, `(low.peek() + high.peek()) / 2` is the median.',
      },
    ],
  },
  {
    id: 'dsa-graphs',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 12,
    title: 'Graphs',
    summary:
      'Represent graphs cleanly and solve BFS shortest paths, DFS components/cycles, Topological Sort (Kahn’s), Union-Find, and Dijkstra.',
    introduction:
      'Graphs generalize trees to arbitrary networks—modeling social connections, microservice dependencies, road maps, and package dependency resolution.',
    subtopics: [
      {
        title: '1. Graph Representation, BFS & DFS',
        explanation:
          'Sparse graphs use an Adjacency List (`O(V + E)` space); dense graphs or quick edge checks can use a Matrix (`O(V^2)`). Mark nodes `visited` as soon as you enqueue in BFS to avoid queuing duplicates! Track 3 states (`0=unvisited, 1=visiting, 2=visited`) in directed DFS to detect back-edge cycles accurately.',
      },
      {
        title: '2. Topological Sort, Union-Find & Dijkstra',
        explanation:
          'Kahn’s Algorithm resolves DAG dependencies (build order, Course Schedule) by repeatedly dequeuing `inDegree === 0` vertices; if popped count `< V`, a cycle exists. Disjoint Set Union (Union-Find) tracks dynamic connectivity in nearly `O(1)` amortized time with path compression + union by rank. Dijkstra uses a min-heap for non-negative weighted shortest paths in `O((V + E) log V)`.',
        codeTitle: 'Kahn’s Topological Sort & Cycle Detection',
        codeLanguage: 'ts',
        code: `function topoOrder(n: number, edges: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg = Array(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }

  const q: number[] = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);

  const order: number[] = [];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    order.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return order.length === n ? order : []; // empty means cycle!
}`,
      },
    ],
    realWorldApplications: [
      'Build/package managers (npm, Gradle) resolving DAG dependencies, GPS routing, and fraud rings.',
    ],
    keyTakeaways: [
      'Dijkstra fails on negative edge weights—use Bellman-Ford if negative weights exist.',
      'Directed cycle detection requires a `visiting` (in current recursion stack) state, unlike undirected graphs.',
    ],
    commonMistakes: [
      'Marking nodes visited when *popping* from BFS queue instead of when *pushing*, causing exponential re-enqueuing.',
    ],
    interviewRelevance: [
      'Number of Islands, Course Schedule I/II, Network Delay Time (Dijkstra), and Redundant Connection (Union-Find).',
    ],
    practiceQuestions: [
      {
        id: 'dsa-gr-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When should you pick BFS over DFS on an unweighted graph?',
        answer: 'Use BFS whenever you need the shortest path (minimum edge count) from a source.',
        explanation:
          'BFS explores vertices in non-decreasing distance order, guaranteeing the first time a node is reached is via the shortest path.',
      },
      {
        id: 'dsa-gr-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Count the number of connected islands (`"1"` land, `"0"` water) in a 2D grid.',
        answer: 'Scan cells; whenever `"1"` is found, increment count and flood-fill its connected component to `"0"` via DFS/BFS.',
        explanation:
          'Each cell flips at most once, giving `O(R * C)` total time.',
        solutionLanguage: 'ts',
        solutionCode: `function numIslands(grid: string[][]): number {
  let count = 0;
  const rows = grid.length, cols = grid[0]?.length ?? 0;
  function sink(r: number, c: number) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') { count++; sink(r, c); }
    }
  }
  return count;
}`,
      },
      {
        id: 'dsa-gr-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does Dijkstra’s algorithm fail when negative edge weights exist?',
        answer: 'Dijkstra assumes popping a node from the min-heap finalizes its shortest distance; a later negative edge could still shorten an already popped node’s distance.',
        explanation:
          'Even if edges don’t form a negative cycle, greedy relaxation breaks when negative weights can offset earlier larger edges.',
      },
    ],
  },
  {
    id: 'dsa-greedy',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 13,
    title: 'Greedy Algorithms',
    summary:
      'Identify greedy choice properties, solve activity selection, jump game, gas station, and distinguish greedy from DP.',
    introduction:
      'Greedy algorithms make the locally optimal choice at every step without reconsidering past decisions. They are fast (`O(n)` or `O(n log n)`) when valid—but require proving the greedy choice property so you do not mistake a DP problem for greedy.',
    subtopics: [
      {
        title: '1. Greedy Choice Property vs Dynamic Programming',
        explanation:
          'Greedy works when a local choice never blocks reaching the global optimum (Activity Selection sorted by earliest **end** time, Jump Game tracking farthest reach, Huffman coding). In contrast, 0/1 Knapsack or arbitrary Coin Change `[1, 3, 4]` for target `6` fails greedy (`4+1+1 = 3` coins vs optimal `3+3 = 2` coins) and needs DP.',
        codeTitle: 'Jump Game Farthest Reach in O(n)',
        codeLanguage: 'ts',
        code: `function canJump(nums: number[]): boolean {
  let maxReach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > maxReach) return false;
    maxReach = Math.max(maxReach, i + nums[i]);
  }
  return true;
}`,
      },
    ],
    realWorldApplications: [
      'Huffman data compression, Dijkstra/Prim MST algorithms, and CPU shortest-job-first scheduling.',
    ],
    keyTakeaways: [
      'Always test a greedy hunch on tricky counterexamples (like Coin Change `[1, 3, 4]` target `6`) before coding.',
      'For maximum non-overlapping intervals, sort by earliest **end time**, not start time or duration.',
    ],
    commonMistakes: [
      'Sorting intervals by start time instead of end time when maximizing non-overlapping meetings.',
    ],
    interviewRelevance: [
      'Jump Game I/II, Gas Station, Non-Overlapping Intervals, and Meeting Rooms II.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-grd-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Give a counterexample showing why a greedy "pick largest coin first" strategy fails for Coin Change.',
        answer: 'For coins `[1, 3, 4]` and target `6`, greedy picks `4 + 1 + 1` (3 coins), whereas optimal is `3 + 3` (2 coins).',
        explanation:
          'When coin denominations are arbitrary rather than canonical powers, greedy misses optimal combinations and DP is required.',
      },
      {
        id: 'dsa-grd-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Find the minimum number of intervals to remove so the remaining intervals do not overlap.',
        answer: 'Sort by end time ascending, count compatible intervals greedily (`start >= prevEnd`), and return `total - kept`.',
        explanation:
          'Keeping the interval that finishes earliest maximizes remaining timeline room for future intervals.',
        solutionLanguage: 'ts',
        solutionCode: `function eraseOverlapIntervals(intervals: [number, number][]): number {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let kept = 1, prevEnd = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] >= prevEnd) {
      kept++;
      prevEnd = sorted[i][1];
    }
  }
  return sorted.length - kept;
}`,
      },
      {
        id: 'dsa-grd-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'In Gas Station (circular tour), why can you jump `start = i + 1` whenever cumulative tank drops below 0 between `start` and `i`?',
        answer: 'Because starting at any intermediate station `k` between `start` and `i` starts with `>= 0` gas rather than surplus, so it would also run negative at or before `i`.',
        explanation:
          'Combined with total gas >= total cost guaranteeing a solution exists, one `O(n)` pass identifies the unique valid start.',
      },
    ],
  },
  {
    id: 'dsa-backtracking',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 14,
    title: 'Backtracking',
    summary:
      'Explore decision trees systematically with Choose -> Explore -> Unchoose templates, pruning, and duplicate skipping.',
    introduction:
      'Backtracking builds candidate solutions incrementally and abandons invalid branches early ("pruning")—solving subsets, permutations, combinations, word search, and constraint puzzles like N-Queens.',
    subtopics: [
      {
        title: '1. Choose -> Explore -> Unchoose Template',
        explanation:
          'Maintain a mutable current path (`path.push(choice)` -> recurse -> `path.pop()`) and copy `[...path]` when recording a complete valid answer. For **combinations/subsets** pass a moving `startIndex` so earlier elements are not reused out of order; for **permutations** track a `used[]` boolean array.',
        codeTitle: 'Subsets & Duplicate-Safe Combination Backtracking',
        codeLanguage: 'ts',
        code: `function subsetsWithDup(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];
  const path: number[] = [];

  function dfs(start: number) {
    res.push([...path]);
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue; // skip duplicate branch at same depth
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  }
  dfs(0);
  return res;
}`,
      },
    ],
    realWorldApplications: [
      'Regex engines, Sudoku/constraint solvers, and SAT/route planners.',
    ],
    keyTakeaways: [
      'Always push a shallow copy `[...path]` into results—pushing `path` directly leaves empty arrays after backtracking pops everything!',
      'Sort first when input has duplicates, then skip `i > start && nums[i] === nums[i - 1]`.',
    ],
    commonMistakes: [
      'Forgetting `[...path]` clone when storing valid combinations.',
      'Omitting restoration (`path.pop()` or grid cell restoration) after returning from recursion.',
    ],
    interviewRelevance: [
      'Subsets, Permutations, Combination Sum, Word Search, and N-Queens.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-bt-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why must you push `[...path]` instead of `path` into the final `results` array during backtracking?',
        answer: 'Because `path` is mutated in-place and popped back to empty by the end of recursion; storing its reference leaves empty arrays in `results`.',
        explanation:
          'Cloning snapshots the state at that exact solution leaf.',
      },
      {
        id: 'dsa-bt-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Generate all permutations of an array of distinct integers.',
        answer: 'Use a `used: boolean[]` array and loop `i` from `0` to `n - 1`, choosing unused elements until `path.length === nums.length`.',
        explanation:
          'There are `n!` permutations, each copied in `O(n)` time (`O(n * n!)` total).',
        solutionLanguage: 'ts',
        solutionCode: `function permute(nums: number[]): number[][] {
  const res: number[][] = [], path: number[] = [];
  const used = Array(nums.length).fill(false);
  function dfs() {
    if (path.length === nums.length) { res.push([...path]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(nums[i]);
      dfs();
      path.pop(); used[i] = false;
    }
  }
  dfs();
  return res;
}`,
      },
      {
        id: 'dsa-bt-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does N-Queens check diagonal attacks in O(1) time per placement?',
        answer: 'All cells on a top-left to bottom-right diagonal share `row - col`, and all cells on a bottom-left to top-right diagonal share `row + col`; track occupied diagonals in two Sets.',
        explanation:
          'Checking column + two diagonal Sets drops conflict verification from `O(n)` scanning down to `O(1)`.',
      },
    ],
  },
  {
    id: 'dsa-dynamic-programming',
    pathId: 'dsa',
    category: 'DSA',
    accent: 'green',
    order: 15,
    title: 'Dynamic Programming',
    summary:
      'Turn exponential recursion into polynomial solutions via Top-Down Memoization, Bottom-Up Tabulation, 0/1 Knapsack, LCS, and space optimization.',
    introduction:
      'Dynamic Programming (DP) solves optimization and counting problems exhibiting two properties: **Overlapping Subproblems** and **Optimal Substructure**. Rather than recomputing subproblems exponentially, DP stores and reuses their answers.',
    subtopics: [
      {
        title: '1. From Brute-Force Recursion to Memoization & Tabulation',
        explanation:
          'Start every DP problem by defining state (`dp[i]` = best answer up to index `i`), base cases, and transition recurrence. Top-down recursion + memoization caches states lazily; bottom-up tabulation fills an array iteratively (often compressing `O(n)` or `O(n^2)` space down to `O(1)` or `O(n)`!).',
      },
      {
        title: '2. Classic Families: 1D (House Robber), 0/1 vs Unbounded Knapsack & 2D Strings (LCS)',
        explanation:
          'In 0/1 Knapsack / Subset Sum, iterate capacity **backward** (`w = cap .. weight`) when compressing to 1D so each item is used at most once; in Unbounded Knapsack / Coin Change, iterate **forward** (`w = weight .. cap`) to allow reuse.',
        codeTitle: 'Coin Change (Minimum Coins, Bottom-Up O(amount * n))',
        codeLanguage: 'ts',
        code: `function coinChange(coins: number[], amount: number): number {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
      },
    ],
    realWorldApplications: [
      'Diff utilities (LCS / Edit Distance), spell-checkers, route optimization, and cloud resource packing.',
    ],
    keyTakeaways: [
      'Always define the exact meaning of `dp[i]` or `dp[i][j]` in plain English BEFORE writing transitions.',
      'Backward capacity loop = 0/1 (at most once); forward capacity loop = unbounded (unlimited reuse).',
    ],
    commonMistakes: [
      'Iterating capacity forward in 1D 0/1 Knapsack, accidentally reusing the same item multiple times.',
      'Forgetting base state initialization (`dp[0] = 0` or `1`, unreachable states initialized to `Infinity`).',
    ],
    interviewRelevance: [
      'House Robber, Coin Change, Longest Increasing Subsequence, Edit Distance, and Partition Equal Subset Sum.',
    ],
    practiceQuestions: [
      {
        id: 'dsa-dp-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What two properties tell you a problem is a good candidate for Dynamic Programming?',
        answer: 'Optimal substructure (optimal answer composes from optimal subproblem answers) and overlapping subproblems (same subproblems recur repeatedly).',
        explanation:
          'Without overlapping subproblems, plain recursion/divide-and-conquer suffices without caching.',
      },
      {
        id: 'dsa-dp-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Solve House Robber (`max sum without robbing adjacent houses`) in O(n) time and O(1) space.',
        answer: 'Maintain two rolling states `prev2` and `prev1`: `cur = Math.max(prev1, prev2 + nums[i])`.',
        explanation:
          'At each house you either skip it (`prev1`) or rob it plus best up to `i - 2` (`prev2 + nums[i]`).',
        solutionLanguage: 'ts',
        solutionCode: `function rob(nums: number[]): number {
  let prev2 = 0, prev1 = 0;
  for (const x of nums) {
    const next = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = next;
  }
  return prev1;
}`,
      },
      {
        id: 'dsa-dp-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why must a 1D space-optimized 0/1 Subset Sum loop iterate capacity `s` from `target` down to `num`, rather than `num` up to `target`?',
        answer: 'Looping backward reads `dp[s - num]` from the PREVIOUS item’s row; looping forward reads already-updated values from the CURRENT row, using `num` multiple times.',
        explanation:
          'Backward iteration preserves 0/1 item uniqueness within a single 1D array.',
      },
    ],
  },
]
