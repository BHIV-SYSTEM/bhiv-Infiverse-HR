"""
Root conftest.py for backend/tests/

Provides global fixture isolation for tests that import the gateway's database
module, which contains Motor (AsyncIOMotorClient) globals bound to specific
asyncio event loops.

This fixes CV Builder batch isolation failures when tests run after other
test suites that import the gateway database module.
"""

import sys
import os

import pytest


# Ensure the gateway service is importable when this conftest is collected.
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATEWAY_DIR = os.path.join(BACKEND_DIR, "services", "gateway")
for _p in (os.path.dirname(BACKEND_DIR), GATEWAY_DIR):
    if _p not in sys.path:
        sys.path.insert(0, _p)


@pytest.fixture(autouse=True)
def _reset_motor_globals():
    """Tear down any stale Motor client/db globals around every test.

    Runs before the test body (yielded) so any in-test import of database
    starts from a clean state, and again after to leave things clean for the
    next suite.
    """
    _close_motor()
    yield
    _close_motor()


def _close_motor() -> None:
    """Close and reset Motor globals if the module is already imported."""
    try:
        import app.database as _db  # type: ignore[import]

        # Close the client gracefully (Motor flushes its pool).
        client = getattr(_db, "_mongo_client", None)
        if client is not None:
            try:
                client.close()
            except Exception:
                pass
        _db._mongo_client = None
        _db._mongo_db = None
    except Exception:
        # Module not yet imported — nothing to reset.
        pass