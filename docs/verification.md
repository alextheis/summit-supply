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
