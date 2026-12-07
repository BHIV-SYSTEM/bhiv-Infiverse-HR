"""
conftest.py for backend/tests/cv/

Isolates Motor (AsyncIOMotorClient) global state between CV Builder tests
so that batch execution after Pravesh Bridge (or any other test suite that
imports the gateway database module) does not cause event-loop reuse errors.

Root cause: ``backend/services/gateway/app/database.py`` keeps module-level
globals ``_mongo_client`` and ``_mongo_db``.  Motor binds a client to the
asyncio event loop running at construction time.  When pytest-asyncio (with
``asyncio_mode = auto``) creates a fresh loop per test function the stale
globals from a prior suite hold a reference to the old loop, causing Motor
operations to fail in ``get_cv_store()`` before the exception-based fallback
to InMemoryCVStore fires.

Fix: a function-scoped autouse fixture tears down the Motor globals after
every test so each test inherits a clean slate.  Because the CV Builder
test suite forces ``DATABASE_URL`` / ``MONGODB_URI`` to be absent (via the
``configured`` fixture in test_cv_builder.py) the client is never actually
recreated — the teardown just ensures the globals can't leak into the next
test across test-file boundaries.
"""

import sys
import os

import pytest

# Ensure the gateway service is importable when this conftest is collected.
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GATEWAY_DIR = os.path.join(BACKEND_DIR, "services", "gateway")
for _p in (os.path.dirname(BACKEND_DIR), GATEWAY_DIR):
    if _p not in sys.path:
        sys.path.insert(0, _p)


@pytest.fixture(autouse=True)
def _reset_motor_globals():
    """Tear down any stale Motor client/db globals around every CV test.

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
