import type { LearningChapter } from './types'

export const JAVA_SPRING_BOOT_CHAPTERS: LearningChapter[] = [
  {
    id: 'java-fundamentals',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 1,
    title: 'Java Fundamentals',
    summary:
      'Master primitive types, wrapper classes, String immutability, operators, control flow, and pass-by-value semantics.',
    introduction:
      'Java is a statically typed, compiled object-oriented language designed around portability and predictable memory safety. Understanding how Java stores primitives versus object references, why Strings are immutable, and how arguments pass into methods forms the bedrock for every higher-level Java topic and backend framework.',
    subtopics: [
      {
        title: '1. Primitives vs Reference Types & Autoboxing',
        explanation:
          'Java separates 8 primitive types (byte, short, int, long, float, double, boolean, char) stored directly on the stack or inline inside objects from reference types stored as pointers to heap objects. Autoboxing converts primitives to wrapper classes (like int to Integer) automatically, which can silently allocate objects in hot loops or trigger NullPointerException when unboxing null.',
        table: {
          caption: 'Primitive vs Wrapper Comparison',
          headers: ['Aspect', 'Primitive (int)', 'Wrapper (Integer)'],
          rows: [
            ['Default Value (field)', '0', 'null'],
            ['Memory Location', 'Stack / inline field', 'Heap object + reference pointer'],
            ['Generics Support', 'Not allowed (use List<Integer>)', 'Supported in all collections'],
            ['Equality Check', '== compares raw numeric values', '== compares references; use .equals()'],
          ],
        },
      },
      {
        title: '2. String Pool & StringBuilder',
        explanation:
          'String objects in Java are immutable: once created, their backing character/byte array cannot be altered. String literals live in the String Constant Pool so identical literals share memory safely. When building strings inside loops, repeated concatenation with + allocates O(n^2) intermediate objects; StringBuilder mutates an internal resizable buffer in O(n) amortized time.',
        codeTitle: 'String Immutability, Interning & StringBuilder',
        codeLanguage: 'java',
        code: `String a = "prepforge";
String b = "prepforge";
String c = new String("prepforge");

System.out.println(a == b);       // true (same pooled literal)
System.out.println(a == c);       // false (new heap String instance)
System.out.println(a.equals(c));  // true (same character sequence)

StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 3; i++) {
    sb.append("Q").append(i).append(" ");
}
String result = sb.toString().trim();`,
      },
      {
        title: '3. Strict Pass-by-Value Semantics',
        explanation:
          'Java is strictly pass-by-value. For primitives, the method receives a copy of the number. For objects, the method receives a copy of the reference address—meaning mutating the object via that reference affects the caller, whereas reassigning the parameter variable itself does not mutate the caller reference.',
      },
    ],
    realWorldApplications: [
      'Using StringBuilder in log formatters, CSV exporters, and dynamic SQL builders to avoid GC pressure.',
      'Preferring primitive streams (IntStream, LongStream) or primitive arrays in latency-sensitive financial or telemetry pipelines.',
      'Leveraging immutable String keys safely in HashMap caches and multi-threaded configuration maps.',
    ],
    keyTakeaways: [
      'Always compare String and wrapper objects using .equals(), never == (Integer caching only covers -128..127).',
      'Strings are immutable for thread safety, security (class names/URLs), and hashCode caching.',
      'Java never passes objects by reference; it passes object references by value.',
    ],
    commonMistakes: [
      'Using == to compare boxed Integers above 127 or user-input Strings.',
      'Concatenating Strings with += inside large loops instead of StringBuilder.',
      'Assuming reassigning an object parameter inside a helper changes the variable in the caller.',
    ],
    interviewRelevance: [
      'Classic warmup questions: String vs StringBuilder vs StringBuffer, Integer cache (-128 to 127), and pass-by-value proof.',
      'Frequently tested when diagnosing memory leaks or NullPointerExceptions caused by unexpected unboxing.',
    ],
    practiceQuestions: [
      {
        id: 'java-fund-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does Integer.valueOf(100) == Integer.valueOf(100) return true, while Integer.valueOf(200) == Integer.valueOf(200) returns false?',
        answer: 'Java caches boxed Integer instances for values from -128 to 127.',
        explanation:
          'Integer.valueOf returns cached singleton objects for -128..127 so == happens to match references. Values outside that range create distinct heap objects, so == returns false while .equals() returns true.',
      },
      {
        id: 'java-fund-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Write a method that reverses the words of a sentence cleanly in O(n) time without creating quadratic intermediate String objects.',
        answer: 'Split trimmed tokens and assemble in reverse order using StringBuilder.',
        explanation:
          'Using StringBuilder appends each token once in linear O(n) total time and space rather than copying the growing prefix on every iteration.',
        solutionLanguage: 'java',
        solutionCode: `public static String reverseWords(String input) {
    if (input == null || input.isBlank()) return "";
    String[] parts = input.trim().split("\\\\s+");
    StringBuilder out = new StringBuilder();
    for (int i = parts.length - 1; i >= 0; i--) {
        out.append(parts[i]);
        if (i > 0) out.append(' ');
    }
    return out.toString();
}`,
      },
      {
        id: 'java-fund-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does compact Strings in Java 9+ optimize String memory, and why does String cache its hashCode?',
        answer: 'Compact Strings use byte[] with a 1-byte coder flag (LATIN1 vs UTF16), and String caches hashCode lazily because immutability guarantees it never changes.',
        explanation:
          'Before Java 9, every char took 2 bytes even for ASCII text, doubling heap usage. Compact Strings store ASCII as 1 byte per char when possible. Caching hashCode makes String ideal for HashMap keys since repeated lookups run in O(1) without recomputing the hash.',
      },
    ],
  },
  {
    id: 'java-oop',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 2,
    title: 'Object-Oriented Programming',
    summary:
      'Model domains cleanly with cohesive classes, SOLID principles, composition over inheritance, and clean boundaries.',
    introduction:
      'Object-Oriented Programming (OOP) organizes software around domain objects that bundle state and behavior while hiding internal details. In Java backend engineering, OOP directly governs how services, entities, DTOs, and domain models evolve without becoming brittle.',
    subtopics: [
      {
        title: '1. State, Behavior, Cohesion & Coupling',
        explanation:
          'Good OOP keeps high cohesion (a class has one focused responsibility) and low coupling (classes depend on narrow contracts rather than concrete internals). Avoid anemic models where data objects hold zero invariants while unrelated helpers mutate their fields everywhere.',
      },
      {
        title: '2. Composition Over Inheritance',
        explanation:
          'Inheritance creates tight compile-time coupling: changes in a base class ripple into every subclass. Composition delegates behavior to injected collaborators, allowing you to swap implementations at runtime and test components in isolation.',
        codeTitle: 'Composition Enables Flexible Strategy Swapping',
        codeLanguage: 'java',
        code: `public interface RetryPolicy {
    boolean shouldRetry(int attempt, RuntimeException ex);
}

public class PaymentClient {
    private final RetryPolicy retryPolicy; // HAS-A composition

    public PaymentClient(RetryPolicy retryPolicy) {
        this.retryPolicy = retryPolicy;
    }

    public void charge(int attempt) {
        try {
            // external gateway call
        } catch (RuntimeException ex) {
            if (!retryPolicy.shouldRetry(attempt, ex)) throw ex;
        }
    }
}`,
      },
      {
        title: '3. SOLID Principles in Practice',
        explanation:
          'Single Responsibility keeps services focused; Open/Closed lets new rules plug in via interfaces; Liskov Substitution ensures subtypes honor parent contracts; Interface Segregation splits bloated interfaces; Dependency Inversion makes high-level business logic depend on abstractions rather than low-level drivers.',
      },
    ],
    realWorldApplications: [
      'Designing payment gateways, notification senders, and discount engines with interchangeable strategy objects.',
      'Keeping Spring domain entities clean by enforcing invariants inside methods rather than scattered controllers.',
    ],
    keyTakeaways: [
      'Favor HAS-A composition over deep IS-A inheritance hierarchies.',
      'Protect class invariants at object boundaries rather than exposing raw setters for everything.',
      'SOLID principles optimize code for safe extension and easy unit testing.',
    ],
    commonMistakes: [
      'Using inheritance solely to reuse helper code when classes have no true IS-A relationship.',
      'Creating God classes that mix HTTP validation, business rules, and SQL queries.',
    ],
    interviewRelevance: [
      'Low-level design rounds (Parking Lot, Elevator, Splitwise) evaluate OOP modeling, SOLID, and composition choices.',
    ],
    practiceQuestions: [
      {
        id: 'java-oop-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between IS-A and HAS-A relationships in Java?',
        answer: 'IS-A models inheritance (extends/implements), while HAS-A models composition/aggregation via fields.',
        explanation:
          'A Car IS-A Vehicle, whereas a Car HAS-A Engine. Prefer HAS-A when behaviors vary independently or might need runtime swapping.',
      },
      {
        id: 'java-oop-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A ReportService currently uses if/else chains for PDF, CSV, and HTML export. How do you refactor it using Open/Closed Principle?',
        answer: 'Extract a ReportExporter interface and inject a Map or List of implementations.',
        explanation:
          'Adding XML export later requires adding a new class implementing ReportExporter without editing ReportService itself.',
      },
      {
        id: 'java-oop-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How does the classic Square-extends-Rectangle example violate the Liskov Substitution Principle?',
        answer: 'Setting width on a Square mutates height too, breaking callers that expect Rectangle setWidth and setHeight to stay independent.',
        explanation:
          'Subtypes must honor behavioral invariants assumed by callers of the base type. Making both implement an immutable Shape interface preserves LSP.',
      },
    ],
  },
  {
    id: 'java-classes-constructors',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 3,
    title: 'Classes, Objects, Constructors',
    summary:
      'Understand object lifecycle, constructor chaining, overloading, this/super keywords, records, and equals/hashCode contracts.',
    introduction:
      'Classes are blueprints defining fields, constructors, and methods; objects are runtime instances allocated on the heap. Constructors establish valid initial state so objects are never observed half-initialized.',
    subtopics: [
      {
        title: '1. Constructor Overloading, Chaining & Immutability',
        explanation:
          'Java provides a default no-arg constructor only when you declare zero constructors. Overloaded constructors can delegate to a canonical constructor via this(...), which must be the very first statement alongside super(...). Making fields final with no setters creates thread-safe immutable value objects.',
        codeTitle: 'Constructor Chaining & Java Record Alternative',
        codeLanguage: 'java',
        code: `public class UserAccount {
    private final String email;
    private final String role;

    public UserAccount(String email) {
        this(email, "CANDIDATE");
    }

    public UserAccount(String email, String role) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }
        this.email = email;
        this.role = role;
    }
}

// Java 17+ concise immutable data carrier:
public record CandidateDto(String email, String role) {}`,
      },
      {
        title: '2. Initialization Order & Static Members',
        explanation:
          'When a class loads, static fields and static initializer blocks run once in declaration order. When instantiating an object with new, superclass fields/blocks and constructor execute first, followed by subclass instance fields/blocks and constructor.',
      },
      {
        title: '3. The equals() and hashCode() Contract',
        explanation:
          'If a.equals(b) is true, a.hashCode() MUST equal b.hashCode(). Breaking this rule causes HashMap and HashSet to lose objects because lookup checks the hash bucket before calling equals().',
      },
    ],
    realWorldApplications: [
      'Validating API request DTOs inside compact record constructors.',
      'Using static factory methods (like List.of or LocalDate.parse) for clearer naming and instance caching.',
    ],
    keyTakeaways: [
      'Defining any custom constructor removes the compiler-generated default no-arg constructor.',
      'Always override hashCode() whenever overriding equals().',
      'Java records automatically generate final fields, equals(), hashCode(), and toString().',
    ],
    commonMistakes: [
      'Calling overridable non-final methods inside a constructor before subclass fields are initialized.',
      'Overriding equals() without overriding hashCode(), causing bugs in HashSet and HashMap.',
    ],
    interviewRelevance: [
      'Frequently asked: constructor chaining order, why constructors cannot be inherited or static, and equals/hashCode contract.',
    ],
    practiceQuestions: [
      {
        id: 'java-cc-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What happens if you define User(String name) and then call new User() without writing a no-arg constructor?',
        answer: 'Compilation fails because the compiler only generates a default no-arg constructor when no constructors exist.',
        explanation:
          'Frameworks like Jackson or JPA often need a no-arg constructor unless configured otherwise, so declare one explicitly if needed.',
      },
      {
        id: 'java-cc-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Implement an immutable Money value object with proper equals() and hashCode() handling currency and amount.',
        answer: 'Use final fields, defensive validation, and Objects.equals / Objects.hash.',
        explanation:
          'Comparing both amount and currency consistently ensures equal Money objects hash to the exact same bucket.',
        solutionLanguage: 'java',
        solutionCode: `import java.math.BigDecimal;
import java.util.Objects;

public final class Money {
    private final BigDecimal amount;
    private final String currency;

    public Money(BigDecimal amount, String currency) {
        this.amount = Objects.requireNonNull(amount);
        this.currency = Objects.requireNonNull(currency);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Money other)) return false;
        return amount.compareTo(other.amount) == 0 && currency.equals(other.currency);
    }

    @Override
    public int hashCode() {
        return Objects.hash(amount.stripTrailingZeros(), currency);
    }
}`,
      },
      {
        id: 'java-cc-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why should you avoid calling an overridable method from inside a superclass constructor?',
        answer: 'The subclass fields have not been initialized yet when the superclass constructor executes.',
        explanation:
          'If the subclass overrides that method and reads one of its own fields, it will observe null or 0 during superclass construction.',
      },
    ],
  },
  {
    id: 'java-four-pillars',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 4,
    title: 'Inheritance, Polymorphism, Abstraction, Encapsulation',
    summary:
      'Apply the four core OOP pillars accurately—including compile-time overloading vs runtime dynamic dispatch.',
    introduction:
      'The four pillars of OOP explain how complex systems hide complexity (abstraction), protect state (encapsulation), reuse shared contracts (inheritance), and swap behavior dynamically (polymorphism). Interviewers expect precise distinctions, especially around method binding and access modifiers.',
    subtopics: [
      {
        title: '1. Encapsulation & Abstraction',
        explanation:
          'Encapsulation bundles fields and methods while restricting direct field access via private/protected modifiers and exposing controlled operations. Abstraction hides implementation mechanics behind clean public contracts so callers focus on what an object does rather than how.',
      },
      {
        title: '2. Inheritance & Runtime Polymorphism (Dynamic Dispatch)',
        explanation:
          'Compile-time polymorphism (method overloading) resolves at compile time using parameter types/counts on the declared reference type. Runtime polymorphism (method overriding) resolves at runtime using the actual object type on the heap via the JVM vtable—except private, static, and final methods, which bind statically.',
        codeTitle: 'Overloading vs Runtime Overriding',
        codeLanguage: 'java',
        code: `class Notifier {
    void send(String msg) { System.out.println("Base: " + msg); }
    static void info() { System.out.println("Static Base"); }
}

class EmailNotifier extends Notifier {
    @Override
    void send(String msg) { System.out.println("Email: " + msg); }
    static void info() { System.out.println("Static Email"); } // method hiding, NOT overriding
}

Notifier n = new EmailNotifier();
n.send("Hi"); // Runtime dispatch -> "Email: Hi"
n.info();     // Static binding   -> "Static Base"`,
      },
      {
        title: '3. Access Modifiers & Sealed Hierarchies',
        explanation:
          'Java provides private, package-private (default), protected, and public visibility. Since Java 17, sealed classes/interfaces restrict which subtypes may extend or implement a contract, enabling exhaustive pattern matching.',
        table: {
          headers: ['Modifier', 'Same Class', 'Same Package', 'Subclass (Other Pkg)', 'World'],
          rows: [
            ['private', 'Yes', 'No', 'No', 'No'],
            ['package-private', 'Yes', 'Yes', 'No', 'No'],
            ['protected', 'Yes', 'Yes', 'Yes', 'No'],
            ['public', 'Yes', 'Yes', 'Yes', 'Yes'],
          ],
        },
      },
    ],
    realWorldApplications: [
      'Polymorphic Spring beans implementing PaymentProcessor or NotificationSender selected at runtime.',
      'Encapsulating account balance mutations inside deposit/withdraw methods with balance invariant checks.',
    ],
    keyTakeaways: [
      'Static and private methods are hidden, not overridden—they resolve by declared reference type.',
      'Covariant return types allow an overriding method to return a narrower subtype.',
      'Encapsulation protects invariants; returning mutable collections directly from getters breaks it unless wrapped defensively.',
    ],
    commonMistakes: [
      'Thinking static methods participate in runtime polymorphism.',
      'Returning an internal mutable List directly from a getter instead of List.copyOf(items).',
    ],
    interviewRelevance: [
      'Overloading vs overriding rules (return type, exceptions, access modifiers) and defensive copying.',
    ],
    practiceQuestions: [
      {
        id: 'java-4p-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Can you override a method and make its visibility narrower (e.g., public in parent to private in child)?',
        answer: 'No. Overriding methods may widen visibility (protected to public) but never narrow it.',
        explanation:
          'Any caller holding a parent reference expects to call that method; narrowing access would break substitutability.',
      },
      {
        id: 'java-4p-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Why does returning a private List field directly from a getter weaken encapsulation?',
        answer: 'Callers can mutate the returned list (e.g., list.clear()) outside the owning class without validation.',
        explanation:
          'Wrap internal collections with Collections.unmodifiableList(...) or List.copyOf(...) when returning them from getters.',
      },
      {
        id: 'java-4p-a1',
        difficulty: 'Advanced',
        kind: 'Conceptual',
        question: 'How does the JVM resolve overloaded vs overridden methods when both inheritance and overloading exist?',
        answer: 'Method signature selection (overload) happens at compile time using declared parameter types; exact override implementation is chosen at runtime from the receiver object.',
        explanation:
          'First the compiler fixes the method descriptor based on static types; then invokevirtual dispatches dynamically only for that descriptor on the runtime receiver class.',
      },
    ],
  },
  {
    id: 'java-interfaces-abstract',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 5,
    title: 'Interfaces and Abstract Classes',
    summary:
      'Choose between contracts and shared skeletal implementations, including Java 8+ default, static, and private interface methods.',
    introduction:
      'Both interfaces and abstract classes express abstraction, yet they serve distinct architectural roles. Knowing when to define a capability contract with an interface versus sharing state and template logic in an abstract class is a frequent Java design interview question.',
    subtopics: [
      {
        title: '1. Core Differences & Multiple Inheritance',
        explanation:
          'A class can extend only one abstract class (single inheritance of state) but can implement multiple interfaces. Abstract classes can declare mutable instance fields, constructors, and protected helpers; interfaces can only hold public static final constants and define behavioral contracts.',
        table: {
          headers: ['Feature', 'Interface', 'Abstract Class'],
          rows: [
            ['Multiple Inheritance', 'Yes (implements A, B)', 'No (extends single class)'],
            ['Instance State / Fields', 'No (constants only)', 'Yes (any visibility)'],
            ['Constructors', 'No', 'Yes (invoked via super())'],
            ['Default / Concrete Methods', 'default, static, private (Java 8/9+)', 'Any concrete or abstract methods'],
          ],
        },
      },
      {
        title: '2. Default Methods & Diamond Resolution',
        explanation:
          'Java 8 introduced default methods so interfaces (like Collection.stream()) could evolve without breaking existing implementations. If two interfaces provide conflicting default methods, the implementing class must explicitly override the method and can disambiguate with InterfaceName.super.method().',
        codeTitle: 'Resolving Default Method Conflicts',
        codeLanguage: 'java',
        code: `interface Auditable {
    default String tag() { return "AUDIT"; }
}
interface Cacheable {
    default String tag() { return "CACHE"; }
}

public class OrderRecord implements Auditable, Cacheable {
    @Override
    public String tag() {
        return Auditable.super.tag() + "+" + Cacheable.super.tag();
    }
}`,
      },
    ],
    realWorldApplications: [
      'Spring Data repositories (CrudRepository, JpaRepository) use interfaces implemented dynamically at runtime.',
      'Java FunctionalInterfaces (Predicate, Function, Comparator) power lambdas and streams.',
    ],
    keyTakeaways: [
      'Use interfaces to define capabilities ("can serialize", "is comparable") across unrelated classes.',
      'Use abstract classes when closely related subclasses share mutable state or a Template Method skeleton.',
      'A @FunctionalInterface has exactly one abstract method (ignoring default/static/Object methods).',
    ],
    commonMistakes: [
      'Putting state-dependent behavior into interfaces or creating deep abstract class hierarchies for unrelated types.',
    ],
    interviewRelevance: [
      'Nearly universal Java screening question: abstract class vs interface in Java 8+, plus diamond conflict rules.',
    ],
    practiceQuestions: [
      {
        id: 'java-ia-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does an abstract class still have a constructor even though you cannot instantiate it with new?',
        answer: 'Subclasses call the abstract class constructor via super() to initialize inherited fields.',
        explanation:
          'Although abstract classes cannot be instantiated directly, their state initialization still runs when concrete subclasses are constructed.',
      },
      {
        id: 'java-ia-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'If a class extends BaseClass (which defines concrete foo()) and implements MyInterface (which defines default foo()), which implementation wins?',
        answer: 'BaseClass wins ("class wins" rule).',
        explanation:
          'Java resolves conflicts by giving superclass concrete methods priority over interface default methods to preserve backward compatibility.',
      },
      {
        id: 'java-ia-a1',
        difficulty: 'Advanced',
        kind: 'Conceptual',
        question: 'How does private methods inside interfaces (Java 9+) improve API design?',
        answer: 'They let multiple default methods share helper logic without exposing those helpers as part of the public contract.',
        explanation:
          'Before Java 9, shared logic among default methods had to be public or duplicated; private interface methods restore clean encapsulation.',
      },
    ],
  },
  {
    id: 'java-collections',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 6,
    title: 'Collections Framework',
    summary:
      'Pick optimal data structures across List, Set, Queue, and Map implementations and understand HashMap internals and concurrent collections.',
    introduction:
      'The Java Collections Framework provides reusable data structures and algorithms. Selecting the right collection—and knowing how HashMap, TreeMap, ArrayList, and ConcurrentHashMap work under the hood—prevents performance bottlenecks and concurrency bugs.',
    subtopics: [
      {
        title: '1. List, Set, Queue & Map Trade-Offs',
        explanation:
          'ArrayList backs elements with a contiguous array (O(1) random access, amortized O(1) append, O(n) middle insert). LinkedList uses doubly-linked nodes (poor CPU cache locality; ArrayDeque is nearly always faster for stacks/queues). HashSet/HashMap give O(1) average lookup using hashing, LinkedHashMap preserves insertion/access order, and TreeMap maintains sorted keys in a Red-Black tree in O(log n).',
        table: {
          headers: ['Collection', 'Ordering', 'Null Keys/Values', 'Lookup Time'],
          rows: [
            ['ArrayList', 'Insertion index', 'Allows nulls', 'O(1) by index, O(n) search'],
            ['ArrayDeque', 'FIFO / LIFO', 'No nulls allowed', 'O(1) ends'],
            ['HashMap', 'Unordered', '1 null key, many null values', 'O(1) avg, O(log n) binned worst'],
            ['LinkedHashMap', 'Insertion or LRU access', '1 null key', 'O(1) avg'],
            ['TreeMap', 'Sorted (Comparable)', 'No null keys', 'O(log n)'],
          ],
        },
      },
      {
        title: '2. HashMap Internals & Java 8 Treeification',
        explanation:
          'HashMap hashes keys, mixes upper bits into lower bits, and maps to bucket index (n - 1) & hash where capacity n is a power of two. Collisions chain in a linked list; in Java 8+, when a single bucket reaches 8 nodes (and table length >= 64), it converts into a balanced Red-Black Tree so worst-case lookups degrade to O(log n) rather than O(n).',
        codeTitle: 'LRU Cache in 10 Lines via LinkedHashMap',
        codeLanguage: 'java',
        code: `Map<Integer, String> lru = new LinkedHashMap<>(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry<Integer, String> eldest) {
        return size() > 100;
    }
};`,
      },
      {
        title: '3. Fail-Fast Iterators vs ConcurrentHashMap',
        explanation:
          'Modifying a standard ArrayList or HashMap structurally while iterating with for-each throws ConcurrentModificationException because modCount mismatches. ConcurrentHashMap avoids global locking by using CAS for empty buckets and per-bin synchronized locks on head nodes, and provides fail-safe weakly consistent iterators without allowing null keys.',
      },
    ],
    realWorldApplications: [
      'Using ConcurrentHashMap + computeIfAbsent for thread-safe in-memory rate-limiters and caches.',
      'Choosing ArrayDeque over legacy Stack or LinkedList for BFS/DFS queues.',
    ],
    keyTakeaways: [
      'Prefer ArrayDeque over Stack/LinkedList and List.of/Map.of for small immutable configs.',
      'Mutable keys inside HashMap break retrieval if a field used in hashCode() changes after insertion.',
      'Always use Iterator.remove() or removeIf() when removing elements during iteration.',
    ],
    commonMistakes: [
      'Removing items inside an enhanced for-loop, causing ConcurrentModificationException.',
      'Using mutable objects as HashMap keys.',
    ],
    interviewRelevance: [
      'HashMap internal working (hashing, load factor 0.75, resizing, treeification) and ConcurrentHashMap are top Java interview favorites.',
    ],
    practiceQuestions: [
      {
        id: 'java-col-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When should you prefer ArrayList over LinkedList?',
        answer: 'Almost always—for random access, iteration, and appending—due to contiguous memory and CPU cache locality.',
        explanation:
          'LinkedList carries two extra pointer references per node and causes frequent cache misses; even for queues, ArrayDeque outperforms LinkedList.',
      },
      {
        id: 'java-col-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Group a list of words into anagram buckets cleanly using Java Collections.',
        answer: 'Sort each word’s characters as the canonical HashMap key and group with computeIfAbsent.',
        explanation:
          'Two strings are anagrams if and only if their sorted character arrays are identical.',
        solutionLanguage: 'java',
        solutionCode: `public static List<List<String>> groupAnagrams(List<String> words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String word : words) {
        char[] chars = word.toCharArray();
        Arrays.sort(chars);
        String key = new String(chars);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(word);
    }
    return new ArrayList<>(groups.values());
}`,
      },
      {
        id: 'java-col-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does ConcurrentHashMap disallow null keys and null values while HashMap allows them?',
        answer: 'In concurrent maps, map.get(k) returning null would be ambiguous between "key absent" and "key mapped to null", because containsKey() + get() is not atomic.',
        explanation:
          'Single-threaded HashMap callers can disambiguate using containsKey(), which fails under concurrent modification by other threads.',
      },
    ],
  },
  {
    id: 'java-exceptions',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 7,
    title: 'Exception Handling',
    summary:
      'Distinguish checked vs unchecked exceptions, try-with-resources, custom domain exceptions, and clean error propagation.',
    introduction:
      'Exceptions allow Java programs to separate normal control flow from error recovery cleanly. Designing clear exception boundaries prevents silent failures, resource leaks, and cryptic HTTP 500 responses in Spring Boot APIs.',
    subtopics: [
      {
        title: '1. Throwable Hierarchy: Error, Checked & Unchecked',
        explanation:
          'Throwable splits into Error (JVM-level failures like OutOfMemoryError that apps generally cannot recover from) and Exception. Checked exceptions (extending Exception directly, e.g., IOException) force callers to handle or declare throws. Unchecked exceptions (extending RuntimeException, e.g., IllegalArgumentException) represent programming or domain state errors and propagate cleanly without polluting method signatures.',
        diagram: `Throwable
 ├── Error (OutOfMemoryError, StackOverflowError) -> Do not catch normally
 └── Exception
      ├── Checked (IOException, SQLException) -> Compiler enforces handle/declare
      └── RuntimeException (Unchecked: NPE, IllegalArgumentException)`,
      },
      {
        title: '2. Try-With-Resources & Suppressed Exceptions',
        explanation:
          'Any class implementing AutoCloseable works inside try (...) so streams, database connections, and locks close deterministically even when exceptions occur. Unlike manual try/finally blocks, try-with-resources preserves the primary exception and attaches any closing exception as suppressed.',
        codeTitle: 'Try-With-Resources & Custom Domain Exception',
        codeLanguage: 'java',
        code: `public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}

try (BufferedReader reader = Files.newBufferedReader(path)) {
    return reader.readLine();
}`,
      },
    ],
    realWorldApplications: [
      'Mapping domain RuntimeExceptions to clean JSON HTTP 404/409/400 responses via @RestControllerAdvice in Spring Boot.',
      'Wrapping JDBC/HTTP sockets in try-with-resources to eliminate connection pool exhaustion.',
    ],
    keyTakeaways: [
      'Never swallow exceptions with empty catch blocks; log context or wrap with cause: new AppException("...", ex).',
      'Spring @Transactional rolls back by default on unchecked RuntimeExceptions, not checked Exceptions unless rollbackFor is configured.',
      'Avoid placing return statements inside finally blocks—it silently suppresses thrown exceptions.',
    ],
    commonMistakes: [
      'Catching broad Exception or Throwable everywhere and hiding bugs.',
      'Losing the original root cause stack trace when rethrowing custom exceptions.',
    ],
    interviewRelevance: [
      'Checked vs unchecked rules, try-with-resources behavior, and Spring @Transactional rollback behavior.',
    ],
    practiceQuestions: [
      {
        id: 'java-exc-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between throw and throws in Java?',
        answer: 'throw explicitly raises an exception instance inside code, while throws declares exceptions a method may propagate in its signature.',
        explanation:
          'For example, void readFile() throws IOException declares capability, while throw new IllegalArgumentException() triggers the exception.',
      },
      {
        id: 'java-exc-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'If both the try block and AutoCloseable.close() throw exceptions inside try-with-resources, which one reaches the caller?',
        answer: 'The try block exception is thrown, and the close() exception is attached via getSuppressed().',
        explanation:
          'Traditional try-finally overwrote the original try exception with the finally exception; try-with-resources preserves root failure diagnostics.',
      },
      {
        id: 'java-exc-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What happens if a method throws an exception in try AND executes return 42 inside finally?',
        answer: 'The pending exception is discarded and the method returns 42.',
        explanation:
          'A return inside finally overrides abrupt completion (including thrown exceptions), making it a dangerous anti-pattern.',
      },
    ],
  },
  {
    id: 'java-generics',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 8,
    title: 'Generics',
    summary:
      'Write type-safe reusable APIs with type parameters, bounded wildcards (PECS), and understand type erasure.',
    introduction:
      'Generics let classes and methods parameterize over types so bugs are caught at compile time instead of ClassCastException at runtime. Mastering variance with wildcards unlocks clean API design across libraries and collections.',
    subtopics: [
      {
        title: '1. Generic Classes, Methods & Bounded Type Parameters',
        explanation:
          'Generic containers like ApiResponse<T> enforce type safety without casting. You can constrain type arguments using upper bounds like <T extends Comparable<T>> so the implementation can safely invoke compareTo.',
        codeTitle: 'Generic ApiResponse & Bounded Utility Method',
        codeLanguage: 'java',
        code: `public record ApiResponse<T>(boolean ok, T data, String error) {}

public static <T extends Comparable<T>> T maxOf(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}`,
      },
      {
        title: '2. Wildcards & PECS (Producer Extends, Consumer Super)',
        explanation:
          'Generics in Java are invariant: List<Integer> is NOT a subtype of List<Number>. Wildcards restore flexibility safely: use ? extends T when reading/producing T values, and ? super T when writing/consuming T values (for example Collections.copy(dest<? super T>, src<? extends T>)).',
      },
      {
        title: '3. Type Erasure Implications',
        explanation:
          'The Java compiler enforces generics during compilation and then erases type parameters to Object (or their upper bound) in bytecode for backward compatibility. Therefore, you cannot write new T(), check instanceof List<String>, or create generic arrays like new T[10].',
      },
    ],
    realWorldApplications: [
      'Spring ResponseEntity<T>, Optional<T>, and JpaRepository<Entity, ID>.',
      'Writing generic pagination wrappers PageResult<T> shared across microservices.',
    ],
    keyTakeaways: [
      'Use PECS: Producer Extends (? extends T), Consumer Super (? super T).',
      'Because of type erasure, runtime objects do not know their generic type argument unless passed a Class<T> token.',
    ],
    commonMistakes: [
      'Using raw types (List list) in modern code, bypassing compile-time checks.',
      'Assuming List<Dog> can be assigned to List<Animal> (invariant, unlike Java arrays).',
    ],
    interviewRelevance: [
      'Explaining why List<Integer> is not a List<Number>, PECS examples, and limitations of type erasure.',
    ],
    practiceQuestions: [
      {
        id: 'java-gen-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does List<Number> nums = new ArrayList<Integer>() fail to compile?',
        answer: 'Java generics are invariant to protect type safety.',
        explanation:
          'If allowed, you could call nums.add(3.14) (a Double) into an ArrayList<Integer>, corrupting the list at runtime.',
      },
      {
        id: 'java-gen-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Write a generic method sumNumbers that accepts List<Integer>, List<Double>, or List<Number> and returns their sum as double.',
        answer: 'Use an upper-bounded wildcard List<? extends Number>.',
        explanation:
          'Because the method only reads (produces) Number items, ? extends Number accepts any List of Number subtypes safely.',
        solutionLanguage: 'java',
        solutionCode: `public static double sumNumbers(List<? extends Number> numbers) {
    double total = 0.0;
    for (Number n : numbers) {
        total += n.doubleValue();
    }
    return total;
}`,
      },
      {
        id: 'java-gen-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How do frameworks like Jackson deserialize JSON into List<User> despite Java type erasure?',
        answer: 'They capture the generic signature from anonymous subclasses via TypeReference<List<User>> using reflection.',
        explanation:
          'While instances erase T, metadata on subclasses (class MyRef extends TypeReference<List<User>>) retains ParameterizedType info in bytecode.',
      },
    ],
  },
  {
    id: 'java-8-plus',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 9,
    title: 'Java 8+ Features',
    summary:
      'Adopt Optional, java.time API, Records, Switch expressions, Text Blocks, Sealed classes, and Virtual Threads (Java 21).',
    introduction:
      'Modern Java (Java 8 through Java 21 LTS) transformed the language from verbose boilerplate into a concise, expressive, cloud-native runtime. Knowing both Java 8 staples and Java 17/21 LTS improvements signals up-to-date engineering maturity.',
    subtopics: [
      {
        title: '1. Optional & Modern Date/Time (java.time)',
        explanation:
          'Optional<T> makes absent return values explicit in APIs instead of returning raw null. Use orElseGet(supplier) for lazy fallbacks instead of orElse(eagerCall). Replace mutable legacy Date/Calendar with immutable thread-safe Instant, LocalDate, and ZonedDateTime.',
      },
      {
        title: '2. Java 17 & 21 LTS: Records, Switch Expressions & Virtual Threads',
        explanation:
          'Records model immutable DTOs concisely. Sealed classes restrict inheritance hierarchies for exhaustive switch pattern matching. Text blocks simplify embedded JSON/SQL strings. In Java 21, Virtual Threads (Project Loom) allow thousands of lightweight blocking I/O tasks to share a small pool of OS carrier threads cleanly.',
        codeTitle: 'Modern Java 17/21 Idioms',
        codeLanguage: 'java',
        code: `public sealed interface PaymentEvent permits CardPaid, Refunded {}
public record CardPaid(String txId, long cents) implements PaymentEvent {}
public record Refunded(String txId) implements PaymentEvent {}

String summary = switch (event) {
    case CardPaid(var id, var cents) -> "Paid %d (%s)".formatted(cents, id);
    case Refunded(var id) -> "Refunded " + id;
};`,
      },
    ],
    realWorldApplications: [
      'Returning Optional<User> from Spring Data repository queries.',
      'Enabling spring.threads.virtual.enabled=true in Spring Boot 3.2+ on Java 21 for high-concurrency REST/DB services.',
    ],
    keyTakeaways: [
      'Avoid using Optional for class fields or method parameters—reserve it for return types.',
      'Prefer orElseGet() over orElse() when the fallback computes or queries something.',
      'Virtual threads shine for I/O-bound workloads, not CPU-bound number crunching.',
    ],
    commonMistakes: [
      'Calling optional.get() directly without checking or using orElseThrow().',
      'Calling optional.orElse(createDefault()) and triggering createDefault() even when the Optional is present.',
    ],
    interviewRelevance: [
      'Optional best practices (orElse vs orElseGet), Records vs Lombok/classes, and Java 21 Virtual Threads.',
    ],
    practiceQuestions: [
      {
        id: 'java-8p-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why should Optional.orElseGet(() -> fallback()) be preferred over Optional.orElse(fallback())?',
        answer: 'orElse evaluates its argument eagerly even when the Optional has a value; orElseGet runs lazily only when empty.',
        explanation:
          'If fallback() hits a database or allocates expensive objects, orElse wastes work on every non-empty call.',
      },
      {
        id: 'java-8p-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Can a Java record extend an abstract class or add mutable instance fields?',
        answer: 'No. Records implicitly extend java.lang.Record, are implicitly final, and cannot declare non-static mutable fields.',
        explanation:
          'Records CAN implement interfaces, define static members, and declare validation logic inside compact constructors.',
      },
      {
        id: 'java-8p-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'Why did synchronized blocks cause "pinning" on early Java 21 Virtual Threads, and how should you avoid it?',
        answer: 'Entering synchronized pinned the virtual thread to its OS carrier thread during blocking I/O; using ReentrantLock avoids pinning (also improved in Java 24).',
        explanation:
          'Virtual threads unmount cleanly during blocking operations when using java.util.concurrent locks like ReentrantLock.',
      },
    ],
  },
  {
    id: 'java-streams-lambdas',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 10,
    title: 'Streams and Lambda Expressions',
    summary:
      'Build declarative data pipelines using functional interfaces, lazy intermediate operations, Collectors, and parallel stream caveats.',
    introduction:
      'Lambda expressions bring concise functional style to Java, while the Streams API replaces nested imperative loops with composable pipelines. Understanding lazy evaluation, statelessness, and Collector operations is tested in both coding exercises and architecture reviews.',
    subtopics: [
      {
        title: '1. Functional Interfaces & Method References',
        explanation:
          'A lambda implements a single abstract method interface such as Predicate<T>, Function<T,R>, Consumer<T>, or Supplier<T>. Captured local variables inside lambdas must be final or effectively final because lambdas capture variable values rather than mutable stack slots.',
      },
      {
        title: '2. Lazy Intermediate vs Terminal Operations',
        explanation:
          'Intermediate operations (filter, map, flatMap, distinct, sorted) build a pipeline lazily and execute nothing until a terminal operation (toList, collect, reduce, anyMatch, count) runs. map transforms one element to one element; flatMap flattens nested streams into a single stream.',
        codeTitle: 'Grouping, Mapping & Summarizing with Collectors',
        codeLanguage: 'java',
        code: `Map<String, Double> avgScoreByTrack = submissions.stream()
    .filter(s -> s.score() > 0)
    .collect(Collectors.groupingBy(
        Submission::track,
        Collectors.averagingInt(Submission::score)
    ));`,
      },
    ],
    realWorldApplications: [
      'Aggregating API DTOs, grouping database rows in memory, and transforming paginated collections.',
    ],
    keyTakeaways: [
      'A Stream can be consumed only once; reusing it throws IllegalStateException.',
      'Avoid side effects (mutating external lists) inside stream lambdas—collect into a result container instead.',
      'Do not blindly use parallelStream() for small collections or blocking I/O (it shares the common ForkJoinPool).',
    ],
    commonMistakes: [
      'Confusing map (1-to-1) with flatMap (1-to-many flattening).',
      'Blocking inside parallelStream(), starving other ForkJoinPool.commonPool() tasks across the entire JVM.',
    ],
    interviewRelevance: [
      'Writing Collectors.groupingBy / partitioningBy / toMap queries live in interviews.',
    ],
    practiceQuestions: [
      {
        id: 'java-str-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What happens if you create a Stream with filter() and map() without calling a terminal operation?',
        answer: 'Nothing executes—intermediate stream operations are lazy.',
        explanation:
          'Streams process elements element-by-element only when triggered by a terminal operation like toList() or count().',
      },
      {
        id: 'java-str-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Given List<String> sentences, return a sorted list of distinct lowercase words using Java Streams.',
        answer: 'Use flatMap with Arrays.stream, map(String::toLowerCase), distinct(), sorted(), and toList().',
        explanation:
          'flatMap flattens each sentence’s word array into a single stream of words before deduplicating and sorting.',
        solutionLanguage: 'java',
        solutionCode: `List<String> uniqueWords = sentences.stream()
    .flatMap(s -> Arrays.stream(s.trim().split("\\\\s+")))
    .filter(w -> !w.isEmpty())
    .map(String::toLowerCase)
    .distinct()
    .sorted()
    .toList();`,
      },
      {
        id: 'java-str-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does Collectors.toMap(k, v) throw an exception on duplicate keys, and how do you handle collisions?',
        answer: 'The 2-argument toMap throws IllegalStateException on duplicate keys; pass a merge function (a, b) -> b as the 3rd argument.',
        explanation:
          'Specifying a merge resolver explicitly defines whether the older, newer, or combined value should survive.',
      },
    ],
  },
  {
    id: 'java-multithreading',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 11,
    title: 'Multithreading',
    summary:
      'Coordinate concurrent work safely using synchronization, volatile, ExecutorService, CompletableFuture, Locks, and deadlock prevention.',
    introduction:
      'Multithreading lets Java services utilize multiple CPU cores and execute independent I/O operations concurrently. However, shared mutable state introduces race conditions, stale memory reads, and deadlocks unless coordinated through the Java Memory Model.',
    subtopics: [
      {
        title: '1. Thread Lifecycle, Synchronization & volatile',
        explanation:
          'Threads transition through NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, and TERMINATED. synchronized acquires an object monitor lock providing both mutual exclusion and happens-before memory visibility. volatile guarantees cross-thread visibility and prevents instruction reordering, yet does not make compound read-modify-write operations like x++ atomic.',
      },
      {
        title: '2. ExecutorService, CompletableFuture & Atomics',
        explanation:
          'Creating raw new Thread() per request wastes OS memory and thread startup time. Use bounded ThreadPoolExecutor pools, AtomicInteger/LongAdder for lock-free counters, and CompletableFuture to compose asynchronous calls cleanly without blocking.',
        codeTitle: 'Thread-Safe Async Composition with CompletableFuture',
        codeLanguage: 'java',
        code: `ExecutorService pool = Executors.newFixedThreadPool(8);

CompletableFuture<UserProfile> profileF =
    CompletableFuture.supplyAsync(() -> userService.load(id), pool);
CompletableFuture<List<Order>> ordersF =
    CompletableFuture.supplyAsync(() -> orderService.recent(id), pool);

DashboardDto result = profileF
    .thenCombine(ordersF, DashboardDto::new)
    .orTimeout(2, TimeUnit.SECONDS)
    .join();`,
      },
      {
        title: '3. Deadlocks & Lock Ordering',
        explanation:
          'Deadlocks occur when Thread A holds Lock 1 waiting for Lock 2 while Thread B holds Lock 2 waiting for Lock 1. Prevent deadlocks by always acquiring multiple locks in a consistent global order (e.g., sorted account IDs) or using tryLock with timeouts.',
      },
    ],
    realWorldApplications: [
      'Aggregating parallel microservice API calls within strict latency budgets.',
      'Background job queues, Kafka consumers, and connection pool schedulers.',
    ],
    keyTakeaways: [
      'Always size bounded thread pools and bounded task queues deliberately.',
      'volatile = visibility + ordering only; synchronized / ReentrantLock / Atomic = atomicity + visibility.',
      'Consistent lock acquisition ordering eliminates circular wait deadlocks.',
    ],
    commonMistakes: [
      'Calling thread.run() instead of thread.start(), which executes synchronously on the caller thread.',
      'Using unbounded Executors.newCachedThreadPool() under traffic spikes, spawning thousands of threads until OOM.',
    ],
    interviewRelevance: [
      'Deadlock debugging, CompletableFuture composition, volatile vs synchronized, and thread-pool sizing.',
    ],
    practiceQuestions: [
      {
        id: 'java-mt-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between calling thread.start() and thread.run()?',
        answer: 'start() allocates a new OS/JVM call stack and runs run() concurrently; calling run() directly runs on the current thread.',
        explanation:
          'Calling run() behaves like an ordinary synchronous method invocation.',
      },
      {
        id: 'java-mt-i1',
        difficulty: 'Intermediate',
        kind: 'Coding',
        question: 'Show how to transfer money safely between two BankAccount instances without risking deadlock.',
        answer: 'Acquire account locks in a deterministic order based on unique account IDs.',
        explanation:
          'Ordering locks prevents Thread 1 (A->B) and Thread 2 (B->A) from waiting on each other circularly.',
        solutionLanguage: 'java',
        solutionCode: `public static void transfer(BankAccount from, BankAccount to, long cents) {
    BankAccount first = from.id() < to.id() ? from : to;
    BankAccount second = from.id() < to.id() ? to : from;
    synchronized (first) {
        synchronized (second) {
            from.debit(cents);
            to.credit(cents);
        }
    }
}`,
      },
      {
        id: 'java-mt-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does ThreadPoolExecutor run corePoolSize threads, queue tasks before creating maxPoolSize threads, and what happens if the queue is unbounded?',
        answer: 'With an unbounded LinkedBlockingQueue, the queue never fills, so maxPoolSize is effectively ignored and memory can grow until OutOfMemoryError.',
        explanation:
          'In production, pair a bounded ArrayBlockingQueue with an explicit RejectedExecutionHandler (e.g. CallerRunsPolicy or abort with HTTP 429).',
      },
    ],
  },
  {
    id: 'java-jvm-jre-jdk',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 12,
    title: 'JVM, JRE and JDK',
    summary:
      'Trace Java execution from .java source and bytecode through classloading, JIT compilation, Heap/Metaspace, and garbage collectors.',
    introduction:
      'Knowing how the JVM runs bytecode bridges application code with production memory tuning and performance profiling. Backend interviews frequently explore JVM runtime areas, classloaders, JIT optimization, and GC trade-offs.',
    subtopics: [
      {
        title: '1. JDK vs JRE vs JVM',
        explanation:
          'The JVM (Java Virtual Machine) executes compiled bytecode and manages memory/GC. The JRE combines the JVM with standard runtime libraries. The JDK includes everything in the JRE plus development tools like javac, jar, jcmd, and debuggers.',
      },
      {
        title: '2. Classloading, JIT Compilation & Memory Areas',
        explanation:
          'Classloaders follow parent delegation (Bootstrap -> Platform -> Application) to load .class bytecode safely. Initially, the JVM interprets bytecode while profiling hot paths; the JIT (C1/C2) compiler compiles hot methods into native machine code. Memory splits into thread-private Stacks/PC Registers and shared Heap (Young Eden/Survivor + Old Generation) plus native Metaspace for class metadata.',
        diagram: `Source (.java) --[javac]--> Bytecode (.class)
   └──> ClassLoader (Load -> Link -> Initialize)
         ├── Thread-Private: JVM Stack (frames), PC Register
         └── Shared Memory:  Heap (Young: Eden/S0/S1 + Old) | Metaspace (Native)`,
      },
      {
        title: '3. Garbage Collectors: G1GC vs ZGC',
        explanation:
          'G1GC (default since Java 9) divides the heap into equal regions and collects garbage incrementally to hit configurable pause targets. ZGC uses colored pointers and load barriers to perform concurrent compaction with sub-millisecond pauses even on multi-gigabyte heaps.',
      },
    ],
    realWorldApplications: [
      'Tuning -Xms/-Xmx and inspecting heap dumps with jcmd / Eclipse MAT during memory leak incidents.',
      'Choosing ZGC or G1GC for low-latency trading or real-time Spring Boot APIs.',
    ],
    keyTakeaways: [
      'Stack frames hold local primitives and object references per thread; actual objects live on the Heap.',
      'Metaspace replaced PermGen in Java 8 and expands in native memory.',
      'Memory leaks in Java happen when dead objects remain reachable from static references, ThreadLocals, or unclosed caches.',
    ],
    commonMistakes: [
      'Setting container JVM heap without leaving headroom for Metaspace, thread stacks, and direct buffers.',
      'Forgetting to call ThreadLocal.remove() in pooled worker threads, leaking user context.',
    ],
    interviewRelevance: [
      'Memory leaks in a garbage-collected language, StackOverflowError vs OutOfMemoryError, and G1GC vs ZGC.',
    ],
    practiceQuestions: [
      {
        id: 'java-jvm-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Where do local primitive variables live compared to object instances created with new?',
        answer: 'Local primitives live on the thread’s Stack frame; object instances allocated with new live on the shared Heap.',
        explanation:
          'When a method returns, its Stack frame pops immediately, while Heap objects remain until Garbage Collection reclaims unreachable ones.',
      },
      {
        id: 'java-jvm-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'Why can a Java app still suffer an OutOfMemoryError even though the Garbage Collector runs automatically?',
        answer: 'If objects remain unintentionally reachable (e.g., growing static maps or ThreadLocals never removed), GC cannot reclaim them.',
        explanation:
          'GC only frees unreachable objects. Unbounded caches, unremoved listeners, and ThreadLocal leaks hold strong references indefinitely.',
      },
      {
        id: 'java-jvm-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why does ClassLoader parent delegation exist?',
        answer: 'To prevent user classes from shadowing or spoofing core JDK classes like java.lang.String.',
        explanation:
          'Each classloader delegates loading upward to Bootstrap first; only if ancestors cannot find the class does the child attempt to load it.',
      },
    ],
  },
  {
    id: 'spring-fundamentals',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 13,
    title: 'Spring Fundamentals',
    summary:
      'Master the Spring IoC container, ApplicationContext, Bean lifecycle, scopes, and AOP proxy mechanics.',
    introduction:
      'Spring Framework is built around Inversion of Control (IoC) and Aspect-Oriented Programming (AOP). Instead of classes instantiating their own dependencies, Spring’s ApplicationContext creates, configures, proxies, and wires beans together cleanly.',
    subtopics: [
      {
        title: '1. IoC Container, Beans & Scopes',
        explanation:
          'A Spring Bean is any object managed by the IoC container via annotations (@Component, @Service, @Repository, @Controller) or @Bean factory methods inside @Configuration classes. By default, beans are singletons (one shared instance per ApplicationContext), though prototype, request, and session scopes exist for stateful needs.',
      },
      {
        title: '2. Bean Lifecycle & AOP Proxies',
        explanation:
          'Spring instantiates beans, injects dependencies, runs @PostConstruct, wraps beans in JDK dynamic or CGLIB proxies for cross-cutting concerns (@Transactional, @Async, @Cacheable), and invokes @PreDestroy on shutdown. Calling a @Transactional method via this.otherMethod() bypasses the proxy because self-calls never go through the wrapper.',
        codeTitle: 'Configuration Bean & Self-Invocation Caveat',
        codeLanguage: 'java',
        code: `@Configuration
public class ClockConfig {
    @Bean
    public Clock systemClock() {
        return Clock.systemUTC();
    }
}`,
      },
    ],
    realWorldApplications: [
      'Declarative transaction boundaries (@Transactional), caching, logging, and security enforcement via AOP.',
    ],
    keyTakeaways: [
      'Default Spring singleton beans must be stateless or thread-safe since concurrent HTTP requests share them.',
      'AOP features (@Transactional, @Async, @Retryable) rely on proxies; self-invocation bypasses them.',
    ],
    commonMistakes: [
      'Storing per-request user state in a field of a singleton @Service bean.',
      'Putting @Transactional on private methods or calling them via this.save().',
    ],
    interviewRelevance: [
      'Spring bean scopes, singleton vs Java GoF singleton, and AOP proxy self-invocation trap.',
    ],
    practiceQuestions: [
      {
        id: 'sp-fund-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between @Component, @Service, and @Repository?',
        answer: 'All three register Spring beans via component scanning, while @Repository also translates vendor-specific persistence exceptions into Spring DataAccessException.',
        explanation:
          '@Service expresses business layer intent semantically, and @Repository adds automatic exception translation for DAOs.',
      },
      {
        id: 'sp-fund-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'Why does an inner method annotated with @Transactional not start a transaction when called from another method in the same @Service?',
        answer: 'Internal `this.method()` calls bypass the Spring AOP proxy wrapping the bean.',
        explanation:
          'Move the transactional method into a separate bean or invoke it through the Spring-injected proxy.',
      },
      {
        id: 'sp-fund-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'What happens if you inject a prototype-scoped bean into a singleton-scoped bean directly via constructor injection?',
        answer: 'The singleton receives one prototype instance at startup and reuses that same instance forever unless ObjectProvider or @Lookup is used.',
        explanation:
          'Constructor injection executes once when the singleton is created. To obtain a fresh prototype per call, inject ObjectProvider<MyBean>.',
      },
    ],
  },
  {
    id: 'spring-dependency-injection',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 14,
    title: 'Dependency Injection',
    summary:
      'Compare constructor, setter, and field injection; resolve multiple candidates cleanly with @Primary and @Qualifier.',
    introduction:
      'Dependency Injection (DI) supplies a component’s required collaborators from outside rather than hardcoding new ConcreteImpl(). Choosing constructor injection makes dependencies explicit, immutable, and trivially unit-testable without booting Spring.',
    subtopics: [
      {
        title: '1. Constructor vs Field Injection',
        explanation:
          'Constructor injection allows final fields, guarantees valid non-null invariants immediately at construction, catches circular dependencies at startup, and lets plain JUnit tests pass mocks directly via new OrderService(mockRepo). Field injection (@Autowired on fields) hides dependencies and forces reflection during testing.',
        codeTitle: 'Recommended Constructor Injection with @Qualifier',
        codeLanguage: 'java',
        code: `@Service
public class CheckoutService {
    private final PaymentGateway gateway;

    public CheckoutService(@Qualifier("stripeGateway") PaymentGateway gateway) {
        this.gateway = gateway;
    }
}`,
      },
      {
        title: '2. Disambiguating Multiple Implementations',
        explanation:
          'When multiple beans implement an interface, Spring throws NoUniqueBeanDefinitionException. Resolve ambiguity by marking one default with @Primary, naming specific injections with @Qualifier("beanName"), or injecting List<Notifier> / Map<String, Notifier> to use all implementations dynamically.',
      },
    ],
    realWorldApplications: [
      'Testing services cleanly in plain JUnit 5 + Mockito without slow @SpringBootTest container startup.',
    ],
    keyTakeaways: [
      'Always prefer constructor injection; if a class has a single constructor, @Autowired is optional.',
      'Too many constructor parameters is a helpful smell indicating the class violates Single Responsibility.',
    ],
    commonMistakes: [
      'Overusing field @Autowired everywhere, leading to NullPointerExceptions in unit tests.',
      'Creating circular A -> B -> A constructor dependencies instead of extracting a shared collaborator.',
    ],
    interviewRelevance: [
      'Why Spring recommends constructor injection over field injection and how Spring resolves NoUniqueBeanDefinitionException.',
    ],
    practiceQuestions: [
      {
        id: 'sp-di-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Why does Spring recommend constructor injection over field injection (@Autowired on fields)?',
        answer: 'Constructor injection supports immutable final fields, guarantees required dependencies exist, and makes unit testing easy without Spring.',
        explanation:
          'It also surfaces circular dependencies immediately rather than failing unpredictably later.',
      },
      {
        id: 'sp-di-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'You have two beans implementing CacheStore (RedisCacheStore and MemoryCacheStore). How do you make Redis default while letting one service request Memory?',
        answer: 'Annotate RedisCacheStore with @Primary and pass @Qualifier("memoryCacheStore") in the specific service constructor.',
        explanation:
          '@Qualifier always takes precedence over @Primary at an injection point.',
      },
      {
        id: 'sp-di-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'How can you cleanly break a circular dependency between OrderService and PaymentService?',
        answer: 'Extract the shared logic into a third service, use Spring application events (ApplicationEventPublisher), or redesign ownership.',
        explanation:
          'Using @Lazy hides the symptom rather than fixing the architecture; extracting a coordinator or publishing domain events decouples the modules.',
      },
    ],
  },
  {
    id: 'spring-boot',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 15,
    title: 'Spring Boot',
    summary:
      'Understand auto-configuration, starter dependencies, externalized profiles, Actuator health checks, and embedded servers.',
    introduction:
      'Spring Boot eliminates Spring XML/Java configuration boilerplate with opinionated starters, auto-configuration, embedded servers (Tomcat/Netty), and production observability out of the box.',
    subtopics: [
      {
        title: '1. Auto-Configuration & Starters',
        explanation:
          'spring-boot-starter-* bundles curated compatible dependencies. @SpringBootApplication combines @SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan. Auto-configuration inspects classpath jars and @ConditionalOnMissingBean / @ConditionalOnProperty rules—if you define your own DataSource or ObjectMapper bean, Boot backs off automatically.',
      },
      {
        title: '2. Configuration Properties, Profiles & Actuator',
        explanation:
          'Bind typed YAML/env configs cleanly using @ConfigurationProperties records rather than scattered @Value strings. Use application-dev.yml / application-prod.yml profiles cleanly and expose /actuator/health and /actuator/metrics for Kubernetes readiness/liveness probes.',
        codeTitle: 'Type-Safe @ConfigurationProperties Binding',
        codeLanguage: 'java',
        code: `@ConfigurationProperties(prefix = "app.ai")
public record AiSettings(
    String baseUrl,
    String model,
    Duration timeout
) {}`,
      },
    ],
    realWorldApplications: [
      'Packaging self-contained executable fat JARs for Docker containers and Kubernetes deployments.',
    ],
    keyTakeaways: [
      'Auto-configuration backs off cleanly whenever you declare custom beans thanks to @ConditionalOnMissingBean.',
      'Prefer @ConfigurationProperties over many scattered @Value annotations for grouped settings.',
    ],
    commonMistakes: [
      'Exposing sensitive Actuator endpoints like /actuator/env or /heapdump publicly without authentication.',
      'Putting application classes above the package containing @SpringBootApplication so @ComponentScan misses them.',
    ],
    interviewRelevance: [
      'What @SpringBootApplication does internally and how Spring Boot auto-configuration works.',
    ],
    practiceQuestions: [
      {
        id: 'sb-boot-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'Which three annotations are combined inside @SpringBootApplication?',
        answer: '@SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan.',
        explanation:
          'Together they mark the main config class, activate conditional auto-configuration, and scan components in the current package tree.',
      },
      {
        id: 'sp-boot-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'How does Spring Boot decide whether to auto-configure Jackson or Tomcat?',
        answer: 'Using @Conditional annotations like @ConditionalOnClass, @ConditionalOnMissingBean, and @ConditionalOnWebApplication.',
        explanation:
          'Starter dependencies place libraries on the classpath; conditional classes trigger only when required classes exist and the user has not overridden them.',
      },
      {
        id: 'sp-boot-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'Your Spring Boot app runs behind Kubernetes. Which Actuator probes should you separate and why?',
        answer: 'Separate /actuator/health/liveness (is the JVM deadlocked?) from /actuator/health/readiness (can it serve traffic / reach DB?).',
        explanation:
          'Restarting a pod on temporary DB downtime via liveness worsens outages; readiness stops routing traffic without killing the pod.',
      },
    ],
  },
  {
    id: 'spring-rest-apis',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 16,
    title: 'REST APIs',
    summary:
      'Design RESTful Spring MVC endpoints with @RestController, DTO validation, HTTP status semantics, and @RestControllerAdvice error handling.',
    introduction:
      'REST APIs expose backend capabilities over HTTP using resource-oriented URLs, standard verbs (GET, POST, PUT, PATCH, DELETE), proper status codes, and strict input validation.',
    subtopics: [
      {
        title: '1. Controllers, Mapping & Validation',
        explanation:
          '@RestController combines @Controller and @ResponseBody to serialize objects to JSON automatically. Use dedicated Request/Response DTOs with Jakarta Validation (@NotBlank, @Email, @Min) + @Valid so malformed payloads return HTTP 400 cleanly.',
        codeTitle: 'Validated REST Controller & Global Exception Advice',
        codeLanguage: 'java',
        code: `@RestController
@RequestMapping("/api/v1/interviews")
public class InterviewController {
    @PostMapping
    public ResponseEntity<InterviewDto> create(@Valid @RequestBody CreateInterviewReq req) {
        InterviewDto created = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}

@RestControllerAdvice
public class GlobalErrorHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleNotFound(ResourceNotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }
}`,
      },
      {
        title: '2. Idempotency, Pagination & Status Codes',
        explanation:
          'GET, PUT, and DELETE are idempotent; POST is not idempotent unless protected by an Idempotency-Key. Never expose raw JPA entities from controllers—map to DTOs so schema refactors do not leak internal fields or trigger lazy-loading errors during JSON serialization.',
      },
    ],
    realWorldApplications: [
      'Returning RFC 7807 ProblemDetail payloads consistently across microservices.',
    ],
    keyTakeaways: [
      'Always separate REST DTOs from JPA entities.',
      'Use @RestControllerAdvice for centralized error formatting and clean controller code.',
    ],
    commonMistakes: [
      'Returning JPA @Entity objects directly from controllers (causes N+1 lazy serialization or password hash leaks).',
      'Using 200 OK for every response including validation errors and failures.',
    ],
    interviewRelevance: [
      'PUT vs PATCH vs POST, idempotency, global exception handling, and pagination strategies.',
    ],
    practiceQuestions: [
      {
        id: 'sp-rest-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What is the difference between @PathVariable and @RequestParam?',
        answer: '@PathVariable extracts values from URI segments (/users/{id}), while @RequestParam reads query string parameters (?page=2).',
        explanation:
          'Use path variables to identify specific resources and query params for filtering, sorting, or pagination.',
      },
      {
        id: 'sp-rest-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Why should REST controllers return DTOs instead of JPA @Entity classes?',
        answer: 'Entities couple the external API contract to database tables, risk infinite JSON recursion on bidirectional relations, and can expose sensitive columns.',
        explanation:
          'DTOs keep the API contract stable, allow tailored field projections, and prevent accidental mass-assignment vulnerabilities.',
      },
      {
        id: 'sp-rest-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'A mobile client retries a POST /payments request over flaky Wi-Fi. How do you prevent double-charging?',
        answer: 'Require a client-generated Idempotency-Key header stored atomically with the payment state.',
        explanation:
          'On duplicate requests with the same Idempotency-Key, return the original stored result instead of executing a second charge.',
      },
    ],
  },
  {
    id: 'spring-data-jpa',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 17,
    title: 'Spring Data JPA',
    summary:
      'Simplify relational data access with JpaRepository, derived query methods, JPQL, DTO projections, and pagination.',
    introduction:
      'Spring Data JPA eliminates repetitive DAO boilerplate by generating repository implementations at startup from interfaces while supporting derived query names, custom JPQL/native queries, and Pageable slicing.',
    subtopics: [
      {
        title: '1. Repositories, Derived Queries & @Query',
        explanation:
          'Extending JpaRepository<Entity, ID> gives CRUD, sorting, and paging automatically. Simple queries derive from method names (findByUserIdOrderByCreatedAtDesc), while complex joins or projections belong in explicit @Query JPQL statements.',
        codeTitle: 'Spring Data Repository with Pagination & Projection',
        codeLanguage: 'java',
        code: `public interface InterviewSummary {
    UUID getId();
    String getCategory();
    int getOverallScore();
}

public interface InterviewRepository extends JpaRepository<InterviewEntity, UUID> {
    Page<InterviewSummary> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    @Query("SELECT i FROM InterviewEntity i LEFT JOIN FETCH i.answers WHERE i.id = :id AND i.userId = :userId")
    Optional<InterviewEntity> findDetailedByIdAndUserId(UUID id, UUID userId);
}`,
      },
      {
        title: '2. Read-Only Transactions & Projections',
        explanation:
          'Use interface or record projections when fetching list views instead of loading full entity graphs, and mark query services with @Transactional(readOnly = true) to skip Hibernate dirty checking.',
      },
    ],
    realWorldApplications: [
      'Building paginated admin/dashboard APIs with Page<T> or Slice<T>.',
    ],
    keyTakeaways: [
      'Slice<T> skips the expensive COUNT(*) query when you only need a "Load More" next-page indicator.',
      'Use JOIN FETCH or @EntityGraph when a single query genuinely needs child associations.',
    ],
    commonMistakes: [
      'Writing giant 90-character derived method names instead of readable @Query JPQL.',
      'Running bulk updates without @Modifying(clearAutomatically = true), leaving stale entities in the persistence context.',
    ],
    interviewRelevance: [
      'CrudRepository vs JpaRepository, Page vs Slice, N+1 fixes via JOIN FETCH / @EntityGraph.',
    ],
    practiceQuestions: [
      {
        id: 'sp-jpa-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What does JpaRepository add on top of CrudRepository?',
        answer: 'Pagination/sorting support, batch deletes, flush(), and returning Lists instead of generic Iterables.',
        explanation:
          'JpaRepository extends ListCrudRepository and ListPagingAndSortingRepository along with JPA-specific flush operations.',
      },
      {
        id: 'sp-jpa-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'How does Slice<T> improve infinite-scroll feed queries compared to Page<T>?',
        answer: 'Slice fetches pageSize + 1 rows to know whether another page exists, avoiding a slow COUNT(*) query across millions of rows.',
        explanation:
          'Page always runs a secondary count query to calculate totalPages, which can become costly on filtered tables.',
      },
      {
        id: 'sp-jpa-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why is combining JOIN FETCH on a collection with Pageable dangerous in Hibernate?',
        answer: 'Hibernate falls back to in-memory pagination after loading all rows (HHH90003004 warning), risking OOM on large datasets.',
        explanation:
          'Instead, paginate IDs first in a separate query, then fetch full graphs with WHERE i.id IN :ids.',
      },
    ],
  },
  {
    id: 'spring-hibernate',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 18,
    title: 'Hibernate',
    summary:
      'Understand the Persistence Context, entity states, dirty checking, lazy vs eager loading, and solving the N+1 problem.',
    introduction:
      'Hibernate is the default JPA provider powering Spring Data JPA. Knowing how Hibernate caches entities inside a transaction, tracks changes automatically, and fetches associations prevents severe production database bottlenecks.',
    subtopics: [
      {
        title: '1. Entity States & First-Level Cache',
        explanation:
          'An entity moves between Transient (new, unmanaged), Managed (tracked inside the transaction-scoped EntityManager / Persistence Context), Detached (transaction closed), and Removed. Inside a transaction, Hibernate guarantees object identity (First-Level Cache) and flushes dirty fields automatically on commit via Dirty Checking.',
        diagram: `new Entity() --> [Transient] --persist()--> [Managed (1st-Level Cache)]
                                                   |               |
                                            tx ends/detach()    remove()
                                                   v               v
                                              [Detached]       [Removed]`,
      },
      {
        title: '2. Lazy vs Eager & Fixing the N+1 Query Problem',
        explanation:
          '@OneToMany and @ManyToMany default to LAZY, while @ManyToOne and @OneToOne default to EAGER (which often triggers unexpected queries!). The N+1 problem happens when fetching N parent rows runs 1 query and accessing a lazy child collection on each triggers N extra SQL queries. Fix it using JOIN FETCH, @EntityGraph, or @BatchSize.',
      },
    ],
    realWorldApplications: [
      'Profiling SQL statements in integration tests to eliminate N+1 spikes before deployment.',
    ],
    keyTakeaways: [
      'Make @ManyToOne and @OneToOne FetchType.LAZY explicitly in performance-sensitive schemas.',
      'Disable spring.jpa.open-in-view (OSIV) in scalable REST services so DB connections are not held during JSON rendering.',
    ],
    commonMistakes: [
      'Triggering LazyInitializationException by accessing lazy collections outside an active @Transactional method.',
      'Using FetchType.EAGER globally instead of query-specific JOIN FETCH.',
    ],
    interviewRelevance: [
      'N+1 problem diagnosis & solutions, Entity lifecycle states, and First-Level vs Second-Level cache.',
    ],
    practiceQuestions: [
      {
        id: 'sp-hib-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'What are the default fetch types for @OneToMany and @ManyToOne in JPA?',
        answer: '@OneToMany defaults to LAZY; @ManyToOne defaults to EAGER.',
        explanation:
          'Because @ManyToOne defaults to EAGER, loading a list of children can silently issue extra queries unless set to LAZY.',
      },
      {
        id: 'sp-hib-i1',
        difficulty: 'Intermediate',
        kind: 'Scenario',
        question: 'A GET /interviews endpoint runs 1 query for 50 interviews and then 50 queries for each interview’s answers. What happened and how do you fix it?',
        answer: 'That is the N+1 query problem; fix it with JOIN FETCH, @EntityGraph, DTO projection, or @BatchSize.',
        explanation:
          'Fetching the parent + answers in a single joined query or batched IN query drops round-trips from 51 down to 1 or 2.',
      },
      {
        id: 'sp-hib-a1',
        difficulty: 'Advanced',
        kind: 'Interview',
        question: 'Why do production teams often set spring.jpa.open-in-view=false?',
        answer: 'OSIV holds a precious JDBC connection open throughout controller JSON serialization and external rendering.',
        explanation:
          'Under slow clients or external calls, OSIV exhausts the HikariCP pool; disabling it forces clean DTO mapping inside the service transaction.',
      },
    ],
  },
  {
    id: 'spring-security',
    pathId: 'java-spring',
    category: 'Java & Spring Boot',
    accent: 'orange',
    order: 19,
    title: 'Spring Security',
    summary:
      'Secure Spring Boot APIs with SecurityFilterChain, stateless JWT authentication, password hashing (BCrypt), CORS, and RBAC.',
    introduction:
      'Spring Security protects web applications through a chain of servlet filters executed before requests ever reach your controllers. Modern REST backends configure stateless JWT verification, strong password hashing, and method-level authorization cleanly.',
    subtopics: [
      {
        title: '1. SecurityFilterChain & Filter Order',
        explanation:
          'Incoming HTTP requests pass through DelegatingFilterProxy into Spring’s SecurityFilterChain. Authentication filters extract credentials (e.g., Bearer JWT), verify signatures/claims, and populate SecurityContextHolder for downstream controllers and @PreAuthorize checks.',
        codeTitle: 'Spring Security 6 Stateless JWT Configuration',
        codeLanguage: 'java',
        code: `@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    SecurityFilterChain apiFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable()) // Safe only for pure stateless Bearer token APIs
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}`,
      },
      {
        title: '2. Authentication vs Authorization, CSRF & Password Hashing',
        explanation:
          'Authentication proves identity (401 Unauthorized on failure); Authorization checks permissions/roles (403 Forbidden on failure). Passwords must always use adaptive salted hashes like BCrypt or Argon2—never raw SHA-256. Disabling CSRF is appropriate only when authentication uses explicit Authorization headers rather than ambient browser cookies.',
      },
    ],
    realWorldApplications: [
      'Validating Supabase or OAuth2/OIDC JWTs using Spring Security Resource Server.',
      'Enforcing tenant/owner access checks with @PreAuthorize("#userId == authentication.name").',
    ],
    keyTakeaways: [
      'Never store plaintext or unsalted SHA-256 passwords; always use BCrypt/Argon2.',
      'Keep CSRF protection enabled if session cookies authenticate state-changing endpoints.',
      'Use 401 for unauthenticated requests and 403 for insufficient permissions.',
    ],
    commonMistakes: [
      'Disabling CSRF blindly on cookie-authenticated endpoints.',
      'Logging full Authorization Bearer JWTs in debug request logs.',
    ],
    interviewRelevance: [
      'Filter chain request lifecycle, stateless JWT vs stateful session trade-offs, 401 vs 403, and CSRF rules.',
    ],
    practiceQuestions: [
      {
        id: 'sp-sec-b1',
        difficulty: 'Beginner',
        kind: 'Conceptual',
        question: 'When should a server return HTTP 401 vs HTTP 403?',
        answer: 'Return 401 when the caller is unauthenticated or has an invalid/expired token; return 403 when the caller is authenticated but lacks permission.',
        explanation:
          '401 means "who are you?"; 403 means "I know who you are, and you are not allowed to perform this action."',
      },
      {
        id: 'sp-sec-i1',
        difficulty: 'Intermediate',
        kind: 'Interview',
        question: 'Why is BCrypt preferred over SHA-256 for storing user passwords?',
        answer: 'BCrypt embeds a unique salt per password and enforces configurable computational cost (work factor), slowing brute-force GPU cracking.',
        explanation:
          'SHA-256 is designed to be extremely fast, enabling billions of guesses per second on GPUs.',
      },
      {
        id: 'sp-sec-a1',
        difficulty: 'Advanced',
        kind: 'Scenario',
        question: 'What security risk arises if you store a JWT inside HttpOnly cookies and also disable CSRF protection?',
        answer: 'Cross-site forms or fetch requests automatically attach cookies, enabling CSRF attacks against state-changing endpoints.',
        explanation:
          'Cookie-based auth requires CSRF tokens (and SameSite=Lax/Strict), whereas Authorization header tokens are not automatically attached cross-site.',
      },
    ],
  },
]
