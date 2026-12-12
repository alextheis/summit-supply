import pytest

from database.seed import initialize
from shared.database import connect


@pytest.fixture
def db(tmp_path):
    engine = connect(tmp_path / "isolated.db")
    initialize(engine)
    yield engine
    engine.dispose()
