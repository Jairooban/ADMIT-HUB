"""Tests for student academic profiles, ML predictions, and prediction history isolation."""

from fastapi.testclient import TestClient


def _register_and_get_headers(client: TestClient, email: str, name: str = "Student User") -> dict:
    resp = client.post(
        "/api/auth/register",
        json={
            "full_name": name,
            "email": email,
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    assert resp.status_code == 201
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_profile_validation_and_persistence(client: TestClient) -> None:
    headers = _register_and_get_headers(client, "profile@example.com", "Priya Nair")

    # Initial profile is 0% complete
    initial = client.get("/api/students/profile", headers=headers)
    assert initial.status_code == 200
    assert initial.json()["completion_percentage"] == 0

    # Invalid GRE score (> 340) must fail
    invalid = client.put(
        "/api/students/profile",
        headers=headers,
        json={
            "gre_score": 360,
            "toefl_score": 110,
            "university_rating": 4,
            "sop": 4.0,
            "lor": 4.0,
            "cgpa": 8.9,
            "research": True,
        },
    )
    assert invalid.status_code == 422

    # Valid profile update persists
    valid = client.put(
        "/api/students/profile",
        headers=headers,
        json={
            "gre_score": 324,
            "toefl_score": 112,
            "university_rating": 4,
            "sop": 4.5,
            "lor": 4.0,
            "cgpa": 9.1,
            "research": True,
            "target_degree": "M.S. Computer Science",
            "preferred_country": "United States",
        },
    )
    assert valid.status_code == 200
    assert valid.json()["completion_percentage"] == 100
    assert valid.json()["is_complete"] is True
    assert valid.json()["gre_score"] == 324


def test_ml_prediction_and_history_isolation(client: TestClient) -> None:
    h1 = _register_and_get_headers(client, "s1@example.com", "Student One")
    h2 = _register_and_get_headers(client, "s2@example.com", "Student Two")

    pred = client.post(
        "/api/predictions/predict",
        headers=h1,
        json={
            "gre_score": 330,
            "toefl_score": 115,
            "university_rating": 4,
            "sop": 4.5,
            "lor": 4.5,
            "cgpa": 9.3,
            "research": True,
            "save_to_profile": True,
        },
    )
    assert pred.status_code == 201
    p_data = pred.json()
    assert 0.0 <= p_data["predicted_probability"] <= 1.0
    assert p_data["chance_category"] in {
        "Higher estimated chance",
        "Moderate estimated chance",
        "Lower estimated chance",
    }
    assert len(p_data["factor_impacts"]) == 7
    pred_id = p_data["id"]

    # Student 1 sees their prediction in history and dashboard
    hist1 = client.get("/api/predictions/history", headers=h1)
    assert hist1.status_code == 200
    assert len(hist1.json()) == 1

    dash1 = client.get("/api/students/dashboard", headers=h1)
    assert dash1.status_code == 200
    assert dash1.json()["total_predictions"] == 1
    assert dash1.json()["profile_completion_percentage"] == 100

    # Student 2 cannot view Student 1's prediction detail
    forbidden = client.get(f"/api/predictions/{pred_id}", headers=h2)
    assert forbidden.status_code == 404
