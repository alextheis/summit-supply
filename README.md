# Summit Supply

Alexander Theis · CSE 5234 · Option 1 · Individual project

Phase 5 foundation preview. The database, API entry points and React navigation shell are available. Catalog and checkout functionality are still pending.

## Local development

From the repository root use Python 3.12 and Node 24 with npm. Initial setup downloads Python packages, frontend dependencies and Playwright Chromium. On Windows substitute `py -3.12` for `python3`. Only macOS has been exercised so far.

```sh
python3 manage.py check
python3 manage.py setup
python3 manage.py start
```

Open [the shell](http://localhost:5173), [inventory documentation](http://localhost:8001/docs) and [order documentation](http://localhost:8002/docs). Press Ctrl+C to stop. If a port is busy, stop the process using that port before restarting. If downloading packages times out, check connectivity and rerun setup. Existing configuration and seeded inventory are preserved.

Run `python3 manage.py test` for current Python and React tests. Use `python3 manage.py inspect` to view stock and order summaries. Stop the services before running `python3 manage.py reset`. Typing RESET deletes demonstration orders and restores seed stock. Use synthetic data only.

See [verification](docs/verification.md), [tasks](specs/001-summit-supply/tasks.md), [plan](specs/001-summit-supply/plan.md), [specification](specs/001-summit-supply/spec.md), [constitution](.specify/memory/constitution.md) and [prompt history](docs/prompt-log.md). GitHub Spec Kit 1.5.1.dev0 configuration is in .specify. The Codex integration files are preserved in spec-kit-codex/skills because the workspace restricts .agents.
