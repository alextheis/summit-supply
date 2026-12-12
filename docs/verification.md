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
