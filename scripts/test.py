"""Local and CI checks. Use a temporary database for backend tests."""

import os
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from scripts.setup import PYTHON, ROOT, WEB


def frontend(script, *args, env=None):
    subprocess.run(
        [shutil.which("node"), "node_modules/" + script, *args], cwd=WEB, env=env, check=True
    )


def test(coverage=False):
    with TemporaryDirectory() as folder:
        env = dict(os.environ, DATABASE_PATH=str(Path(folder) / "test.sqlite3"))
        flags = []
        if coverage:
            (ROOT / "coverage").mkdir(exist_ok=True)
            flags = [
                "--cov=services",
                "--cov=database",
                "--cov=shared",
                "--cov-report=term-missing",
                "--cov-report=html:coverage/python",
                "--cov-report=xml:coverage/python.xml",
                "--cov-fail-under=90",
                "--junitxml=coverage/pytest.xml",
            ]
        subprocess.run([PYTHON, "-m", "pytest", "-q", *flags], cwd=ROOT, env=env, check=True)
        frontend("vitest/vitest.mjs", "run", *(["--coverage"] if coverage else []), env=env)


def lint():
    subprocess.run(
        [
            PYTHON,
            "-m",
            "ruff",
            "check",
            "manage.py",
            "database",
            "scripts",
            "services",
            "shared",
            "tests",
        ],
        cwd=ROOT,
        check=True,
    )
    frontend("eslint/bin/eslint.js", "src", "tests", "vite.config.ts", "playwright.config.ts")


def build():
    frontend("typescript/bin/tsc", "--noEmit")
    frontend("vite/bin/vite.js", "build")


def e2e():
    frontend("@playwright/test/cli.js", "test")
