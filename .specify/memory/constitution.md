# Summit Supply constitution
Version 1.0.0 · Ratified December 12, 2026 by Alexander Theis (prompt 46)

1. Specify behavior first. Give each requirement an ID and observable outcome. Review changes before implementation and link them to tasks and tests.
2. Preserve separate presentation, inventory API, order API and persistent relational data responsibilities. Use seed data only for initialization or explicit reset.
3. Treat checkout as one transaction. Recalculate prices and validate stock on the server. Persist all order details and stock changes together or none.
4. Use synthetic data only. Accept mock payment scenarios without collecting card numbers or CVVs. Keep secrets, runtime databases and personal information out of the repository.
5. Make grading reproducible. A clean checkout must support documented local setup, start, test and reset without AWS, Docker or development assistants.
6. Preserve evidence. Log exact prompts, cite reused work, retain real test results and distinguish automation from Alex’s review. A planned check is never a passing result.

Alex reviews amendments. Record the change, reason and affected acceptance tests in the decision record, then update the version and dependent documents.
