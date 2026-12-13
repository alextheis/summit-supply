# Phase 5 verification · Foundation

December 12, 2026 · Codex execution on macOS · Python 3.12.10, Node 24.20.0, npm 11.19.0

| Check | Observed outcome |
|---|---|
| python3 manage.py check | Detected all three runtimes |
| python3 manage.py setup | Completed on retry with a populated project-local npm cache, existing virtual environment and downloaded Chromium. Initial npm install stalled on two packages and was interrupted. Added a finite fetch timeout and cache preference. Fresh-machine setup still pending. |
| python3 manage.py inspect | 285 units. Isolated fixture verifies 20 products, 48 variants and five categories. |
| python3 manage.py test | 15 pytest cases and 1 Vitest navigation test passed. Starlette warned about deprecated HTTPX TestClient integration. |
| Ruff check | Passed on manage.py, scripts, tests, database, services and shared modules after fixing import order and lint findings. |
| npm run build in frontend | TypeScript and Vite production build succeeded. npm reported ESLint 9 deprecation and install-script policy warnings. |
| python3 manage.py start | HTTP 200 at /docs on both local API ports and /shop on 5173. SIGINT shut down the launcher with exit 0. This checks reachability only. |

Initial test runs exposed missing setup, seed, reset, API and launcher modules before implementation. The frontend test initially failed to load two dependencies. After cache recovery it failed on the missing App component, then passed with the routing shell. Temporary databases verified constraint rejection, preservation on restart, reset cancellation and confirmed seed restoration. No demonstration data was reset.

These are automated observations. Product and order endpoints, actual customer journeys, production imagery, browser coverage, manual review and CI results remain pending. Do not infer full requirement completion from these checks.

## T023 · Catalog photography

The catalog path test first failed on missing 1.webp. After export the production build succeeded and local HTTP checks decoded all 20 distinct square WebPs (855,724 bytes total). Used frontend/public/products to match the database URLs without build-time renaming. The full local test command reported 16 pytest passes with one warning and one Vitest pass. Storefront catalog rendering remains pending.

## Catalog and inventory checkpoint

The local test command passed 18 pytest tests with one warning and 3 Vitest tests. Browser checks showed four columns at 1440 px and two at 390 px without horizontal document overflow. Searching for fleece returned Alpine Fleece Jacket. Inventory tests changed quantities directly in an isolated database. Purchase-driven stock changes remain pending. Standalone Playwright could not launch Chromium in the restricted environment. Quick add, persistence across reload and undo still require browser verification.

## US2 checkout, December 12, 2026

The preview test and React checkout suite initially failed before implementation. The full local run subsequently passed 35 pytest tests and four Vitest tests. Starlette emitted a TestClient deprecation warning. TypeScript and the Vite production build passed. Ruff passed for services, tests and scripts.

The persistence test closed and reopened both FastAPI application lifespans against the same isolated SQLite file. A two-pack and one medium fleece order with express shipping totaled $284.97. The replay returned the same receipt and order count. The medium quantity fell by one, the large stayed unchanged and pack stock fell by two. Separate tests covered conflicting submissions, duplicate quantities, exact shipping thresholds, a price change, payment failures and rollback after a forced line insertion failure.

In-app browser checks against disposable data exercised a declined 0002 attempt, retry with 4242, a $96.99 confirmation and refresh without a displayed receipt. An initial 390 px check measured 420 px document width. After separating checkout and product styles and restarting Vite, shipping and confirmation both measured 390 px. At 1280 px shipping used two columns.

Standalone Playwright could not start Chromium because macOS denied Mach port registration in this environment. No browser suite pass is claimed. Print preview, actual PDF output and browser automation remain pending. These checks are automated observations, not student review findings.

## US4 homepage checkpoint, December 12, 2026

Home.test.tsx first failed because the page was absent. After implementation, manage.py test passed 36 Python tests (one warning) and 5 Vitest tests. Ruff and the production build passed. The in-app browser measured 390 and 1440 px document widths at the matching viewports. Mobile category rows contained two, two and one tile, and desktop displayed five in one row. The desktop loaded all 12 homepage images. The winter link showed four gear items. The mobile fleece drawer disabled XL and required size selection. The mission link opened /about. Playwright discovered both new homepage scenarios with --list. They have not run in standalone Chromium. Full About and Contact acceptance checks remain pending.

## About Us (FR-20)

The initial component test failed on the missing About module. Following implementation, all six Vitest tests and the production build passed. In-app browser checks at 1440 and 390 pixels found no horizontal overflow. All four local portraits loaded at 480 pixels wide, aligned in one desktop row and stacked on mobile. The mobile Shop gear link opened /shop with 20 product cards. Standalone Playwright scenarios were added but have not been executed for this page.

## Contact Us (FR-21)

The contact test initially failed to resolve the missing module. After implementation 36 Python tests and 11 React tests passed with one Python warning. Ruff and the production build passed. Component tests checked that submissions with and without an order reference cleared fields and made no fetch, XMLHttpRequest.send or Storage.setItem calls.

In-app browser checks at 1440 and 390 pixels showed matching viewport and document widths, with two form columns on desktop and one on mobile. Empty submission showed four errors. Synthetic submissions with and without SS-2026-8F4K2M showed the simulation confirmation. Both homepage support links opened their respective answers. Playwright listed nine tests, including two new contact scenarios. Standalone Playwright execution remains pending.

## Phase 10 verification, December 12, 2026 ET

Setup succeeded in a disposable Git archive of the committed project on macOS using Python 3.12.10, Node 24.20.0 and npm 11.19.0. The working changes were then copied into that installation without the project database or generated originals. This checks the local candidate before commit. A fresh clone of the eventual public repository still needs verification.

| Check | Observed result |
|---|---|
| manage.py coverage, Pytest | 43 passed, 299 of 299 statements in services, shared and database. Test modules excluded. One Starlette warning about the httpx test client |
| manage.py coverage, Vitest | 20 passed across seven files. 337/359 lines (93.87%), 346/407 branches (85.01%) |
| manage.py lint and build | Ruff, ESLint, TypeScript and Vite passed after corrections |
| npm audit and pip-audit against requirements.lock | No known vulnerabilities reported at check time |
| manage.py e2e | 14 launch failures across six files. Chromium failed macOS Mach port registration before assertions. Alternate WebKit and Firefox launches also aborted. No axe or browser pass claimed |
| GitHub Actions | Workflow prepared locally. No hosted run |

The original React run covered 55.15% of lines. The additional journeys exercise cart restoration, undo, size selection, pricing consent, declines, retry keys and receipt behavior. A cart assertion initially ran before the persistence effect finished. Waiting for the stored value fixed that timing issue. TypeScript then rejected the test dialog helper's inferred receiver. Explicit HTMLDialogElement types fixed the build. Both coverage suites passed on rerun. Browser readiness checks were refined after the launch failure. Discovery alone does not verify their assertions.

### Live services and SQLite

Started both Uvicorn processes and Vite with manage.py start. The inventory request through port 5173 returned HTTP 200. Submitted the same two-line basket twice to port 8002 using distinct idempotency keys. Used manage.py inspect and compared SQLite iterdump output. Only the disposable database was reset.

| State | Ridgeline 28L | Rechargeable Headlamp | Orders |
|---|---:|---:|---:|
| Fresh seed | 18 | 1 | 0 |
| HTTP 201 | 17 | 0 | 1 |
| HTTP 409 STOCK_CHANGED | 17 | 0 | 1 |
| After restart | 17 | 0 | 1 |

SS-2026-FB775F contained one of each item at $89.99 and $39.99 with a $129.98 total. The dump after rejection matched the successful state exactly. Restart preserved that dump and inventory returned 200 again. This was an HTTP check independent of the browser.

For automated evidence see tests/integration/test_races.py for synchronized final-unit requests, rollback and lock handling, test_orders.py for validation and replay, test_persistence.py for storage, and frontend/src/app/journeys.test.tsx for React interactions. See [review](review.md) for open work.

### Terminal run and homepage correction, December 12 ET

Alex's Terminal run and the matching JUnit report show 12 of 14 passing in 22.6 seconds. Catalog, checkout, recovery, concurrent size conflict and store scenarios passed. The two failures were axe color-contrast findings on / at 390 and 1440 pixels. The rise keyframes applied 55% opacity to entire sections before scroll entry, including product names, prices, availability and mission text. Removed opacity from both keyframes while preserving translation and reduced-motion behavior. The production build passed. The isolated retest stopped at Chromium Mach port registration in the restricted workspace. Rerun python3 manage.py e2e in Terminal to verify both widths. No axe checks were disabled.

### Successful Terminal retest, December 12 at 10:17 PM ET

After the CSS correction, Alex ran python3 manage.py e2e. The local frontend/coverage/browser.xml records 14 tests in 20.033436 seconds with zero failures, errors or skips. See prompt 135 for terminal evidence. Both 390 and 1440 pixel checks passed on home, About, Contact, shop, product 1, cart and checkout entry. Automated axe checks cover selected WCAG rules. Receipt print styling was emulated without saving a PDF.

Vite initially forwarded the Playwright readiness request for /api/v1/products before Uvicorn accepted connections on port 8001. Both APIs started, the readiness probe recovered and all tests ran. The startup message required no manual intervention.

## Phase 11 handoff check for 5af4d14

On December 12, 2026 ET, Codex extracted only the files in commit 5af4d14 with git archive. No local image originals, environment file, SQLite database or installed dependencies were copied. Python and npm could reuse package download caches. On macOS with Python 3.12.10, Node 24.20.0 and npm 11.19.0, manage.py check, setup, inspect, lint, build and coverage succeeded. Pytest passed 43 tests with one warning and 299/299 statements covered. Vitest passed 20 tests with 337/359 lines covered.

Using the archived copy's isolated database, start served inventory through Vite with HTTP 200. A two-item purchase returned HTTP 201 and SS-2026-B475A2. A distinct order for the same basket returned HTTP 409 STOCK_CHANGED. The SQLite dump was identical after rejection and restart. Reset was exercised only on this disposable copy. The 14 browser passes above are from Alex's Terminal run before commit. Hosted CI and a public clone have not been verified.

## Final local checks, December 13, 2026

After the Contact banner change, check, lint, build and coverage passed. Pytest reported 43 passes and one warning, with 299/299 statements covered. Vitest reported 20 passes with 337/359 lines covered. The prior 14-test Playwright result predates the new banner. The preview server was stopped to free all three ports for the final browser retest.

Alex reran python3 manage.py e2e on December 13 after the banner revision. The saved frontend/coverage/browser.xml recorded 14 test cases across six suites in 16.34 seconds, with zero failures, errors or skipped tests. This includes both accessibility widths and the Contact page scenarios. See prompt 155.

## First GitHub Actions run, December 13, 2026

[Run 49138600188](https://github.com/alextheis/summit-supply/actions/runs/49138600188) on 152d4a9 recorded 13 passes and one failure in the browser suite. At 390 pixels, the generic Quick add locator matched multiple buttons immediately after typing fleece. The test now waits for a single result and targets the exact Alpine Fleece Jacket button at both widths. No storefront code changed. Hosted retest pending.

[Run 49138972930](https://github.com/alextheis/summit-supply/actions/runs/49138972930) on commit 5dc2327 completed successfully after the catalog test change. The local JUnit report recorded 14 passes in 16.97 seconds with no failures, skips or errors.
