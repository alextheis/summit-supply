# Option 1 review

## Automated and Codex findings

A React regression test found that shoppers lost the About us footer link when navigating from home to the shop. App.tsx now renders a common footer. The regression test checks both routes and passed. Tests that select a navigation link now scope their query to the appropriate region. The [verification record](verification.md) separates test harness fixes from product changes.

Alex’s Terminal run passed 12 browser tests and identified low homepage contrast at both widths. The scroll effect now moves content without dimming it. All 14 tests passed on the Terminal retest, including both contrast checks.

## Grading evidence

| Criterion | Points | Evidence and remaining work |
|---|---:|---|
| Requirements | 10 | [Specification](../specs/001-summit-supply/spec.md) and [traceability](../specs/001-summit-supply/traceability.md). See the successful browser retest in docs/verification.md |
| Development process | 20 | Constitution, plan, tasks and [prompt log](prompt-log.md). Compare the log with original transcripts for missing prompts before submission |
| Presentation | 15 | Home, About, Contact, catalog and checkout. Verify mobile and desktop behavior, focus, contrast and receipt printing |
| Business and API | 15 | Inventory and order APIs, decline handling, idempotency and live conflict evidence |
| Data | 15 | Relational seed, order lines, concurrent writers, rejection snapshot and restart check |
| Review and testing | 15 | Automated results above. Alex's independent review remains open |
| Architecture and submission | 10 | README and demo guide prepared. Report, recording, approved publication and instructor access check remain open |

For the report, distinguish the local deployment from a proposed cloud mapping. Serve the static build through CloudFront with a private S3 origin. Route API Gateway requests to two separate ECS Fargate services. Replace local SQLite with private RDS PostgreSQL and use transactional conditional stock updates or row locks in place of SQLite's writer lock. Limit database grants by service, use TLS and store credentials in Secrets Manager. No cloud deployment was performed.

## Alexander Theis's review

Awaiting Alex's own observations. For each check, record the date, environment, action, expected behavior, actual behavior, evidence and disposition. Include a retest for any correction. Prior page approvals do not establish independent database or accessibility results.
