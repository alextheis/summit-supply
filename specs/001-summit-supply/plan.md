# Implementation plan for Summit Supply

Feature 001-summit-supply · December 12, 2026 · Phase 3 · Approved by Alexander Theis in prompt 58
Based on [specification 1.0.0](spec.md) and [constitution 1.0.0](../../.specify/memory/constitution.md).

## Summary

Build a local storefront backed by two independently started REST services. A customer must be able to buy the last unit exactly once, including when two sessions compete or a confirmation response is lost.

## Technical context

- React, TypeScript, Vite, Tailwind CSS, React Router and Context.
- Python, FastAPI, Pydantic and Uvicorn. Both services use the same SQLite database through SQLAlchemy.
- 20 products, 285 initial units and five customer journeys. Target mobile and desktop browsers.
- Pytest, Vitest, React Testing Library and Playwright, with local coverage and GitHub Actions after publication approval.
- Python scripts for setup, launch, isolated testing and reset. No external services required at runtime.

## Constitution check

The approved specification precedes implementation. Preserve independent API processes, atomic checkout, synthetic data, local reproducibility and prompt traceability. Recheck all six principles against the completed design. No application verification has occurred.

## Project structure

### Documentation

Current artifacts include spec.md and checklists/requirements.md. The [data model](data-model.md) is approved. Versioned REST endpoints are approved. The [quickstart](quickstart.md) is drafted. See [research and diagrams](research.md). See [tasks](tasks.md) and the [traceability matrix](traceability.md).

### Source code

#### Decision 2 · Service-oriented monorepo · Approved (Option A, prompt 48)

The summit-supply repository keeps both APIs independently runnable. Neither service imports the other’s application code.

| Path | Responsibility |
|---|---|
| frontend/ | React storefront and component tests |
| services/inventory/ | Inventory API entry point, catalog reads and unit tests |
| services/orders/ | Order API entry point, checkout logic, stock deductions and unit tests |
| shared/ | Common SQLAlchemy models and database configuration |
| database/ | Schema, initialization and seed data consistent with the shared models |
| scripts/ | Root-level setup, start, test and reset automation |
| tests/ | Integration and end-to-end tests |
| docs/ | Prompt log, diagrams, report and evidence |
| specs/ | Specifications, plans, contracts and tasks |
| .specify/ | Spec Kit configuration and constitution |
| .github/workflows/ | GitHub Actions |

Proposed script names are setup.py, start.py, test.py and reset_db.py. Execution commands remain unverified. The layout is approved for implementation later.

## Complexity tracking

### Decision 1 · Checkout ownership · Approved (Option A, prompt 47)

The inventory API reads the shared database for product and availability queries. Checkout has no service-to-service HTTP dependency. Order processing owns the entire checkout transaction, including conditional stock deductions and order records. Browser requests use the relevant service directly. An earlier inventory response never guarantees availability. If any line cannot be fulfilled, roll back the entire order. This protects FR-07 through FR-12 and AC-03 through AC-04.

Both services depend on one stock schema. The alternative of a separate stock deduction request introduces a failure window if that request succeeds and saving the order fails. A preliminary inventory call can provide feedback but cannot replace the final transactional check.

The REST contract includes the Phase 3 payload conventions.

### Decision 3 · Relational schema · Approved (Option B, prompt 49)

Eight tables separate catalog, variants, customer, shipping, simulated payment, order and line data. Every product has at least one stock-bearing variant. The [columns and constraints](data-model.md) were approved in prompt 50, including integer cents, purchase snapshots, unique submission keys and guest customer records.

### Decision 4 · REST endpoints · Approved (Option B, prompt 51)

See the [REST contracts](contracts/rest.md) for inventory lookup, read-only order preview and final submission.

### Decision 5 · Atomic conditional stock updates · Approved (Option B, prompt 52)

Preview remains read-only. For submission, validate positive integer quantities and total repeated requests for each variant. Use a single SQLite write transaction for the entire purchase.

1. Resolve the submission key before stock validation. Return the stored receipt on an identical replay or a conflict for changed details under a completed key.
2. Recheck current prices, shipping, totals and simulated payment. Stop without writes if review or payment fails.
3. For each variant, run a parameterized update equivalent to `UPDATE PRODUCT_VARIANT SET stock = stock - :qty WHERE id = :id AND stock >= :qty`. Require exactly one affected row. On failure roll back all earlier deductions and identify the missing or insufficient variant. Keep the nonnegative stock constraint.
4. Save customer, shipping, payment reference, order and lines together. Return a new confirmation only after commit. On persistence failure roll back the entire transaction.
5. Bound SQLite lock waits. Retry a rolled-back attempt only with the original submission key. If contention persists, return a retryable 503. If the outcome is uncertain, resolve the same key before any further deduction.

Planned checks include a failed second line after a successful first deduction, concurrent purchase of the last unit, identical simultaneous requests, response loss after commit and prolonged lock contention. Compare database state before and after each case. No execution results yet.

### Decision 6 · Feature-based frontend · Approved (Option B, prompt 53)

Under frontend/src, app/ owns routing and providers. features/ groups catalog, product, cart, checkout, confirmation and contact. pages/ composes routes including Home and About Us. Shared UI and layout components live in components/ui and components/layout. api/ separates inventory and order clients. assets/ holds local media and utils/ holds shared helpers.

- Cart Context and useReducer synchronize the drawer and full cart. Persist only product and variant identifiers, size selections and quantities in localStorage. Revalidate restored lines against current inventory.
- URL query parameters preserve search and filters. Custom hooks fetch inventory. Keep transient UI state local with useState.
- Checkout Context preserves edits across steps in memory. Keep the receipt in memory. Reloading clears checkout details and the displayed receipt. Never resubmit on refresh. Clear the cart only on confirmed success.
- Check US1 cart restoration and filter navigation, US2 checkout navigation and US5 retry behavior. See decision 7 for submission key retention during an uncertain checkout. No tests executed.

### Decision 7 · Layered security · Approved (Option B, prompt 54)

Validate inputs in the browser and enforce Pydantic schemas, length limits and business rules in each API. Use parameterized SQLAlchemy queries, database constraints, server pricing and idempotent submissions. Restrict CORS to configured storefront origins. CORS governs browser access and does not authenticate callers. Configure security headers, environment settings and dependency audits. Keep secrets out of source control. Return actionable errors without stack traces and exclude checkout data and submission keys from logs.

Retain only the pending submission key in sessionStorage for an in-flight checkout. Keep customer, address, demo payment and receipt data in memory. Never put the key in a URL. On refresh after an uncertain outcome, do not automatically submit or silently assign a fresh key. A key alone cannot reconstruct the payload or retrieve a receipt. For an intentional retry of the same purchase, collect the synthetic details again and reuse the key. The order service must match the purchase before returning a completed receipt. Clear the pending key on confirmed success. Session storage does not guarantee recovery after closing the tab.

Verify storage contents, invalid direct requests, redacted errors and logs, and a lost response followed by a same-tab reload and explicit retry. Confirm one order and one stock deduction. Verification pending.

### Decision 8 · Comprehensive testing and CI · Approved (Option B, prompt 55)

Use Pytest for backend units, HTTPX for API integration and isolated SQLite databases for persistence, rollback and concurrent submissions. Verify inventory before and after success and rejection, including last-unit races and retry after response loss. Exercise both sides of the shipping boundary with isolated fixtures. Check restart persistence and explicit reset to 285 units without touching the demonstration database.

Use Vitest and React Testing Library for cart state, formatting, validation and components. Exercise US1 through US5 with Playwright at 390px and 1440px and run axe-core accessibility checks. Record manual review separately.

Coverage targets are at least 90% backend and 80% frontend, with 100% line coverage for critical pricing, shipping, stock validation and order handling logic. Report actual measurements and any gaps. Map FR-01 through FR-23 to implementation, test IDs, execution results and evidence.

Run Ruff, ESLint, TypeScript checks, production build, tests and coverage locally and on GitHub Actions for pushes and pull requests after publication approval. Run pip-audit and npm audit with advisory access. Record unavailable checks explicitly. Retain test reports, coverage and failure artifacts without checkout data. No execution results yet.

### Decision 9 · Local execution · Approved (Option B, prompt 56)

Root manage.py delegates to scripts/ for check, setup, start, test, coverage, reset, inspect, lint and build. Follow the [quickstart](quickstart.md) for process URLs, shutdown, isolated tests and the two-session verification scenario. Setup preserves existing data. Only an explicitly confirmed reset restores seed state. Verify commands before publishing instructions.

### Decision 10 · Detailed AWS mapping · Approved (Option B, prompt 57)

Use the [local and proposed cloud diagrams](research.md) in the report after verifying the local implementation. Cloud migration is documentation only. No cloud dependencies in local execution.

## Post-design constitution review

All six principles are addressed at design level. Requirements and decisions precede tasks. Two API processes preserve tier boundaries. Checkout owns one transaction. Only synthetic inputs and mock payment codes are allowed. Local grading uses manage.py. Prompt history and planned evidence remain separate from observed results. No design exception identified. Implementation, clean setup and human verification remain pending.
