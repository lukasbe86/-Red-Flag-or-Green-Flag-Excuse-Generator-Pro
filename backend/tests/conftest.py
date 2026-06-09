import os
import pytest

# Set required env vars before any app imports
os.environ.setdefault("GEMINI_API_KEY_PRIMARY", "test-gemini-key-primary")
os.environ.setdefault("GEMINI_API_KEY_SECONDARY", "test-gemini-key-secondary")
os.environ.setdefault("SECRET_KEY", "test-secret-key-min-32-chars-long-for-testing")
os.environ.setdefault("ALGORITHM", "HS256")
os.environ.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "60")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from core.database import Base, get_db
from main import app

# Use the DATABASE_URL from environment (set by CI) or fall back to test default
DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql://test_user:test_password@localhost:5432/test_db"
)

engine = create_engine(DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(setup_db):
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
