"""Disposable storefront for Playwright. Refuse to reuse occupied development ports."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from database.seed import initialize
from scripts.start import start
from shared.database import connect

if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        path = Path(folder) / "browser.sqlite3"
        os.environ["DATABASE_PATH"] = str(path)
        engine = connect(path)
        initialize(engine)
        engine.dispose()
        start()
