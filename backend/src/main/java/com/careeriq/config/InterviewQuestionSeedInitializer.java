package com.careeriq.config;

import com.careeriq.entity.InterviewCategory;
import com.careeriq.entity.InterviewQuestion;
import com.careeriq.repository.InterviewQuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class InterviewQuestionSeedInitializer implements ApplicationRunner {

    private final InterviewQuestionRepository interviewQuestionRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (interviewQuestionRepository.count() > 0) {
            return;
        }

        List<InterviewQuestion> seeds = List.of(
                // JAVA (3)
                InterviewQuestion.builder()
                        .questionOrder(1)
                        .category(InterviewCategory.JAVA)
                        .targetRole("Backend / Java Engineer")
                        .difficulty("Medium")
                        .questionText("How does HashMap work internally in Java, and why must equals() and hashCode() stay consistent?")
                        .guidanceContext("Cover bucket indexing via hash spreading, collision handling (linked list vs balanced tree above TREEIFY_THRESHOLD), resizing/rehashing, and contract violations.")
                        .sampleAnswerPoints(List.of(
                                "Explain bucket index calculation using hashCode() spread bits and array length bitmask.",
                                "Describe collision chaining and Java 8 conversion from linked list to balanced red-black tree at threshold 8.",
                                "Note that equal objects (a.equals(b)) must produce identical hashCode() values so lookups land in the right bucket.",
                                "Warn against mutating key fields after insertion, which strands entries across buckets."
                        ))
                        .evaluationCriteria(List.of("Internal Data Structure Accuracy", "Contract Precision", "Edge-Case Awareness"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(2)
                        .category(InterviewCategory.JAVA)
                        .targetRole("Backend / Java Engineer")
                        .difficulty("Hard")
                        .questionText("Compare synchronized, ReentrantLock, and CompletableFuture/virtual threads for concurrent Java services.")
                        .guidanceContext("Discuss intrinsic monitor locking, fair/timed/interruptible locking with ReentrantLock, non-blocking async composition, and blocking I/O vs CPU-bound workloads.")
                        .sampleAnswerPoints(List.of(
                                "Contrast implicit monitor acquisition/release in synchronized with explicit lock()/unlock(), tryLock() timeouts, and Condition queues in ReentrantLock.",
                                "Explain CompletableFuture pipelines for non-blocking I/O fan-out and separate thread pools to avoid starving the common ForkJoinPool.",
                                "Highlight thread-safety trade-offs, deadlock prevention via lock ordering, and contention observability."
                        ))
                        .evaluationCriteria(List.of("Concurrency Primitives Depth", "Deadlock & Contention Trade-offs", "Production Clarity"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(3)
                        .category(InterviewCategory.JAVA)
                        .targetRole("Backend / Java Engineer")
                        .difficulty("Easy")
                        .questionText("What is the difference between checked and unchecked exceptions in Java, and how do you decide which to throw?")
                        .guidanceContext("Explain compile-time enforcement, RuntimeException inheritance, API ergonomics, and wrapping low-level exceptions cleanly.")
                        .sampleAnswerPoints(List.of(
                                "Checked exceptions extend Exception (excluding RuntimeException) and must be declared or caught at compile time.",
                                "Unchecked exceptions extend RuntimeException and represent programming errors or unrecoverable domain/infrastructure failures.",
                                "In modern Spring services, prefer domain-specific unchecked exceptions mapped cleanly in @RestControllerAdvice."
                        ))
                        .evaluationCriteria(List.of("Language Semantics", "API Design Judgment", "Clarity"))
                        .build(),

                // SPRING BOOT (3)
                InterviewQuestion.builder()
                        .questionOrder(4)
                        .category(InterviewCategory.SPRING_BOOT)
                        .targetRole("Java & Spring Boot Developer")
                        .difficulty("Medium")
                        .questionText("How does @Transactional work under the hood in Spring Boot, and what common pitfalls break transaction boundaries?")
                        .guidanceContext("Focus on JDK dynamic / CGLIB AOP proxies, self-invocation bypassing proxy, checked exception rollback rules, and readOnly/propagation behavior.")
                        .sampleAnswerPoints(List.of(
                                "Spring wraps beans in AOP proxies that begin/commit/roll back transactions around public method invocations.",
                                "Self-invocation (this.helperMethod()) bypasses the proxy so @Transactional annotations on internal calls have no effect.",
                                "By default Spring rolls back only on RuntimeException and Error unless rollbackFor is configured.",
                                "Keep transactions short and avoid external HTTP calls inside database transaction boundaries."
                        ))
                        .evaluationCriteria(List.of("Proxy Mechanism Understanding", "Pitfall Identification", "Production Safety"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(5)
                        .category(InterviewCategory.SPRING_BOOT)
                        .targetRole("Java & Spring Boot Developer")
                        .difficulty("Hard")
                        .questionText("How do you diagnose and eliminate the Hibernate N+1 query problem in a Spring Data JPA REST API?")
                        .guidanceContext("Explain lazy loading triggers during serialization/mapping, open-in-view implications, JOIN FETCH vs @EntityGraph, and batch fetching.")
                        .sampleAnswerPoints(List.of(
                                "Identify N+1 queries where fetching N parent entities triggers N extra SELECT statements for lazy child collections.",
                                "Disable spring.jpa.open-in-view to catch accidental lazy loading during JSON serialization early.",
                                "Use explicit JOIN FETCH queries, @EntityGraph, DTO projections, or @BatchSize for nested collections.",
                                "Avoid fetching multiple List bags in a single JOIN FETCH (MultipleBagFetchException); split queries cleanly."
                        ))
                        .evaluationCriteria(List.of("ORM Diagnostics", "Query Optimization Strategy", "Pagination/Bag Trade-offs"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(6)
                        .category(InterviewCategory.SPRING_BOOT)
                        .targetRole("Java & Spring Boot Developer")
                        .difficulty("Medium")
                        .questionText("Walk through how stateless JWT authentication works inside a Spring Security FilterChain.")
                        .guidanceContext("Describe OncePerRequestFilter execution order, signature/expiration verification, SecurityContextHolder population, and 401 vs 403 handling.")
                        .sampleAnswerPoints(List.of(
                                "Configure SessionCreationPolicy.STATELESS and register a custom OncePerRequestFilter before UsernamePasswordAuthenticationFilter.",
                                "Parse and verify JWT signature, issuer/subject, and expiration claims without querying session state.",
                                "Populate SecurityContextHolder with authenticated principal and granted authorities for downstream @PreAuthorize or route rules.",
                                "Return structured JSON 401 via AuthenticationEntryPoint when credentials are missing or invalid."
                        ))
                        .evaluationCriteria(List.of("Security Filter Flow", "Stateless Guarantees", "Error Handling"))
                        .build(),

                // SQL (3)
                InterviewQuestion.builder()
                        .questionOrder(7)
                        .category(InterviewCategory.SQL)
                        .targetRole("Backend / Full-Stack Engineer")
                        .difficulty("Medium")
                        .questionText("How do composite B-Tree indexes work in PostgreSQL, and why does column order matter?")
                        .guidanceContext("Explain leftmost prefix matching, equality vs range predicates, index-only scans, and EXPLAIN ANALYZE verification.")
                        .sampleAnswerPoints(List.of(
                                "A composite B-Tree index on (A, B) sorts first by A and then by B within equal A values.",
                                "Queries filtering on A or (A, B) can use the index efficiently, whereas filtering solely on B usually skips it.",
                                "Place equality columns before range/inequality columns (e.g., WHERE user_id = ? AND created_at >= ?).",
                                "Inspect EXPLAIN (ANALYZE, BUFFERS) to confirm Index Scan / Index Only Scan vs Seq Scan."
                        ))
                        .evaluationCriteria(List.of("B-Tree Mechanics", "Predicate Ordering", "Query Plan Verification"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(8)
                        .category(InterviewCategory.SQL)
                        .targetRole("Backend / Data Engineer")
                        .difficulty("Medium")
                        .questionText("When would you use SQL window functions (ROW_NUMBER, RANK, DENSE_RANK) instead of GROUP BY?")
                        .guidanceContext("Explain row-level retention vs row collapsing, PARTITION BY, ORDER BY inside OVER(), and top-N-per-group queries.")
                        .sampleAnswerPoints(List.of(
                                "GROUP BY collapses rows into one output row per group, losing individual row columns unless aggregated.",
                                "Window functions compute rankings or running metrics across a PARTITION BY frame while preserving every row.",
                                "ROW_NUMBER() assigns unique sequential numbers (ideal for fetching latest record per user), whereas RANK() leaves gaps on ties."
                        ))
                        .evaluationCriteria(List.of("Analytical SQL Precision", "Tie-Breaking Semantics", "Use-Case Clarity"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(9)
                        .category(InterviewCategory.SQL)
                        .targetRole("Backend / Java Engineer")
                        .difficulty("Hard")
                        .questionText("Explain PostgreSQL MVCC and how READ COMMITTED differs from REPEATABLE READ under concurrent updates.")
                        .guidanceContext("Discuss row tuple versioning, snapshots per statement vs per transaction, serialization anomalies, and retry handling.")
                        .sampleAnswerPoints(List.of(
                                "MVCC stores tuple versions with transaction IDs so readers do not block writers and writers do not block readers.",
                                "In READ COMMITTED, each SQL statement sees a fresh snapshot of committed data as of that statement.",
                                "In REPEATABLE READ, the entire transaction sees a single snapshot taken at the first query, throwing serialization errors on concurrent update conflicts."
                        ))
                        .evaluationCriteria(List.of("Isolation Semantics", "MVCC Mechanism", "Conflict Handling"))
                        .build(),

                // DSA (3)
                InterviewQuestion.builder()
                        .questionOrder(10)
                        .category(InterviewCategory.DSA)
                        .targetRole("Software Engineer")
                        .difficulty("Medium")
                        .questionText("How would you design an LRU Cache supporting O(1) get() and put() operations?")
                        .guidanceContext("Explain HashMap + doubly linked list pointer manipulation, dummy head/tail sentinel nodes, and capacity eviction.")
                        .sampleAnswerPoints(List.of(
                                "Combine a HashMap<Key, Node> for O(1) lookup with a doubly linked list tracking recency order.",
                                "Use dummy head and tail sentinel nodes to avoid null checks during node removal and front-insertion.",
                                "On get() or existing put(), unlink node and move it to the head; on capacity overflow, evict tail.prev and delete from the map."
                        ))
                        .evaluationCriteria(List.of("Time/Space Complexity", "Pointer Invariants", "Edge Cases"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(11)
                        .category(InterviewCategory.DSA)
                        .targetRole("Software Engineer")
                        .difficulty("Medium")
                        .questionText("When does the sliding window technique apply, and how do you handle variable-length windows cleanly?")
                        .guidanceContext("Cover contiguous subarray/substring monotonicity, expand-right/shrink-left invariants, and O(N) amortized complexity.")
                        .sampleAnswerPoints(List.of(
                                "Sliding window applies to contiguous subarray or substring problems where window validity changes monotonically as pointers advance.",
                                "Maintain frequency map or running state while advancing the right pointer, and shrink from the left while the constraint is violated.",
                                "Each element enters and leaves the window at most once, guaranteeing O(N) time complexity."
                        ))
                        .evaluationCriteria(List.of("Pattern Recognition", "Loop Invariant", "Complexity Proof"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(12)
                        .category(InterviewCategory.DSA)
                        .targetRole("Software Engineer")
                        .difficulty("Hard")
                        .questionText("Contrast BFS, Dijkstra's algorithm, and Kahn's topological sort for graph traversal problems.")
                        .guidanceContext("Specify edge-weight assumptions, data structures (Queue vs PriorityQueue vs in-degree array), and cycle detection.")
                        .sampleAnswerPoints(List.of(
                                "BFS finds shortest paths in unweighted graphs using a FIFO queue in O(V + E).",
                                "Dijkstra finds shortest paths in graphs with non-negative edge weights using a min-heap PriorityQueue in O((V + E) log V).",
                                "Kahn's algorithm orders directed acyclic graphs by iteratively processing zero in-degree vertices and detects cycles if processed count < V."
                        ))
                        .evaluationCriteria(List.of("Algorithm Selection", "Constraints & Complexity", "Cycle Handling"))
                        .build(),

                // HR (3)
                InterviewQuestion.builder()
                        .questionOrder(13)
                        .category(InterviewCategory.HR)
                        .targetRole("All Roles")
                        .difficulty("Easy")
                        .questionText("Why are you interested in this role, and what makes your background a strong fit right now?")
                        .guidanceContext("Connect your real projects and technical strengths directly to the team's domain, scale, and growth path.")
                        .sampleAnswerPoints(List.of(
                                "Open with a concise 2-sentence summary of your core engineering strengths and domain focus.",
                                "Reference 1-2 specific capabilities of the role or product that match your experience.",
                                "Highlight what value you can deliver in the first 90 days and where you want to grow."
                        ))
                        .evaluationCriteria(List.of("Role Alignment", "Specificity", "Authentic Motivation"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(14)
                        .category(InterviewCategory.HR)
                        .targetRole("All Roles")
                        .difficulty("Medium")
                        .questionText("How do you prioritize competing tasks when deadlines shift unexpectedly or scope increases mid-sprint?")
                        .guidanceContext("Demonstrate calm triage, stakeholder alignment, risk communication, and pragmatic scope negotiation.")
                        .sampleAnswerPoints(List.of(
                                "Assess business impact, user urgency, and technical dependencies before reordering work.",
                                "Communicate trade-offs early to product/team leads with concrete options (cut scope, phase rollout, or adjust timeline).",
                                "Protect quality/testing on critical paths while deferring non-essential polish cleanly."
                        ))
                        .evaluationCriteria(List.of("Prioritization Framework", "Stakeholder Communication", "Ownership"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(15)
                        .category(InterviewCategory.HR)
                        .targetRole("All Roles")
                        .difficulty("Easy")
                        .questionText("What is an area of technical or professional growth you are actively working on, and how are you measuring progress?")
                        .guidanceContext("Share a genuine growth area (not a disguised strength) paired with concrete habits and measurable outcomes.")
                        .sampleAnswerPoints(List.of(
                                "Pick a real, constructive skill gap relevant to your next career level.",
                                "Explain the specific actions you are taking (projects, code reviews, system design practice, metrics).",
                                "Share an example of measurable improvement over recent months."
                        ))
                        .evaluationCriteria(List.of("Self-Awareness", "Concrete Action Plan", "Growth Mindset"))
                        .build(),

                // BEHAVIORAL (3)
                InterviewQuestion.builder()
                        .questionOrder(16)
                        .category(InterviewCategory.BEHAVIORAL)
                        .targetRole("Engineering & Leadership")
                        .difficulty("Medium")
                        .questionText("Tell me about a time you disagreed technically with a teammate or senior engineer. How did you resolve it?")
                        .guidanceContext("Use STAR (Situation, Task, Action, Result): focus on objective benchmarks, active listening, and shared team outcomes.")
                        .sampleAnswerPoints(List.of(
                                "Set the context clearly without blaming teammates.",
                                "Use objective evidence (prototype, benchmark, maintenance cost comparison) rather than opinion.",
                                "Describe how you aligned on acceptance/rollback criteria and state the measurable outcome."
                        ))
                        .evaluationCriteria(List.of("STAR Structure", "Evidence-Based Collaboration", "Measurable Outcome"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(17)
                        .category(InterviewCategory.BEHAVIORAL)
                        .targetRole("Engineering & Leadership")
                        .difficulty("Hard")
                        .questionText("Describe a production issue or major bug you helped debug under pressure. What changed afterward?")
                        .guidanceContext("Use STAR: explain triage/mitigation first, root cause isolation, communication, and preventative follow-up.")
                        .sampleAnswerPoints(List.of(
                                "Prioritize user impact mitigation (rollback, feature flag, hotfix) before deep archaeology.",
                                "Walk through logs, metrics, or query plans used to isolate the root cause.",
                                "Detail the blameless postmortem action items (automated test, alert, schema guard) that prevented recurrence."
                        ))
                        .evaluationCriteria(List.of("Incident Triage", "Root-Cause Ownership", "Systemic Prevention"))
                        .build(),
                InterviewQuestion.builder()
                        .questionOrder(18)
                        .category(InterviewCategory.BEHAVIORAL)
                        .targetRole("Engineering & Leadership")
                        .difficulty("Medium")
                        .questionText("Tell me about a time you unblocked a teammate or improved a team workflow without being asked.")
                        .guidanceContext("Use STAR: highlight initiative, empathy, adoption by peers, and measurable productivity or quality gains.")
                        .sampleAnswerPoints(List.of(
                                "Identify the recurring friction or bottleneck the team experienced.",
                                "Explain how you built a lightweight fix, script, or documentation while keeping peers involved.",
                                "Quantify the time saved, defect reduction, or onboarding speedup."
                        ))
                        .evaluationCriteria(List.of("Initiative & Empathy", "Execution Clarity", "Team Impact"))
                        .build()
        );

        interviewQuestionRepository.saveAll(seeds);
    }
}
