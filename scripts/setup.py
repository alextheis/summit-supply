"""Bootstrap using only the Python standard library."""

import os
import shutil
import subprocess
import sys
import venv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "frontend"
ENV = ROOT / ".venv"
PYTHON = ENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def configure(target):
    try:
        with target.open("xb") as stream:
            stream.write((ROOT / ".env.example").read_bytes())
    except FileExistsError:
        if not target.is_file():
            raise


def check():
    print(f"Python {sys.version.split()[0]}")
    if sys.version_info[:2] != (3, 12):
        raise RuntimeError("Use Python 3.12 for this project.")
    for program, label in (("node", "Node"), ("npm", "npm")):
        executable = shutil.which(program)
        if not executable:
            raise RuntimeError(f"Install {program} and add it to PATH.")
        version = subprocess.check_output([executable, "--version"], text=True).strip()
        print(f"{label} {version}")
        if program == "node":
            major, minor, *_ = map(int, version.lstrip("v").split("."))
            if not ((major == 20 and minor >= 19) or (major == 22 and minor >= 13) or major >= 24):
                raise RuntimeError(
                    "Use Node 24 (tested), 22.13+ or 20.19+ for the frontend tooling."
                )


def setup():
    check()
    if not PYTHON.exists():
        venv.EnvBuilder(with_pip=True).create(ENV)
    subprocess.run(
        [PYTHON, "-m", "pip", "install", "-r", "requirements.lock"], cwd=ROOT, check=True
    )
    subprocess.run(
        [
            shutil.which("npm"),
            "ci",
            "--no-audit",
            "--no-fund",
            "--fetch-timeout=45000",
            "--prefer-offline",
        ],
        cwd=WEB,
        check=True,
    )
    subprocess.run(
        [shutil.which("node"), "node_modules/@playwright/test/cli.js", "install", "chromium"],
        cwd=WEB,
        env={**os.environ, "PLAYWRIGHT_BROWSERS_PATH": str(ROOT / ".cache/browsers")},
        check=True,
    )
    configure(ROOT / ".env")
    database("initialize")


def database(action):
    if not PYTHON.exists():
        raise RuntimeError("Run setup first.")
    subprocess.run([PYTHON, "-m", "scripts.database", action], cwd=ROOT, check=True)
