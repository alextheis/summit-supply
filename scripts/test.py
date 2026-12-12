import os
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from scripts.setup import PYTHON, ROOT, WEB


def test():
    with TemporaryDirectory() as folder:
        env = dict(os.environ, DATABASE_PATH=str(Path(folder) / "test.sqlite3"))
        subprocess.run([PYTHON, "-m", "pytest", "-q"], cwd=ROOT, env=env, check=True)
        subprocess.run(
            [shutil.which("node"), "node_modules/vitest/vitest.mjs", "run"],
            cwd=WEB,
            env=env,
            check=True,
        )
