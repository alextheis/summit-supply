# Option 1 review

## Automated and Codex findings

A React regression test found that shoppers lost the About us footer link when navigating from home to the shop. App.tsx now renders a common footer. The regression test checks both routes and passed. Tests that select a navigation link now scope their query to the appropriate region. The [verification record](verification.md) separates test harness fixes from product changes.

Alex’s Terminal run passed 12 browser tests and identified low homepage contrast at both widths. The scroll effect now moves content without dimming it. All 14 tests passed on the Terminal retest, including both contrast checks.

## Grading evidence

| Criterion | Points | Evidence and remaining work |
|---|---:|---|
| Requirements | 10 | [Specification](../specs/001-summit-supply/spec.md) and [traceability](../specs/001-summit-supply/traceability.md). See the successful browser retest in docs/verification.md |
| Development process | 20 | Constitution, plan, tasks and [prompt log](prompt-log.md). Entries 1–155 are consecutive. Entry 134 was checked against the Terminal paste and JUnit evidence. Full verbatim fidelity across sessions remains unverified. |
| Presentation | 15 | Home, About, Contact, catalog and checkout. Browser tests passed at 390 and 1440 pixels for the covered routes. Checkout tested print styling. After the Contact banner change, the build, React suite and all 14 browser tests passed. |
| Business and API | 15 | Inventory and order APIs, decline handling, idempotency and live conflict evidence |
| Data | 15 | Relational seed, order lines, concurrent writers, rejection snapshot and restart check |
| Review and testing | 15 | Automated results above. Alex confirmed his two orders and inspected stock. Report sections 8–10 cover the evidence, correction and reflection. |
| Architecture and submission | 10 | Report sections 4–7 and 10 cover architecture, cloud mapping, safeguards, setup and reflection. The individual submission needs no team table. Verify the prompt log, commit remaining files, publish after approval, verify instructor access and record the demonstration last. |

For the report, distinguish the local deployment from a proposed cloud mapping. Serve the static build through CloudFront with a private S3 origin. Route API Gateway requests to two separate ECS Fargate services. Replace local SQLite with private RDS PostgreSQL and use transactional conditional stock updates or row locks in place of SQLite's writer lock. Limit database grants by service, use TLS and store credentials in Secrets Manager. No cloud deployment was performed.

## Alexander Theis's review

December 13, 2026. Alex compared the Mirror Lake and ridge hiker banners on the Contact page and selected the ridge hiker (option C). See prompt log entries 138–141.

The final browser retest is documented in docs/verification.md. Automated checks are separate from personal observations.

December 13, 2026. Alex's overall feedback on the catalog and cart was “looks good.” No individual test outcomes were reported.

December 13, 2026. Alex's overall checkout feedback was “its good.” Specific payment and printing steps were not individually confirmed.

December 13, 2026. Alex ran `python3 manage.py inspect` and shared the output in prompt 144. It showed 283 units, including 16 Ridgeline 28L Daypacks, and two orders for one daypack each (SS-2026-666120 and SS-2026-EC5C5C, $96.99 each). Codex independently checked the live inventory API and confirmed both quantities. Alex confirmed in prompt 145 that both purchases were intentional. The two units ordered account for the change from 18 to 16 daypacks and from 285 to 283 total units. Alex has not separately confirmed the storefront quantity.

December 13, 2026. Alex chose local execution to simplify setup for the professor and allow the full application to run without cloud credentials (prompt 146).

December 13, 2026. Alex chose Spec-Driven Development because his professor recommended it and he wanted to define requirements before generating code. He also wanted more control over AI-generated code to reduce implementation errors (prompt 147).

December 13, 2026. Alex reported that AI helped him implement and debug features faster, explore design and architecture options, and generate comprehensive tests that could reveal potential defects (prompt 148).

December 13, 2026. Alex identified two limitations (prompt 149). Environment and permission restrictions required manual intervention. He also had to give additional instructions to get the design he wanted. Examples include running Git and Playwright in Terminal and refining the Contact banner through multiple previews.

December 13, 2026. If he repeated the project, Alex would define more detailed visual requirements earlier (prompt 150). The Contact banner revisions in prompts 138–141 illustrate the design decisions made during review.
