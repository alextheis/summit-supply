# Summit Supply | Implementation tasks

Phase 4 approved in prompt 59 · 001-summit-supply · December 12, 2026

Use [specification](spec.md), [plan](plan.md), [schema](data-model.md), [REST contract](contracts/rest.md) and [coverage map](traceability.md). Paths start at the repository root. Each data-model.md#TABLE.field reference names the corresponding schema row and column. P marks work possible in parallel within a group after prerequisites. Checkmarks track task completion. See [foundation evidence](../../docs/verification.md) for verification limits. Write each test group first, observe its failure, then rerun after implementation. Record actual results only.

## 1. Setup

SC-05. Establish a clean local workspace.

- [x] T001 [P] Define Python dependencies and tooling in pyproject.toml and ignore generated data and secrets in .gitignore.
- [x] T002 [P] Initialize Vite, React, TypeScript, Tailwind and test dependencies in frontend/package.json and frontend/vite.config.ts.
- [x] T003 Build manage.py check and setup with scripts/setup.py and .env.example. Lock dependencies, preserve existing configuration and install browser tooling.

## 2. Foundation

SC-02 and SC-05. Block story work until setup, isolation and reset are repeatable.

- [x] T004 Create isolated file-backed fixtures in tests/conftest.py and constraint, restart and reset tests in tests/test_seed.py.
- [x] T005 Wire foreign keys and per-request sessions in shared/database.py.
- [x] T006 Implement CATEGORY in shared/models.py per data-model.md#CATEGORY.id, data-model.md#CATEGORY.name.
- [x] T007 Implement PRODUCT in shared/models.py per data-model.md#PRODUCT.id, data-model.md#PRODUCT.category_id, data-model.md#PRODUCT.name, data-model.md#PRODUCT.description, data-model.md#PRODUCT.price_cents, data-model.md#PRODUCT.image_path, data-model.md#PRODUCT.specifications_json, data-model.md#PRODUCT.featured_rank.
- [x] T008 Implement PRODUCT_VARIANT in shared/models.py per data-model.md#PRODUCT_VARIANT.id, data-model.md#PRODUCT_VARIANT.product_id, data-model.md#PRODUCT_VARIANT.size_code, data-model.md#PRODUCT_VARIANT.stock.
- [x] T009 Implement CUSTOMER in shared/models.py per data-model.md#CUSTOMER.id, data-model.md#CUSTOMER.full_name, data-model.md#CUSTOMER.email, data-model.md#CUSTOMER.phone.
- [x] T010 Implement SHIPPING_INFO in shared/models.py per data-model.md#SHIPPING_INFO.id, data-model.md#SHIPPING_INFO.street, data-model.md#SHIPPING_INFO.apartment, data-model.md#SHIPPING_INFO.city, data-model.md#SHIPPING_INFO.state, data-model.md#SHIPPING_INFO.zip, data-model.md#SHIPPING_INFO.method, data-model.md#SHIPPING_INFO.estimated_delivery_date.
- [x] T011 Implement PAYMENT_INFO in shared/models.py per data-model.md#PAYMENT_INFO.id, data-model.md#PAYMENT_INFO.mock_reference, data-model.md#PAYMENT_INFO.demo_method.
- [x] T012 Implement CUSTOMER_ORDER in shared/models.py per data-model.md#CUSTOMER_ORDER.id, data-model.md#CUSTOMER_ORDER.customer_id, data-model.md#CUSTOMER_ORDER.shipping_info_id, data-model.md#CUSTOMER_ORDER.payment_info_id, data-model.md#CUSTOMER_ORDER.confirmation_number, data-model.md#CUSTOMER_ORDER.submission_key, data-model.md#CUSTOMER_ORDER.created_at, data-model.md#CUSTOMER_ORDER.status, data-model.md#CUSTOMER_ORDER.subtotal_cents, data-model.md#CUSTOMER_ORDER.shipping_cents, data-model.md#CUSTOMER_ORDER.total_cents.
- [x] T013 Implement CUSTOMER_ORDER_LINE_ITEM in shared/models.py per data-model.md#CUSTOMER_ORDER_LINE_ITEM.id, data-model.md#CUSTOMER_ORDER_LINE_ITEM.order_id, data-model.md#CUSTOMER_ORDER_LINE_ITEM.variant_id, data-model.md#CUSTOMER_ORDER_LINE_ITEM.product_name, data-model.md#CUSTOMER_ORDER_LINE_ITEM.size_code, data-model.md#CUSTOMER_ORDER_LINE_ITEM.unit_price_cents, data-model.md#CUSTOMER_ORDER_LINE_ITEM.quantity.
- [x] T014 Generate database/schema.sql and implement database/seed.py from spec.md FR-23. Connect setup, confirmed reset and read-only inspection in scripts/database.py.
- [x] T015 Create services/inventory/main.py and services/orders/main.py with separate apps, Swagger, validation, restricted CORS, safe logging and error handling.
- [x] T016 Wire scripts/start.py to manage.py for all three processes, port diagnostics and shutdown. Add isolated test execution in scripts/test.py.
- [x] T017 Set up routing, responsive shell, navigation and footer in frontend/src/app/App.tsx and shared controls in frontend/src/components/ui/Button.tsx.

## 3. US1 · Catalog and cart (P1)

First demonstrable increment. Find a pack, add it, reload, edit and empty the cart.

- [x] T018 [P] [US1] Test inventory list, name, ID, 404 and changed quantities after a purchase in tests/integration/test_inventory.py and tests/integration/test_persistence.py.
- [x] T019 [P] [US1] Test sizes, filters, sorting, cart reducer, undo and shipping progress in frontend/src/features/cart/cart.test.tsx and frontend/src/app/journeys.test.tsx.
- [ ] T020 [P] [US1] Exercise all US1 acceptance cases in tests/e2e/catalog.spec.ts including mobile details and synchronized drawers.
- [x] T021 [US1] Implement inventory queries in services/inventory/products.py and register routes in services/inventory/main.py.
- [x] T022 [US1] Add typed inventory requests in frontend/src/api/inventory.ts and URL filters, availability labels and sorting in frontend/src/features/catalog/Catalog.tsx.
- [x] T023 [US1] Prepare local product photos in frontend/public/products/ and record prompts and provenance in docs/prompt-log.md and docs/assets.md.
- [x] T024 [US1] Implement persistent cart context, full cart, mini cart and shipping progress in frontend/src/features/cart/Cart.tsx.
- [x] T025 [US1] Build zoom, specifications, size controls, recommendations and add confirmation in frontend/src/features/product/Product.tsx. Connect routes in frontend/src/app/App.tsx.

## 4. US2 · Purchase (P1)

Complete two distinct purchases and match receipts to persisted records after restart.

- [x] T026 [P] [US2] Test read-only preview and submit contracts, invalid inputs, revised prices and synthetic payments in tests/integration/test_orders.py.
- [x] T027 [P] [US2] Test cent totals, exact $100 fixture, shipping dates and validation in services/orders/test_pricing.py.
- [x] T028 [P] [US2] Test US2 checkout, back navigation, decline recovery, receipt print layout and refresh in frontend/tests/e2e/checkout.spec.ts.
- [x] T029 [P] [US2] Test inline validation and demo data in frontend/src/features/checkout/Checkout.test.tsx.
- [x] T030 [US2] Build Pydantic input schemas and safe demo codes in services/orders/schemas.py per FR-13 and FR-15.
- [x] T031 [US2] Implement server totals, date rules, payment simulation and preview in services/orders/pricing.py.
- [x] T032 [US2] Implement atomic order persistence and conditional deductions in services/orders/checkout.py per plan decision 5. Register both routes in services/orders/main.py.
- [x] T033 [US2] Connect frontend/src/api/orders.ts and frontend/src/features/checkout/Checkout.tsx to preview, validate, reconfirm price changes and submit with a stable key.
- [x] T034 [US2] Build printable receipt in frontend/src/features/confirmation/Receipt.tsx and connect checkout routes in frontend/src/app/App.tsx. Clear cart only on confirmation.
- [x] T035 [US2] Compare AC-04 success snapshots before and after service restart in tests/integration/test_persistence.py.

## 5. US3 · Stock conflicts (P1)

Prove AC-03 and AC-04 with independent buyers and a stale multi-line order.

- [x] T036 [P] [US3] Test concurrent last-unit orders on independent connections, duplicate variant lines, busy timeout and rollback after a later failure in tests/integration/test_races.py.
- [ ] T037 [P] [US3] Exercise two browser profiles and size conflicts in tests/e2e/stock.spec.ts. Compare all affected records before and after rejection.
- [x] T038 [US3] Complete bounded lock handling and variant-specific failures in services/orders/checkout.py.
- [x] T039 [US3] Refresh availability, retain editable lines and identify affected sizes in frontend/src/features/cart/Cart.tsx and frontend/src/features/checkout/Checkout.tsx.

## 6. US5 · Recovery (P1)

Distinguish two buyers from one buyer retrying after a lost response.

- [x] T040 [P] [US5] Test identical and conflicting keys including concurrent replay in tests/integration/test_orders.py and tests/integration/test_races.py.
- [ ] T041 [P] [US5] Test US5 outages, accessible alerts, unknown routes and lost response after buying the last unit in tests/e2e/recovery.spec.ts. Check storage and logs.
- [x] T042 [US5] Handle replay before new stock checks and safely resolve key collisions in services/orders/checkout.py.
- [x] T043 [US5] Implement pending-key recovery in frontend/src/features/checkout/Checkout.tsx. Cover lost responses without automatic submission.
- [x] T044 [US5] Add loading states, retry, alerts, toasts and branded 404 in frontend/src/app/App.tsx and frontend/src/features/catalog/Catalog.tsx.

## 7. US4 · Store and support (P2)

Verify navigation and simulated support without outbound messages or stored form data.

- [x] T047a [US4] Implement FR-19 homepage and responsive navigation in frontend/src/pages/Home.tsx and frontend/src/app/App.tsx. Use local photos from frontend/public/landscapes and document them in docs/assets.md. See frontend/src/pages/Home.test.tsx and docs/verification.md for checks.
- [x] T045 [P] [US4] Exercise US4, footer links, FAQs, form validation and no transmission in frontend/tests/e2e/store.spec.ts.
- [x] T046 [US4] Source licensed landscape photos and generate fictional leader portraits in frontend/src/assets/brand/. Record sources and verbatim prompts in docs/assets.md and docs/prompt-log.md.
- [x] T047 [US4] Build frontend/src/pages/Home.tsx with current featured inventory and category links and frontend/src/pages/About.tsx per FR-19–20.
- [x] T048 [US4] Build support and simulated form in frontend/src/features/contact/Contact.tsx and connect all routes in frontend/src/app/App.tsx.

## 8. Verification and handoff

SC-01–05. Preserve evidence and distinguish automated results from Alex’s observations.

- [ ] T049 Run all journeys at 390 and 1440 pixels with overflow checks and axe in tests/e2e/accessibility.spec.ts and frontend/playwright.config.ts.
- [x] T050 Complete coverage, build and lint commands in manage.py and scripts/test.py. Configure .github/workflows/ci.yml for push and PR checks, audits and redacted artifacts. Do not publish.
- [x] T051 Validate quickstart from a clean checkout, document OS prerequisites, commands, inspection and troubleshooting in README.md and record observed results in docs/verification.md.
- [ ] T052 Update specs/001-summit-supply/traceability.md with actual results, coverage, failures and retests. Record Alex’s own findings separately in docs/review.md.
- [ ] T053 Prepare docs/demo.md and docs/report-plan.md with diagrams, references, disclosures and verified evidence. Produce the Word and PDF report using Alex’s reflection and verify the recording checklist.

## Dependencies and planned commits

Setup → foundation → US1 → US2 → US3 → US5 → final verification. US4 can start after US1. US3 and US5 share checkout files, so integrate in sequence. Within US1, T018–T020 can be written independently. The first exam-ready purchase demonstration needs US1–3, and the complete submission needs every phase.

Once local Git is writable, preserve the approved planning baseline first. Commit each verified increment with its tests and associated prompt updates. Suggested subjects follow.

| Tasks | Local commit |
|---|---|
| T001–003 | chore: bootstrap local tooling |
| T004–017 | feat: add relational seed and independent service entry points |
| T018–025 | feat: browse gear and persist the cart |
| T026–035 | feat: validate and commit purchases |
| T036–039 | test: verify stock races and multi-line rollback |
| T040–044 | feat: recover interrupted checkout safely |
| T045–048 | feat: add storefront and simulated support |
| T049–050 | ci: automate quality checks and accessibility testing |
| T051–053 | docs: verify setup and compile submission evidence |

These are proposed commits only. Keep the verbatim log current throughout. Obtain separate approval before publishing.

### Browser retest, December 12 ET

All 14 scenarios passed. T020, T037, T041 and T049 have passing automated evidence for the implemented scenarios. The catalog test uses quick add, database comparisons run separately from the two-profile browser test, and the axe scans cover seven routes at two widths. Broader acceptance checks and personal review remain separate. See [verification](../../docs/verification.md).
