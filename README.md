# Summit Supply

Alexander Theis · CSE 5234 · Option 1 · Individual project

The shop at http://127.0.0.1:5173/shop reads the inventory API and supports search, filters, product details and a persistent cart. Guest checkout supports simulated payment, review and a printable receipt.

## Local development

From the repository root use Python 3.12 and Node 24 with npm. Initial setup downloads Python packages, frontend dependencies and Playwright Chromium. On Windows substitute `py -3.12` for `python3`. Only macOS has been exercised so far.

```sh
python3 manage.py check
python3 manage.py setup
python3 manage.py start
```

Open [the storefront](http://localhost:5173), [inventory documentation](http://localhost:8001/docs) and [order documentation](http://localhost:8002/docs). Press Ctrl+C to stop. If a port is busy, stop the process using that port before restarting. If downloading packages times out, check connectivity and rerun setup. Existing configuration and seeded inventory are preserved.

Run `python3 manage.py test` for current Python and React tests. Use `python3 manage.py inspect` to view stock and order summaries. Stop the services before running `python3 manage.py reset`. Typing RESET deletes demonstration orders and restores seed stock. Use synthetic data only.

See [verification](docs/verification.md), [tasks](specs/001-summit-supply/tasks.md), [plan](specs/001-summit-supply/plan.md), [specification](specs/001-summit-supply/spec.md), [constitution](.specify/memory/constitution.md) and [prompt history](docs/prompt-log.md). GitHub Spec Kit 1.5.1.dev0 configuration is in .specify. The Codex integration files are preserved in spec-kit-codex/skills because the workspace restricts .agents.


## Demonstrating checkout

Use synthetic details only. Starting with an empty cart and fresh seed data, add one Ridgeline 28L Daypack. Select View cart, Checkout and Fill Demo Data. Continue with Standard delivery. The $89.99 pack plus $7 shipping totals $96.99. Standard shipping becomes free at a merchandise subtotal of $100, including exactly $100. Express always costs $15.

Select Visa ending 0002 for a decline or Mastercard ending 9999 for a processing error. Review and place the simulated order. The cart should remain intact. Go back and choose Visa ending 4242 or Mastercard ending 5555, then review and place the order. Use Print / Save as PDF before refreshing. The receipt is held in memory and refreshing removes it. Use `python3 manage.py inspect` to check persisted orders and remaining stock. If the status is uncertain, retry with the same details in the same tab.

## Verification from the repository root

Run each command after setup. A nonzero exit means a check needs attention.

| Command | What to check |
|---|---|
| `python3 manage.py lint` | Ruff and ESLint finish without errors |
| `python3 manage.py build` | TypeScript passes and Vite writes frontend/dist |
| `python3 manage.py coverage` | Pytest and Vitest both pass. Open coverage/python/index.html and frontend/coverage/index.html |
| `python3 manage.py e2e` | Chromium exercises the storefront on isolated data. Review frontend/coverage/browser.xml |

Run coverage before browser tests because Vitest clears its output folder. For the recording, follow the [two-profile walkthrough](docs/demo.md). See the [rubric review](docs/review.md) for outstanding checks.

## Browser tests

Stop the local development server with Ctrl+C first. After setup, run the following from the repository root.

```sh
python3 manage.py e2e
```

Playwright starts the services and Vite on ports 8001, 8002 and 5173 using a disposable SQLite database. The test runner uses the Chromium installation from setup. Run it in a terminal that permits Chromium to launch. The Python and Vitest command above runs independently of the browser suite.

On Linux with missing Chromium libraries, run `cd frontend`, then `npx playwright install-deps chromium` and return to the root with `cd ..`. This may require administrator access. If Chromium reports a macOS Mach port permission error, use a regular Terminal window outside the restricted session. A browser launch failure leaves browser assertions unverified. Resetting SQLite does not clear browser storage. Use fresh profiles or clear the site data for a repeatable demo.
