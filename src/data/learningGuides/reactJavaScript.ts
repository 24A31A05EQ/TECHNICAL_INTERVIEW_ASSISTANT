import type { LearningChapter } from './types'

export const REACT_JS_CHAPTERS: LearningChapter[] = [
  {
    id: 'js-fundamentals',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 1,
    title: 'JavaScript Fundamentals',
    summary:
      'Master dynamic typing, primitives vs objects, strict equality (===), truthy/falsy rules, and type coercion pitfalls.',
    introduction:
      'JavaScript is a single-threaded, dynamically typed language powering browsers and Node.js servers. Solid mastery of value vs reference semantics, equality rules, and coercion prevents subtle runtime bugs that appear constantly in frontend coding interviews.',
    subtopics: [
      {
        title: '1. Primitives vs Reference Types',
        explanation:
          'JavaScript has 7 primitive types (string, number, bigint, boolean, undefined, symbol, null) copied by value, and objects (plain objects, arrays, functions, Date, Map) copied by reference address. Notice typeof null === "object" is a famous historical language quirk.',
      },
      {
        title: '2. Strict Equality (===) vs Loose Equality (==) & Nullish Coalescing',
        explanation:
          '=== checks both type and value without coercion. == triggers complex coercion rules ("" == 0 is true, null == undefined is true). Prefer === and use ?? (nullish coalescing) instead of || when 0 or "" are valid non-null values.',
        codeTitle: 'Safe Defaulting with ?? vs ||',
        codeLanguage: 'javascript',
        code: `const score = 0;
console.log(score || 50); // 50 (BUG: 0 is falsy!)
console.log(score ?? 50); // 0  (checks only null or undefined)

console.log(0 === false); // false
console.log(NaN === NaN); // false -> use Number.isNaN(x)`,
      },
    ],
    realWorldApplications: [
      'Guarding optional API responses safely with optional chaining (?.) and nullish coalescing (??).',
    ],
    keyTakeaways: [
      'Default to === and !==; use ?? instead of || when numeric 0 or empty string "" is valid.',
      'Only 7 values are falsy in JS: false, 0, -0, 0n, "", null, undefined, and NaN.',
    ],
    commonMistakes: [
      'Using `value || defaultValue` on numeric scores or counts where `0` is valid.',
      'Checking `typeof x === "object"` without excluding `null`.',
    ],
    interviewRelevance: [
      'Truthy/falsy edge cases, == coercion puzzles, null vs undefined, and Object.is / NaN.',
    ],
    practiceQuestions: [
      {
        id: 'js-fund-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between undefined and null in JavaScript?',
        answer: 'undefined means a variable or property has not been assigned a value yet; null represents an intentional empty/absent value.',
        explanation:
          'Uninitialized variables and missing object keys evaluate to undefined, while developers explicitly set null to clear or signify absence.',
      },
      {
        id: 'js-fund-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Write a clean helper deepEqualPrimitiveSafe(a, b) that compares primitives including NaN accurately without == coercion.',
        answer: 'Use Object.is(a, b) or explicit Number.isNaN checks alongside ===.',
        explanation:
          'Object.is treats NaN === NaN as true and distinguishes +0 from -0, making it cleaner than raw === for edge cases.',
        solutionLanguage: 'javascript',
        solutionCode: `function sameValue(a, b) {
  return Object.is(a, b);
}
// sameValue(NaN, NaN) -> true
// sameValue(0, "0")   -> false`,
      },
      {
        id: 'js-fund-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does [] == ![] evaluate to true in JavaScript?',
        answer: '![] becomes false, then JS coerces both sides to numbers: "" -> 0 and false -> 0.',
        explanation:
          'Loose equality triggers ToPrimitive/ToNumber conversions, illustrating why production code strictly uses ===.',
      },
    ],
  },
  {
    id: 'js-variables-scope-closures',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 2,
    title: 'Variables, Functions and Scope',
    summary:
      'Understand var vs let/const, hoisting, Temporal Dead Zone, lexical scope, closures, and this binding.',
    introduction:
      'Every React hook, event handler, and memoized callback relies on JavaScript lexical scoping and closures. Mastering closures and this binding turns confusing state stale-closure bugs into clear, predictable reasoning.',
    subtopics: [
      {
        title: '1. var vs let/const, Hoisting & Temporal Dead Zone (TDZ)',
        explanation:
          'var is function-scoped and hoisted with initial value undefined, leading to subtle loop leaks. let and const are block-scoped and sit in the Temporal Dead Zone from block start until initialization, throwing ReferenceError if accessed early. const prevents variable reassignment (though object properties remain mutable).',
        table: {
          headers: ['Keyword', 'Scope', 'Hoisted Initial Value', 'Reassignable'],
          rows: [
            ['var', 'Function', 'undefined', 'Yes'],
            ['let', 'Block { ... }', 'TDZ (ReferenceError)', 'Yes'],
            ['const', 'Block { ... }', 'TDZ (ReferenceError)', 'No (binding is constant)'],
          ],
        },
      },
      {
        title: '2. Lexical Scope, Closures & Arrow Function `this`',
        explanation:
          'A closure is formed when an inner function remembers variables from its outer lexical scope even after the outer function returns. Regular functions bind `this` dynamically based on the call site (obj.fn() vs detached fn()), whereas arrow functions inherit `this` lexically from their enclosing scope.',
        codeTitle: 'Closure Counter & Private State Encapsulation',
        codeLanguage: 'javascript',
        code: `function createRateLimiter(limit) {
  let count = 0; // private lexical variable captured by closure
  return function allow() {
    if (count >= limit) return false;
    count += 1;
    return true;
  };
}

const limiter = createRateLimiter(2);
limiter(); // true
limiter(); // true
limiter(); // false`,
      },
    ],
    realWorldApplications: [
      'Debouncers, throttlers, React custom hooks, and memoization caches rely directly on closures.',
    ],
    keyTakeaways: [
      'Default to const, use let for reassignable variables, and avoid var.',
      'Arrow functions cannot be used as constructors with `new` and do not rebind `this` via `.call()`.',
    ],
    commonMistakes: [
      'Using `var` inside a `for` loop with `setTimeout`, causing all callbacks to read the final loop index.',
      'Passing an object method directly (`onClick={obj.save}`) without binding, losing `this`.',
    ],
    interviewRelevance: [
      'Closures in loops (`var` vs `let`), `this` binding rules (`call`, `apply`, `bind`), and stale closures in React.',
    ],
    practiceQuestions: [
      {
        id: 'js-var-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Does `const user = { name: "Ada" }` make the `name` property immutable?',
        answer: 'No. `const` freezes the variable binding, not the object contents.',
        explanation:
          'You can still do `user.name = "Grace"`, though `user = {}` throws TypeError. Use Object.freeze() for shallow immutability.',
      },
      {
        id: 'js-var-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Implement a reusable `once(fn)` utility using a closure so `fn` executes at most once and caches its first return value.',
        answer: 'Track a boolean `called` and cached `result` inside the outer wrapper closure.',
        explanation:
          'Subsequent calls skip invoking `fn` and return the captured `result` directly.',
        solutionLanguage: 'javascript',
        solutionCode: `function once(fn) {
  let called = false;
  let cached;
  return function (...args) {
    if (!called) {
      called = true;
      cached = fn.apply(this, args);
    }
    return cached;
  };
}`,
      },
      {
        id: 'js-var-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does `[0, 1, 2]` get printed with `let i` inside a `for` loop with `setTimeout`, whereas `var i` prints `3, 3, 3`?',
        answer: '`let` creates a fresh lexical binding per loop iteration, while `var` shares one function-scoped binding mutated across all iterations.',
        explanation:
          'By the time timer callbacks run, the shared `var i` equals 3; each `let` callback closed over its own iteration copy.',
      },
    ],
  },
  {
    id: 'js-arrays-objects',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 3,
    title: 'Arrays and Objects',
    summary:
      'Master immutable array/object transformations, map/filter/reduce, shallow vs deep copy, and Map/Set collections.',
    introduction:
      'UI state management in React relies heavily on transforming arrays and objects immutably. Knowing array method semantics, object copying pitfalls, and when to reach for Map or Set keeps frontend code fast and bug-free.',
    subtopics: [
      {
        title: '1. Immutable Array Methods vs Mutating Methods',
        explanation:
          'Methods like map, filter, slice, concat, and ES2023 toSorted/toReversed return new arrays without mutating the original. Methods like push, pop, splice, and sort mutate in place—mutating React state arrays directly skips re-renders.',
        codeTitle: 'Safe Immutable Updates for React State',
        codeLanguage: 'javascript',
        code: `// Update one item cleanly without mutating original array
const nextTasks = tasks.map((t) =>
  t.id === targetId ? { ...t, done: !t.done } : t
);

// Non-mutating sort (copy first or use toSorted)
const byScoreDesc = [...records].sort((a, b) => b.score - a.score);`,
      },
      {
        title: '2. Shallow vs Deep Cloning & Map/Set',
        explanation:
          'Spread ({ ...obj }) and Object.assign copy only top-level properties; nested objects still share references. Use structuredClone(obj) for safe native deep clones. Prefer Set for O(1) uniqueness checks and Map when keys are dynamic or non-string.',
      },
    ],
    realWorldApplications: [
      'Transforming REST JSON payloads into normalized lookup tables or UI table rows.',
    ],
    keyTakeaways: [
      'Array.prototype.sort() mutates the array and sorts numbers lexicographically unless given `(a, b) => a - b`.',
      'Spread syntax performs a shallow copy—nested objects remain shared.',
    ],
    commonMistakes: [
      'Calling `[10, 2, 1].sort()` without a comparator and getting `[1, 10, 2]`.',
      'Mutating nested state after `{ ...state }` shallow copying.',
    ],
    interviewRelevance: [
      'Implementing reduce aggregations, deduplication, flattening, and immutable nested state updates.',
    ],
    practiceQuestions: [
      {
        id: 'js-ao-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between Array.prototype.slice() and Array.prototype.splice()?',
        answer: 'slice() returns a shallow copy of a range without mutating the original array; splice() mutates the array in place by adding/removing items.',
        explanation:
          'Always prefer slice/filter over splice when working with immutable React state.',
      },
      {
        id: 'js-ao-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Group an array of `{ category, score }` objects into an average score per category using `reduce`.',
        answer: 'Accumulate sum and count per category in a single O(n) pass, then compute averages.',
        explanation:
          'Single-pass accumulation avoids repeated filtering across categories.',
        solutionLanguage: 'javascript',
        solutionCode: `function averageByCategory(items) {
  const totals = items.reduce((acc, item) => {
    const entry = acc[item.category] ?? { sum: 0, count: 0 };
    entry.sum += item.score;
    entry.count += 1;
    acc[item.category] = entry;
    return acc;
  }, {});
  return Object.fromEntries(
    Object.entries(totals).map(([k, v]) => [k, Math.round(v.sum / v.count)])
  );
}`,
      },
      {
        id: 'js-ao-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why is `structuredClone(obj)` generally superior to `JSON.parse(JSON.stringify(obj))` for deep cloning?',
        answer: 'structuredClone preserves Date, Map, Set, RegExp, and circular references instead of dropping or crashing on them.',
        explanation:
          'JSON serialization converts Dates to strings, loses undefined/Map/Set, and throws on circular object graphs.',
      },
    ],
  },
  {
    id: 'js-es6-features',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 4,
    title: 'ES6+ Features',
    summary:
      'Use destructuring, rest/spread, template literals, ES modules, optional chaining, and modern syntax cleanly.',
    introduction:
      'ES6 (ES2015) and subsequent annual releases standardized module imports, destructuring, classes, Promises, and clean syntax patterns that form the daily vocabulary of every React and TypeScript codebase.',
    subtopics: [
      {
        title: '1. Destructuring, Rest & Spread',
        explanation:
          'Object and array destructuring extract nested values with defaults in one readable line. The rest operator (`...rest`) collects remaining items or props, whereas spread (`...items`) expands elements into arrays, objects, or call arguments.',
        codeTitle: 'Destructuring Props with Defaults & Rest Forwarding',
        codeLanguage: 'javascript',
        code: `function IconButton({ variant = 'primary', label, ...buttonProps }) {
  return { variant, label, rest: buttonProps };
}

const [first, ...others] = ['Java', 'React', 'SQL'];`,
      },
      {
        title: '2. ES Modules (ESM) & Tree Shaking',
        explanation:
          'Static `import` and `export` declarations let bundlers like Vite analyze dependency graphs at build time and eliminate unused exports (tree shaking), keeping production bundles lean compared to dynamic CommonJS `require()`.',
      },
    ],
    realWorldApplications: [
      'Composing reusable UI component wrappers (`...props`) and tree-shakable icon/utility libraries.',
    ],
    keyTakeaways: [
      'Default values during destructuring trigger only on `undefined`, not `null`.',
      'Named exports enable strict refactoring and reliable bundler tree shaking.',
    ],
    commonMistakes: [
      'Destructuring properties directly from nullable objects without fallback (`= {}`).',
    ],
    interviewRelevance: [
      'Spread vs rest differences, ESM vs CommonJS module loading, and optional chaining semantics.',
    ],
    practiceQuestions: [
      {
        id: 'js-es6-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between named exports and a default export in ES Modules?',
        answer: 'A module can have many named exports imported via `{ name }`, while it has at most one default export imported under any alias.',
        explanation:
          'Named exports enforce consistent symbol names across imports and help IDEs/bundlers refactor cleanly.',
      },
      {
        id: 'js-es6-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Merge two config objects deeply for one nested `limits` key using spread without overwriting sibling nested properties.',
        answer: 'Spread both outer objects and explicitly merge the nested `limits` property.',
        explanation:
          'A single top-level `{ ...a, ...b }` would replace `a.limits` entirely with `b.limits`.',
        solutionLanguage: 'javascript',
        solutionCode: `const merged = {
  ...defaults,
  ...overrides,
  limits: {
    ...defaults.limits,
    ...(overrides.limits ?? {}),
  },
};`,
      },
      {
        id: 'js-es6-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why are ES Module imports "live bindings" unlike CommonJS `require()` exports?',
        answer: 'ESM imports bind to the live exported variable reference in the exporting module rather than copying a snapshot value at load time.',
        explanation:
          'If an exported counter increments later in the module, importers reading that binding observe the updated value.',
      },
    ],
  },
  {
    id: 'js-dom-fundamentals',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 5,
    title: 'DOM Fundamentals',
    summary:
      'Understand the DOM tree, event bubbling/capturing, event delegation, preventDefault vs stopPropagation, and layout thrashing.',
    introduction:
      'Even when writing React, browsers still render, bubble events through, and repaint the real Document Object Model (DOM). Understanding DOM mechanics helps you solve focus management, portal events, and scrolling performance issues cleanly.',
    subtopics: [
      {
        title: '1. Event Capturing, Target & Bubbling',
        explanation:
          'Browser events travel down from window -> document -> parent elements during the Capture phase, hit `event.target`, and bubble back up to ancestors during the Bubble phase. `event.target` is the element clicked; `event.currentTarget` is the element whose listener is executing.',
      },
      {
        title: '2. Event Delegation & Layout Reflow',
        explanation:
          'Attaching one listener on a parent list instead of 500 child items saves memory and automatically covers newly added items (event delegation). Also avoid reading layout properties (offsetHeight) repeatedly inside write loops—batching reads before writes avoids expensive layout thrashing.',
        codeTitle: 'Event Delegation Using closest()',
        codeLanguage: 'javascript',
        code: `listEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  handleSelect(button.dataset.id);
});`,
      },
    ],
    realWorldApplications: [
      'Closing dropdowns on outside clicks, keyboard shortcuts, and accessible modal focus traps.',
    ],
    keyTakeaways: [
      '`preventDefault()` cancels browser default actions (like form submit navigation); `stopPropagation()` stops bubbling to parent handlers.',
      'Prefer `textContent` over `innerHTML` for untrusted strings to prevent XSS injection.',
    ],
    commonMistakes: [
      'Using `innerHTML` with user-supplied input, opening Cross-Site Scripting (XSS) holes.',
      'Confusing `event.target` with `event.currentTarget`.',
    ],
    interviewRelevance: [
      'Explaining event delegation, bubbling vs capturing, and XSS-safe DOM updates.',
    ],
    practiceQuestions: [
      {
        id: 'js-dom-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between `event.preventDefault()` and `event.stopPropagation()`?',
        answer: 'preventDefault() stops the browser’s native behavior (e.g. following a link or reloading on form submit); stopPropagation() stops the event from bubbling up to ancestor listeners.',
        explanation:
          'In React forms, you almost always want `e.preventDefault()`, while `e.stopPropagation()` is used sparingly (like a bookmark button inside a clickable card).',
      },
      {
        id: 'js-dom-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'You have a table with 1,000 rows each having a Delete button. How do you handle clicks efficiently in vanilla JS?',
        answer: 'Attach a single click listener on the parent `<tbody>` using event delegation and `event.target.closest("button")`.',
        explanation:
          'Delegation registers 1 listener instead of 1,000 and continues working when rows are added or sorted.',
      },
      {
        id: 'js-dom-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What causes layout thrashing in browsers, and how do you eliminate it?',
        answer: 'Interleaving DOM style writes with synchronous layout measurements (`offsetHeight`, `getBoundingClientRect()`) forces the browser to recalculate layout multiple times in one frame.',
        explanation:
          'Group all layout reads first, then perform all DOM writes together (or inside `requestAnimationFrame`).',
      },
    ],
  },
  {
    id: 'js-promises-async-await',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 6,
    title: 'Promises and Async/Await',
    summary:
      'Orchestrate asynchronous requests cleanly with Promise states, error propagation, Promise combinators, and AbortController.',
    introduction:
      'Web apps constantly wait on network APIs, timers, and storage. Promises and async/await make asynchronous control flow readable while letting you coordinate parallel requests, handle partial failures, and cancel obsolete work.',
    subtopics: [
      {
        title: '1. Promise States & async/await Sugar',
        explanation:
          'A Promise starts Pending and settles once to either Fulfilled (value) or Rejected (reason). An `async` function always returns a Promise; `await` suspends execution of that async function without blocking the main thread. Always wrap `await` inside try/catch when failures should be surfaced cleanly.',
      },
      {
        title: '2. Combinators: all, allSettled, race, any',
        explanation:
          'Awaiting independent requests sequentially wastes latency (`await a(); await b()`). Run independent work concurrently via `Promise.all([a(), b()])`. Use `allSettled` when partial failures should not abort sibling results, and `AbortController` to cancel superseded fetches.',
        table: {
          headers: ['Combinator', 'Resolves When', 'Rejects When'],
          rows: [
            ['Promise.all', 'All promises fulfill', 'First promise rejects (fail-fast)'],
            ['Promise.allSettled', 'All promises finish (fulfilled or rejected)', 'Never rejects'],
            ['Promise.race', 'First promise settles (win or fail)', 'First settled promise rejects'],
            ['Promise.any', 'First promise fulfills', 'All promises reject (AggregateError)'],
          ],
        },
        codeTitle: 'Parallel Fetch with Timeout / Cancellation',
        codeLanguage: 'javascript',
        code: `async function loadDashboard(userId, signal) {
  const [profile, interviews] = await Promise.all([
    fetch(\`/api/profile/\${userId}\`, { signal }).then((r) => r.json()),
    fetch(\`/api/interviews/\${userId}\`, { signal }).then((r) => r.json()),
  ]);
  return { profile, interviews };
}`,
      },
    ],
    realWorldApplications: [
      'Hydrating dashboard panels concurrently with Promise.all in DemoStateContext.',
      'Canceling stale search autocomplete requests on rapid keystrokes with AbortController.',
    ],
    keyTakeaways: [
      'Do not serialize independent `await` calls inside loops when `Promise.all` can run them concurrently.',
      '`fetch()` only rejects on network errors—HTTP 404/500 responses resolve with `response.ok === false`!',
    ],
    commonMistakes: [
      'Using `array.forEach(async (item) => ...)` — `forEach` does NOT await async callbacks!',
      'Forgetting to check `if (!response.ok)` after `await fetch(...)`.',
    ],
    interviewRelevance: [
      'Implementing Promise.all / retry-with-backoff from scratch and explaining all vs allSettled vs race.',
    ],
    practiceQuestions: [
      {
        id: 'js-prom-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does `fetch("/missing-url")` enter `.then()` instead of `.catch()` when the server returns HTTP 404?',
        answer: 'fetch() only rejects on network/abort failures; valid HTTP responses (including 4xx and 5xx) fulfill with `response.ok === false`.',
        explanation:
          'Always inspect `if (!response.ok)` and throw a custom error before parsing JSON.',
      },
      {
        id: 'js-prom-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Write an async helper `fetchWithRetry(fn, retries)` that retries transient failures cleanly with exponential delay.',
        answer: 'Loop up to `retries` attempts, catch errors, sleep `2 ** attempt * 100` ms, and rethrow on the final failure.',
        explanation:
          'Sequential retry loops with bounded exponential delay avoid hammering overloaded backends.',
        solutionLanguage: 'javascript',
        solutionCode: `async function retryAsync(task, maxAttempts = 3) {
  let lastError;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await task();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 150 * 2 ** attempt));
      }
    }
  }
  throw lastError;
}`,
      },
      {
        id: 'js-prom-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does `items.forEach(async (x) => await save(x))` finish before all `save` calls complete?',
        answer: 'Array.prototype.forEach ignores the Promise returned by the async callback and fires all iterations synchronously without awaiting them.',
        explanation:
          'Use `for (const x of items) await save(x)` for sequential execution or `await Promise.all(items.map(save))` for concurrent execution.',
      },
    ],
  },
  {
    id: 'js-event-loop',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 7,
    title: 'Event Loop',
    summary:
      'Trace the Call Stack, Web APIs, Microtask Queue (Promises), Macrotask Queue (timers/UI events), and rendering frames.',
    introduction:
      'JavaScript runs application code on one main thread yet handles thousands of concurrent network responses and UI interactions smoothly thanks to the Event Loop. Predicting execution order between synchronous code, Promises, and timers is a staple frontend interview test.',
    subtopics: [
      {
        title: '1. Call Stack, Microtasks & Macrotasks',
        explanation:
          'Synchronous frames execute immediately on the Call Stack until empty. Next, the Event Loop drains the ENTIRE Microtask Queue (Promise `.then/.catch/.finally`, `queueMicrotask`, `MutationObserver`)—including new microtasks queued during draining—before picking ONE Macrotask (like `setTimeout`, `setInterval`, or DOM click) and repeating.',
        diagram: `[Call Stack (Sync)] --> empty?
   └── YES --> [Drain ALL Microtasks: Promise.then, queueMicrotask]
                  └──> [Optional Browser Paint / rAF]
                         └──> [Pick 1 Macrotask: setTimeout, I/O] --> repeat`,
      },
      {
        title: '2. Long Tasks & Microtask Starvation',
        explanation:
          'If a heavy synchronous loop runs for 500ms on the Call Stack—or an infinite chain of recursive microtasks keeps enqueuing—the browser cannot paint frames or process button clicks, freezing the UI.',
        codeTitle: 'Classic Event Loop Ordering Puzzle',
        codeLanguage: 'javascript',
        code: `console.log('1: sync');
setTimeout(() => console.log('4: macrotask'), 0);
Promise.resolve().then(() => console.log('3: microtask'));
console.log('2: sync');
// Output: 1 -> 2 -> 3 -> 4`,
      },
    ],
    realWorldApplications: [
      'Chunking heavy client work or moving CPU loops to Web Workers so typing and animations stay at 60fps.',
    ],
    keyTakeaways: [
      'Microtasks (Promises) ALWAYS execute before the next Macrotask (`setTimeout(..., 0)`).',
      '`setTimeout(fn, 0)` specifies a minimum delay, not an exact timer—it still waits for synchronous code and all microtasks.',
    ],
    commonMistakes: [
      'Assuming `setTimeout(fn, 0)` executes before resolved `Promise.resolve().then(...)`.',
    ],
    interviewRelevance: [
      'Predicting exact `console.log` order in mixed `async/await` + `Promise` + `setTimeout` snippets.',
    ],
    practiceQuestions: [
      {
        id: 'js-el-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Does `setTimeout(fn, 100)` guarantee `fn` runs in exactly 100 milliseconds?',
        answer: 'No. 100ms is the minimum wait before queuing `fn` into the Macrotask Queue; it waits until the Call Stack and Microtask Queue are empty.',
        explanation:
          'If a 400ms synchronous calculation blocks the Call Stack, `fn` runs after ~400ms.',
      },
      {
        id: 'js-el-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'In `async function f() { console.log("A"); await null; console.log("B"); } f(); console.log("C");`, what is the log order?',
        answer: 'A, then C, then B.',
        explanation:
          'Everything before the first `await` runs synchronously ("A"). Everything after `await` resumes asynchronously as a microtask after synchronous "C".',
      },
      {
        id: 'js-el-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'What happens if a Promise `.then()` handler recursively schedules another `Promise.resolve().then(...)` indefinitely?',
        answer: 'Microtask starvation blocks Macrotasks and browser rendering forever, freezing the tab.',
        explanation:
          'Because the Event Loop empties the entire Microtask Queue before painting or picking a timer, endless microtasks starve the UI.',
      },
    ],
  },
  {
    id: 'react-fundamentals',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 8,
    title: 'React Fundamentals',
    summary:
      'Understand declarative UI, JSX compilation, Virtual DOM reconciliation, list keys, and pure rendering rules.',
    introduction:
      'React models UI as a pure function of state (`UI = f(state)`). Instead of mutating DOM nodes imperatively, you describe the desired interface in JSX and let React compute minimal DOM mutations during reconciliation.',
    subtopics: [
      {
        title: '1. Declarative Rendering, JSX & Virtual DOM',
        explanation:
          'JSX compiles to lightweight JavaScript element objects (`jsx(...)`). When state changes, React runs the Render phase to build a new element tree, diffs it against the previous Fiber tree (reconciliation), and applies minimal actual DOM updates in the Commit phase.',
      },
      {
        title: '2. Why Stable `key` Props Matter in Lists',
        explanation:
          'Keys tell React which item in a list corresponds to the same DOM node and component state across renders. Using array index as a key on dynamic lists where items can reorder, filter, or delete causes input values and focus to attach to the wrong item.',
        codeTitle: 'Correct Key Usage in Dynamic Lists',
        codeLanguage: 'tsx',
        code: `{questions.map((q) => (
  <QuestionCard key={q.id} question={q} />
))}`,
      },
    ],
    realWorldApplications: [
      'Building dynamic interview workspaces, filterable bookmark lists, and multi-entry resume forms.',
    ],
    keyTakeaways: [
      'Render functions must remain pure—no side effects, network calls, or mutating props during render.',
      'Keys must be unique among siblings and stable across renders (use database IDs, never Math.random()).',
    ],
    commonMistakes: [
      'Using `key={Math.random()}` (forces full unmount/remount every render) or index keys on editable/sortable lists.',
    ],
    interviewRelevance: [
      'How reconciliation and keys work, Render vs Commit phases, and why React avoids direct DOM manipulation.',
    ],
    practiceQuestions: [
      {
        id: 'react-fund-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why must React component names start with an uppercase letter (e.g. `<StatCard />`)?',
        answer: 'JSX treats lowercase tags (`<div />`) as built-in HTML elements and uppercase tags as React component references.',
        explanation:
          'Lowercase JSX compiles to string tag `"div"`, whereas uppercase JSX compiles to variable reference `StatCard`.',
      },
      {
        id: 'react-fund-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A user edits text inside row #1 of an array mapped with `key={index}`, then deletes row #0. Why does row #1’s text jump unexpectedly?',
        answer: 'Because index 0 and index 1 shifted, React reused row #0’s component instance for the new item at index 0.',
        explanation:
          'Using stable unique IDs (`key={item.id}`) ensures React removes row #0 and preserves row #1’s state accurately.',
      },
      {
        id: 'react-fund-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What is React Fiber, and how does splitting Render from Commit enable concurrent features?',
        answer: 'Fiber represents component work as interruptible linked units so React can pause or prioritize high-urgency UI updates before committing DOM changes.',
        explanation:
          'Keeping the Render phase pure and interruptible lets React keep typing responsive while deferring heavy background filtering (`useTransition`).',
      },
    ],
  },
  {
    id: 'react-components',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 9,
    title: 'Components',
    summary:
      'Design composable functional components, children slots, controlled vs uncontrolled inputs, and clean component boundaries.',
    introduction:
      'Well-structured components turn sprawling pages into reusable, testable building blocks. Composition via `children` and clear props keeps UI libraries flexible without massive boolean prop explosion.',
    subtopics: [
      {
        title: '1. Composition Over Prop Explosion',
        explanation:
          'Rather than passing 15 configuration props into a monolithic card, expose `children` or named slot props (`actions`, `leftIcon`) so parents render custom controls naturally while keeping layout consistent.',
      },
      {
        title: '2. Controlled vs Uncontrolled Inputs',
        explanation:
          'Controlled inputs store their current value in React state (`value={text}` + `onChange`), giving instant validation and derived word counts. Uncontrolled inputs leave state in the DOM read via `useRef`, useful when integrating non-React widgets or simple file inputs.',
        codeTitle: 'Composable Card with Slot Props',
        codeLanguage: 'tsx',
        code: `interface SectionPanelProps {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function SectionPanel({ title, actions, children }: SectionPanelProps) {
  return (
    <section className="rounded-2xl border p-5">
      <header className="flex items-center justify-between gap-3">
        <h2 className="font-bold">{title}</h2>
        {actions}
      </header>
      <div className="mt-4">{children}</div>
    </section>
  );
}`,
      },
    ],
    realWorldApplications: [
      'PrepForge AI shared primitives like `Button`, `SectionHeader`, `StatCard`, and `AppShell`.',
    ],
    keyTakeaways: [
      'Never define child components inside another component’s render body—it unmounts and loses state on every render!',
      'Controlled inputs provide single-source-of-truth validation.',
    ],
    commonMistakes: [
      'Defining `function InnerRow() {}` inside `ParentComponent`, wiping input focus on every keystroke.',
    ],
    interviewRelevance: [
      'Controlled vs uncontrolled forms, component composition patterns, and avoiding prop drilling.',
    ],
    practiceQuestions: [
      {
        id: 'react-cmp-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When would you choose a controlled input over an uncontrolled input?',
        answer: 'Choose controlled inputs when you need live validation, instant formatting, conditional disabling, or synchronized previews as the user types.',
        explanation:
          'Resume Builder and Practice answer boxes use controlled state so previews and word counters stay immediately in sync.',
      },
      {
        id: 'react-cmp-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'An `<input>` inside a subcomponent loses focus after every single keystroke. What is the most common React mistake causing this?',
        answer: 'Declaring the child component function inside the parent component’s render body.',
        explanation:
          'Each parent render creates a brand-new function identity, so React unmounts the old component tree and mounts a fresh `<input>`. Move the subcomponent to module top-level.',
      },
      {
        id: 'react-cmp-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does passing JSX as `children` prevent unnecessary re-renders of expensive subtrees?',
        answer: 'Elements passed as `children` are created by the grandparent, so state updates in the wrapper component keep the same `children` element reference.',
        explanation:
          'React skips reconciling unchanged `children` objects even when the wrapper re-renders.',
      },
    ],
  },
  {
    id: 'react-props-state',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 10,
    title: 'Props and State',
    summary:
      'Enforce one-way data flow, lift state appropriately, derive values cleanly without redundant state, and batch state updates.',
    introduction:
      'Props are read-only inputs flowing down from parent to child; state is private mutable snapshot memory owned by a component across renders. Knowing what NOT to put into state is just as important as knowing how to update it.',
    subtopics: [
      {
        title: '1. One-Way Data Flow & Lifting State Up',
        explanation:
          'Data flows downward via props and updates travel upward via callback props (`onSelectTemplate`). When two sibling components must stay synchronized (such as the Resume form and Resume live preview), lift state to their nearest common ancestor.',
      },
      {
        title: '2. Derived State Over Redundant State',
        explanation:
          'If a value can be computed directly from props or existing state (like filtered topics, average score, or word count), compute it during render rather than duplicating it into another `useState` synchronized via `useEffect`.',
        codeTitle: 'Functional Updater & Derived Calculation',
        codeLanguage: 'tsx',
        code: `// Safe functional update when next state depends on previous state
setQuestionIdx((prev) => prev + 1);

// Derive filtered list cleanly during render (no extra state!)
const visibleTopics = topics.filter((t) =>
  t.title.toLowerCase().includes(query.toLowerCase())
);`,
      },
    ],
    realWorldApplications: [
      'Managing multi-step mock interview state cleanly without out-of-sync summary counters.',
    ],
    keyTakeaways: [
      'Props are immutable inside the receiving component.',
      'React 18+ batches state updates automatically even inside async callbacks and timeouts.',
      'Use functional updates `setCount(c => c + 1)` whenever multiple updates or closures reference prior state.',
    ],
    commonMistakes: [
      'Duplicating `props.items` into `useState(props.items)` and wondering why parent updates do not reflect.',
      'Mutating state arrays/objects in place (`items.push(x); setItems(items)`).',
    ],
    interviewRelevance: [
      'Props vs state, lifting state up, derived state anti-patterns, and React batching.',
    ],
    practiceQuestions: [
      {
        id: 'react-ps-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does `items.push(newItem); setItems(items)` fail to trigger a re-render in React?',
        answer: 'React compares state using `Object.is`; passing the same mutated array reference looks unchanged.',
        explanation:
          'Always return a new reference: `setItems((prev) => [...prev, newItem])`.',
      },
      {
        id: 'react-ps-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'If a button handler calls `setCount(count + 1)` three times sequentially, what happens, and how do you fix it?',
        answer: 'All three read the same render snapshot `count`, increasing it by only 1; fix it with functional updates `setCount(c => c + 1)`.',
        explanation:
          'Functional updaters receive the latest queued state in sequence.',
        solutionLanguage: 'tsx',
        solutionCode: `function handleTripleIncrement() {
  setCount((c) => c + 1);
  setCount((c) => c + 1);
  setCount((c) => c + 1);
}`,
      },
      {
        id: 'react-ps-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'How can passing `key={userId}` cleanly reset a component’s internal form state without writing `useEffect` resets?',
        answer: 'Changing a component’s `key` instructs React to unmount the previous instance and mount a fresh one with clean initial state.',
        explanation:
          'This avoids cascading `useEffect` reset renders when switching selected profiles or records.',
      },
    ],
  },
  {
    id: 'react-hooks',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 11,
    title: 'Hooks',
    summary:
      'Follow the Rules of Hooks, understand useRef, useReducer, and build reusable custom hooks cleanly.',
    introduction:
      'Hooks let functional components tap into React state, refs, context, and lifecycle synchronization while enabling clean reuse of stateful logic via custom hooks (`useAuth`, `useDemoState`).',
    subtopics: [
      {
        title: '1. The Two Rules of Hooks',
        explanation:
          'Call hooks only at the top level of React components or custom hooks—never inside `if`, `for`, or nested callbacks—because React tracks hooks across renders by call order in an internal linked list on the Fiber node.',
      },
      {
        title: '2. useRef, useReducer & Custom Hooks',
        explanation:
          '`useRef` stores a mutable `.current` container that persists across renders WITHOUT triggering re-renders (great for DOM refs, timer IDs, or tracking one-time mount sync). `useReducer` consolidates complex multi-field state transitions cleanly. Custom hooks (`useDebounce`) package stateful logic for reuse while keeping each caller’s state independent.',
        codeTitle: 'Reusable Custom Hook: useDebouncedValue',
        codeLanguage: 'tsx',
        code: `export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}`,
      },
    ],
    realWorldApplications: [
      'Debouncing search filters, persisting preferences, and referencing DOM elements for focus.',
    ],
    keyTakeaways: [
      'Custom hooks share stateful logic, NOT shared state (each component calling `useToggle()` gets its own state).',
      'Updating `ref.current` does not schedule a re-render.',
    ],
    commonMistakes: [
      'Calling a hook conditionally after an early `if (loading) return null;` statement.',
    ],
    interviewRelevance: [
      'Why conditional hooks break React, `useRef` vs `useState`, and designing custom hooks.',
    ],
    practiceQuestions: [
      {
        id: 'react-hk-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When should you store a value in `useRef` instead of `useState`?',
        answer: 'Use `useRef` for mutable values that should persist across renders without triggering UI re-renders (DOM nodes, interval IDs, previous flags).',
        explanation:
          'Anything rendered visually on screen belongs in `useState` so React updates the DOM when it changes.',
      },
      {
        id: 'react-hk-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Why does React forbid calling `useState` inside an `if` block?',
        answer: 'React associates hook slots across renders by sequential call index; conditional calls shift indices and corrupt subsequent hooks.',
        explanation:
          'Put conditional logic inside the hook’s effect/handler instead of around the hook call.',
      },
      {
        id: 'react-hk-a1',
        difficulty: 'Advanced',
        kind: 'Coding',
        question: 'Design a `usePrevious<T>(value)` hook safely avoiding reading ref during render issues or explaining ref timing.',
        answer: 'Commit updates inside `useEffect` after render (or pass `useState` tuple for derived prev-comparison) depending on strict React Compiler rules.',
        explanation:
          'Updating `ref.current = value` inside `useEffect` ensures the returned value reflects the prior committed render cleanly.',
        solutionLanguage: 'tsx',
        solutionCode: `function usePrevious<T>(value: T): T | undefined {
  const [tuple, setTuple] = useState<{ prev: T | undefined; curr: T }>({
    prev: undefined,
    curr: value,
  });
  if (tuple.curr !== value) {
    setTuple({ prev: tuple.curr, curr: value });
  }
  return tuple.prev;
}`,
      },
    ],
  },
  {
    id: 'react-usestate-useeffect',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 12,
    title: 'useState and useEffect',
    summary:
      'Synchronize safely with external systems, handle dependency arrays honestly, cancel stale async effects, and avoid cascading renders.',
    introduction:
      '`useEffect` connects React components to external systems (network APIs, event listeners, timers, browser storage). Most React bugs stem from misusing `useEffect` for derived data or omitting cleanup functions.',
    subtopics: [
      {
        title: '1. Effect Timing, Dependencies & Cleanup',
        explanation:
          '`useEffect` runs AFTER the browser commits DOM updates. Return a cleanup function to unsubscribe listeners, clear timers, or abort in-flight fetches—React executes cleanup before running the next effect and on unmount. Never lie to the dependency array; fix infinite loops by moving inline functions inside the effect or stabilizing them.',
        codeTitle: 'Race-Free Async Fetch with Cleanup Flag / AbortController',
        codeLanguage: 'tsx',
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/topics?q=\${encodeURIComponent(query)}\`, { signal: controller.signal })
    .then((r) => r.json())
    .then((data) => setResults(data))
    .catch((err) => {
      if (err.name !== 'AbortError') setError('Failed to load');
    });
  return () => controller.abort();
}, [query]);`,
      },
      {
        title: '2. When You Do NOT Need useEffect',
        explanation:
          'Do not use `useEffect` to transform props into state, filter arrays, or respond to user button clicks (run click logic directly in event handlers!). Under React 18/19 StrictMode in development, React mounts -> cleans up -> remounts effects intentionally to expose missing cleanup bugs.',
      },
    ],
    realWorldApplications: [
      'Aborting stale HTTP requests when switching user IDs or filters rapidly.',
      'Syncing external subscriptions (`supabase.auth.onAuthStateChange`) with proper unsubscribe cleanup.',
    ],
    keyTakeaways: [
      'Every async fetch in `useEffect` needs cancellation (`AbortController` or `let active = true` flag) to prevent stale responses overwriting newer ones.',
      'StrictMode double-invokes effects only in development to help catch cleanup leaks.',
    ],
    commonMistakes: [
      'Omitting an `active` guard or `AbortController` in `useEffect`, causing race conditions when users navigate fast.',
      'Calling `setState` synchronously inside `useEffect` to compute values derivable during render.',
    ],
    interviewRelevance: [
      'Handling async race conditions in `useEffect`, StrictMode double execution, and dependency array pitfalls.',
    ],
    practiceQuestions: [
      {
        id: 'react-ue-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When does a `useEffect` cleanup function execute?',
        answer: 'Before the effect re-runs due to changed dependencies, and when the component unmounts.',
        explanation:
          'Cleaning up prior timers, listeners, or requests prevents memory leaks and duplicate subscriptions.',
      },
      {
        id: 'react-ue-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A user switches quickly from Profile A to Profile B, yet Profile A’s slower response arrives last and overwrites the screen. How do you fix it?',
        answer: 'Cancel the previous request with `AbortController` inside `useEffect` cleanup (or ignore results via an `active` boolean flag).',
        explanation:
          'Because cleanup runs before Profile B’s effect starts, Profile A’s request aborts or its callback ignores the response.',
      },
      {
        id: 'react-ue-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does React StrictMode mount, unmount, and remount components in development?',
        answer: 'To stress-test effects and verify that setup + cleanup pairs are idempotent and leak-free.',
        explanation:
          'Production builds mount once; any bug exposed by double-mounting indicates missing cleanup logic.',
      },
    ],
  },
  {
    id: 'react-context-api',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 13,
    title: 'Context API',
    summary:
      'Share global cross-cutting state (auth, theme, workspace) cleanly while avoiding unnecessary provider re-render cascades.',
    introduction:
      'Context solves prop drilling by making values accessible to any nested descendant without threading props through intermediate components. Understanding Context performance boundaries keeps large dashboards snappy.',
    subtopics: [
      {
        title: '1. Creating & Consuming Context Safely',
        explanation:
          'Create Context with `createContext<T | undefined>(undefined)` and wrap access in a custom hook (`useAuth()`, `useTheme()`) that throws a helpful developer error if called outside its Provider.',
      },
      {
        title: '2. Performance & Splitting Contexts',
        explanation:
          'Whenever a Provider’s `value` object reference changes, EVERY component calling `useContext(ThatContext)` re-renders. Split unrelated domains (`ThemeContext`, `AuthContext`, `DemoStateContext`), memoize provider values (`useMemo` / `useCallback`), or separate fast-changing values from stable dispatch actions.',
        codeTitle: 'Typed Context + Guarded Consumer Hook',
        codeLanguage: 'tsx',
        code: `const ThemeContext = createContext<{ theme: string; toggle: () => void } | undefined>(undefined);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}`,
      },
    ],
    realWorldApplications: [
      'AuthContext (Supabase user/session), ThemeContext (dark/light), and DemoStateContext in PrepForge AI.',
    ],
    keyTakeaways: [
      'Always wrap `useContext` in a custom hook (`useAuth`) for strict null-safety and clean ergonomics.',
      'Context is ideal for low-to-medium frequency global state (theme, auth, locale); avoid putting 60fps mouse coordinates in a top-level context.',
    ],
    commonMistakes: [
      'Putting all unrelated app state into one giant AppContext, triggering full-page re-renders on minor updates.',
    ],
    interviewRelevance: [
      'Context vs prop drilling, preventing context re-render storms, and Context vs external stores (Zustand/Redux).',
    ],
    practiceQuestions: [
      {
        id: 'react-ctx-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What problem does React Context solve?',
        answer: 'It eliminates prop drilling when deeply nested components need shared data like auth user, theme, or locale.',
        explanation:
          'Intermediate layout components no longer need to forward props they do not use.',
      },
      {
        id: 'react-ctx-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'Why does every consumer of `<AppContext.Provider value={{ user, toggleTheme }}>` re-render whenever the parent Provider renders?',
        answer: 'Passing a fresh object literal `{ user, toggleTheme }` creates a new reference on every render.',
        explanation:
          'Memoize the value with `useMemo(() => ({ user, toggleTheme }), [user, toggleTheme])` and stabilize callbacks with `useCallback`.',
      },
      {
        id: 'react-ctx-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does splitting `StateContext` and `DispatchContext` optimize Context performance?',
        answer: 'Action-only components (like buttons dispatching updates) subscribe only to stable `DispatchContext` and never re-render when `StateContext` updates.',
        explanation:
          'Because `dispatch` from `useReducer` has a stable identity forever, action dispatchers stay decoupled from state changes.',
      },
    ],
  },
  {
    id: 'react-router',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 14,
    title: 'React Router',
    summary:
      'Build client-side SPA navigation with BrowserRouter, Routes, query parameters, programmatic navigation, and ProtectedRoute guards.',
    introduction:
      'Single-Page Applications update views instantaneously without full browser page reloads using the History API. React Router maps URLs and query parameters declaratively to pages and route guards.',
    subtopics: [
      {
        title: '1. Routes, Link, useNavigate & URLSearchParams',
        explanation:
          'Always navigate internally using `<Link to="...">` or `useNavigate()` instead of `<a href>` so browser state and JS bundles stay mounted. Store shareable filter/selection state (like `/guides?topic=java-fundamentals` or `/history?id=123`) in `useSearchParams()` so URLs are bookmarkable and survive page refreshes.',
        codeTitle: 'Protected Route Guard & Search Params',
        codeLanguage: 'tsx',
        code: `export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}`,
      },
      {
        title: '2. SPA Hosting Rewrites (Vercel / Netlify)',
        explanation:
          'When a user refreshes `/practice` directly, the browser requests `/practice` from the web server. Hosting platforms must rewrite non-API routes back to `/index.html` (e.g., Vercel `vercel.json` excluding `/api/*`) so React Router handles the route cleanly instead of returning a server 404.',
      },
    ],
    realWorldApplications: [
      'Deep-linking directly to specific Learning Guides (`/guides?topic=...`) and Interview History records (`/history?id=...`).',
    ],
    keyTakeaways: [
      'Use `replace` on auth redirects so clicking browser Back does not bounce back into a protected route redirect loop.',
      'SPA deep links require server fallback rewrites to `index.html` (while excluding `/api/*`).',
    ],
    commonMistakes: [
      'Forgetting `vercel.json` SPA rewrites, causing 404 on browser refresh of `/practice` or `/guides`.',
    ],
    interviewRelevance: [
      'Client-side routing vs server routing, protected routes, and deep-link URL state.',
    ],
    practiceQuestions: [
      {
        id: 'react-rr-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why should internal navigation use `<Link to="/guides">` instead of `<a href="/guides">`?',
        answer: '`<Link>` intercepts clicks via the History API to update the view instantly without reloading the entire page or resetting in-memory React state.',
        explanation:
          'A standard `<a>` tag forces a fresh HTTP document download and re-initializes the JS bundle.',
      },
      {
        id: 'react-rr-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A deployed React app loads `/` fine, yet refreshing `/dashboard` returns a 404 Not Found page from the CDN. Why?',
        answer: 'The static host looks for a physical `/dashboard/index.html` file unless configured with an SPA fallback rewrite to `/index.html`.',
        explanation:
          'In `vercel.json`, rewrite `/((?!api/).*)` to `/index.html` so API endpoints still route to serverless functions.',
      },
      {
        id: 'react-rr-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does `ProtectedRoute` wait for `loading` to resolve before redirecting to `/auth`?',
        answer: 'On hard page refresh, Supabase/JWT session restoration is asynchronous; redirecting before loading finishes kicks signed-in users back to login.',
        explanation:
          'Preserving `state={{ from: location }}` also lets `/auth` send the user right back to their intended route after sign-in.',
      },
    ],
  },
  {
    id: 'react-api-integration',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 15,
    title: 'API Integration',
    summary:
      'Build typed client API wrappers, attach Bearer tokens, model loading/error/empty states cleanly, and protect server-side secrets.',
    introduction:
      'Frontend applications integrate with backend REST endpoints and BaaS platforms like Supabase. Clean API client boundaries centralize headers, authentication tokens, HTTP error parsing, and typed DTO contracts.',
    subtopics: [
      {
        title: '1. Typed Client Wrappers & Never Exposing Secrets',
        explanation:
          'Centralize `fetch` calls inside a dedicated client module (`src/lib/aiClient.ts`) rather than scattering URLs and headers across components. Browser bundles are completely public—never place third-party AI API keys or database service keys in `VITE_*` variables; proxy sensitive calls through server-side `/api/*` endpoints.',
        codeTitle: 'Authenticated Typed API Client Pattern',
        codeLanguage: 'ts',
        code: `export async function postJson<T>(url: string, body: unknown, token: string): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: \`Bearer \${token}\`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || \`HTTP \${res.status}\`);
  return data as T;
}`,
      },
      {
        title: '2. Explicit Loading, Error, Retry & Optimistic UI States',
        explanation:
          'Every network interaction has four distinct UI states: loading, error (with Retry), empty, and populated. Optimistic updates (like Bookmark toggles) update UI immediately while rolling back cleanly if the backend call fails.',
      },
    ],
    realWorldApplications: [
      'Calling `/api/ai/*` endpoints with Supabase Bearer JWTs and rolling back failed bookmark mutations.',
    ],
    keyTakeaways: [
      'Vite embeds every `VITE_*` variable into public JS bundles—keep private API keys strictly server-side.',
      'Handle HTTP error bodies, network offline errors, and JSON parse failures separately in API wrappers.',
    ],
    commonMistakes: [
      'Calling third-party paid AI APIs directly from `src/` React components and exposing API keys in DevTools.',
    ],
    interviewRelevance: [
      'Designing resilient fetch wrappers, optimistic UI rollback, token refresh, and secret protection.',
    ],
    practiceQuestions: [
      {
        id: 'react-api-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why must you never store an AI API key inside a `VITE_AI_API_KEY` environment variable?',
        answer: 'Vite inlines all `VITE_*` variables into the client JavaScript bundle, making them visible to anyone inspecting browser DevTools.',
        explanation:
          'Proxy requests through server-side routes (`/api/ai/*`) that attach server-only environment keys.',
      },
      {
        id: 'react-api-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'How do you implement an optimistic bookmark toggle safely when a database request might fail?',
        answer: 'Snapshot previous state, update local UI immediately, send the DB request, and restore the snapshot + show an error banner on failure.',
        explanation:
          'This gives instant feedback on reliable connections while preserving data integrity on failures.',
      },
      {
        id: 'react-api-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How do you prevent duplicate POST submissions when a user double-clicks a Submit button?',
        answer: 'Track an in-flight `isSubmitting` boolean (disabled button) or ref lock until the request settles, paired with server idempotency.',
        explanation:
          'Disabling the button immediately prevents accidental double-firing in the UI while server validation/keys guard network retries.',
      },
    ],
  },
  {
    id: 'react-performance',
    pathId: 'react-js',
    category: 'React & JavaScript',
    accent: 'blue',
    order: 16,
    title: 'Performance Optimization',
    summary:
      'Profile renders first, split bundles via lazy routes, stabilize references with useMemo/useCallback, and keep UI responsive with useTransition.',
    introduction:
      'Premature memoization adds noise without real gains, whereas targeted optimization eliminates lag in large lists, heavy charts, and slow initial page loads. Measure first using React DevTools Profiler, then optimize the real bottleneck.',
    subtopics: [
      {
        title: '1. State Colocation & Preventing Cascade Renders',
        explanation:
          'The cheapest optimization is keeping rapidly changing state (like a search input or hover tooltip) inside the smallest leaf component possible rather than high up in AppShell or a parent provider.',
      },
      {
        title: '2. Memoization (`React.memo`, `useMemo`, `useCallback`), Code Splitting & `useTransition`',
        explanation:
          'Use `React.memo` on heavy child components receiving stable props; stabilize expensive computations with `useMemo` and callback identities passed to memoized children with `useCallback`. Split rarely visited or heavy routes using `React.lazy(() => import(...))` + `<Suspense>` to shrink initial JS chunks, and virtualize lists exceeding hundreds of rows.',
        codeTitle: 'Route-Level Code Splitting with React.lazy',
        codeLanguage: 'tsx',
        code: `const CertifyPage = lazy(() =>
  import('./pages/CertifyPage').then((m) => ({ default: m.CertifyPage }))
);

<Suspense fallback={<PageSkeleton />}>
  <CertifyPage />
</Suspense>`,
      },
    ],
    realWorldApplications: [
      'Code-splitting heavy dashboard/analytics/PDF pages in Vite to reduce initial bundle size warnings.',
    ],
    keyTakeaways: [
      'Passing a fresh inline arrow function `onClick={() => ...}` or `{}` breaks `React.memo` unless stabilized.',
      'Code splitting (`React.lazy`) improves Time to Interactive on slower mobile networks.',
    ],
    commonMistakes: [
      'Wrapping every tiny button or string calculation in `useMemo` and `useCallback` blindly.',
      'Rendering 5,000 DOM rows at once instead of paginating or windowing/virtualizing.',
    ],
    interviewRelevance: [
      'When `useMemo` actually helps vs hurts, preventing re-renders without memo, and optimizing initial bundle load.',
    ],
    practiceQuestions: [
      {
        id: 'react-perf-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does wrapping a component in `React.memo` fail to skip re-renders if the parent passes `style={{ color: "red" }}` inline?',
        answer: 'An inline object literal creates a new object reference on every parent render, failing `React.memo`’s shallow prop comparison.',
        explanation:
          'Hoist constant objects outside the component or stabilize dynamic ones with `useMemo`.',
      },
      {
        id: 'react-perf-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'Your Vite build warns that the main JS bundle exceeds 700 kB. What is the cleanest React architectural fix?',
        answer: 'Route-level code splitting with `React.lazy` and `<Suspense>` (and Vite manual chunking if needed).',
        explanation:
          'Splitting routes ensures visitors on `/` only download landing code instead of all 14 dashboard/workspace pages upfront.',
      },
      {
        id: 'react-perf-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does `useTransition` keep an input snappy while filtering 10,000 items?',
        answer: 'It marks the heavy filtered-list state update as a low-priority interruptible transition while keeping input value state urgent.',
        explanation:
          'If the user types another character mid-render, React aborts the stale list render immediately instead of freezing the keystroke.',
      },
    ],
  },
]
