"""Authentication and authorization tests."""

from fastapi.testclient import TestClient


def test_student_registration_login_and_me(client: TestClient) -> None:
    reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Aarav Sharma",
            "email": "aarav@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    assert reg.status_code == 201
    data = reg.json()
    assert data["user"]["email"] == "aarav@example.com"
    assert data["user"]["role"] == "student"
    assert "access_token" in data

    # Duplicate email fails with 409
    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Aarav Duplicate",
            "email": "aarav@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    assert dup.status_code == 409

    # Login succeeds
    login = client.post(
        "/api/auth/login",
        json={"email": "aarav@example.com", "password": "Password123!", "remember_me": True},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    # /me returns current user
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["full_name"] == "Aarav Sharma"


def test_invalid_login_and_unauthenticated_access(client: TestClient) -> None:
    bad_login = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "WrongPassword123"},
    )
    assert bad_login.status_code == 401

    unauth_me = client.get("/api/auth/me")
    assert unauth_me.status_code == 401
