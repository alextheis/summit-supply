from pathlib import Path

from fastapi import Request
from sqlalchemy import create_engine, event
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session


def connect(path: Path):
    engine = create_engine(URL.create("sqlite", database=str(path)), connect_args={"timeout": 3})

    @event.listens_for(engine, "connect")
    def enable_keys(connection, _):
        connection.execute("PRAGMA foreign_keys=ON")

    return engine


def session(request: Request):
    """A separate session per request. The caller owns the transaction."""
    with Session(request.app.state.engine) as current:
        yield current
