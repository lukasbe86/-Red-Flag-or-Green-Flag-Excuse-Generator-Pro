"""Basic smoke tests for the FastAPI application."""


def test_root_returns_ok(client):
    """Root endpoint should return status ok."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"


def test_root_lists_apps(client):
    """Root endpoint should list both apps."""
    response = client.get("/")
    data = response.json()
    assert "Red Flag Green Flag" in data["apps"]
    assert "Excuse App" in data["apps"]


def test_docs_accessible(client):
    """OpenAPI docs should be reachable."""
    response = client.get("/docs")
    assert response.status_code == 200


def test_register_missing_fields(client):
    """Register with missing fields should return 422."""
    response = client.post("/api/auth/register", json={})
    assert response.status_code == 422


def test_login_invalid_credentials(client):
    """Login with wrong credentials should return 401 or 422."""
    response = client.post(
        "/api/auth/login",
        data={"username": "nobody@test.com", "password": "wrong"},
    )
    assert response.status_code in (401, 422)
