# Summit Supply | Professional technical report
Alexander Theis · CSE 5234 · Autumn 2026 · Option 1 · Individual submission

Target 10–15 pages as evidence allows. Deliver editable Word and matching PDF with numbered sections, labeled figures and tables. This outline records planned evidence.

1. Executive summary. State what was built and verified.
2. Business context. Explain the shopper’s need for reliable availability.
3. Requirements. Map acceptance criteria to features and evidence.
4. Spec-driven development. Explain the professor’s recommendation and Alex’s goals of defining requirements before coding and controlling AI-generated code to reduce errors (prompt 147). Reference specification revisions, decisions and prompts.
5. Architecture. Diagram browser, independent services and shared database. Explain shared schema coupling.
6. Technology choices. Alex chose local execution so the professor can run the full application without cloud credentials (prompt 146). Discuss SQLite write concurrency.
7. Data model. Include ER diagram, constraints and transaction boundaries.
8. REST APIs. Illustrate lookup, order success, validation and stock conflict.
9. Security. Explain synthetic data, mock payments and server-side pricing.
10. Cloud mapping. Map static hosting to S3/CloudFront, APIs to API Gateway/Lambda and persistence to RDS. Distinguish proposal from deployment.
11. Verification. Include real test output, coverage, CI run and database comparisons.
12. Human oversight. Record Alex’s checks, defects, corrections and retests or explain checks if none found.
13. AI disclosure. Identify tools, contributions and prompt log entries.
14. Reflection. Alex valued faster implementation and debugging, exploring design and architecture options, and generating comprehensive tests to identify potential defects (prompt 148). Discuss the manual Terminal steps required by permission restrictions and the extra design instructions needed to refine the visuals (prompt 149). Alex would define more detailed visual requirements earlier (prompt 150). Illustrate this with the Contact banner comparison (prompts 138–141).
15. References. Cite exam, reused code, tools and licensed images.

Separate handoff: accessible GitHub URL, tested README, complete log, traceability matrix and 5–8 minute demo script. Record storefront, successful purchase, rejected multi-item order and persistent database state. The recording is a separate submission.
