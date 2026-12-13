# Summit Supply | Local quickstart

See the [README](../../README.md) for installation, coverage paths and troubleshooting. Use the [demo guide](../../docs/demo.md) for the recorded walkthrough.

## First run

From the repository root, use Python 3.12 and Node.js with npm. The planning machine has Node 24. Use python3 on macOS or Linux, or py -3.12 on Windows, in place of python as appropriate. Initial installation needs internet access. Playwright may require additional operating system libraries.

1. Run `python manage.py check` to check prerequisites.
2. Run `python manage.py setup` to prepare the virtual environment, install dependencies and browser tooling, create missing local configuration and initialize a new SQLite database. Repeat setup must preserve existing orders and configuration.
3. Run `python manage.py start` and keep the terminal open. Visit http://localhost:5173 and the API documentation at http://localhost:8001/docs (inventory) and http://localhost:8002/docs (orders). Ctrl+C stops all three processes.

## Verify the demonstration

Use a second terminal at the repository root. Run `python manage.py inspect` before and after each action. On a fresh seed expect 20 products, 48 variants and 285 units. Inspect inventory quantities, order confirmations, lines and totals without exposing customer details.

In two separate browser profiles, add the last Rechargeable Headlamp. Add socks to the second cart too. Use Fill Demo Data and an approved simulated payment in both. Reach review in both before submitting the first. Confirm one new order and zero headlamps. Submit the second and verify rejection, unchanged socks stock and no second order. Restart and inspect again to verify persistence.

## Other commands

- `python manage.py e2e` runs Playwright on temporary data. Stop the development server first.
- `python manage.py test` runs automated tests with isolated databases.
- `python manage.py coverage` generates coverage reports.
- `python manage.py lint` runs static checks.
- `python manage.py build` builds the frontend.
- `python manage.py reset` restores the seed and deletes local demonstration orders after confirmation. Stop services first and preserve any evidence needed before resetting.

No AWS credentials or Docker required. See [verification results](../../docs/verification.md) for tested versions and limitations.
