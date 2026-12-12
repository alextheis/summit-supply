import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


class BootstrapTests(unittest.TestCase):
    def test_check_from_another_directory(self):
        with TemporaryDirectory() as folder:
            command = [sys.executable, str(ROOT / "manage.py"), "check"]
            result = subprocess.run(
                command, cwd=folder, check=False, capture_output=True, text=True
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            for runtime in ("Python", "Node", "npm"):
                self.assertIn(runtime, result.stdout)

    def test_configuration_survives_setup(self):
        from scripts.setup import configure

        with TemporaryDirectory() as folder:
            target = Path(folder) / ".env"
            configure(target)
            self.assertEqual(target.read_bytes(), (ROOT / ".env.example").read_bytes())
            target.write_text("PORT=5000")
            configure(target)
            self.assertEqual(target.read_text(), "PORT=5000")
