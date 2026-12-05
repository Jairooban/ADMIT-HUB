"""Tests for college recommendations, saved colleges, comparison, and admin RBAC."""

from fastapi.testclient import TestClient


def _register_student(client: TestClient, email: str) -> dict:
    resp = client.post(
        "/api/auth/register",
        json={
            "full_name": "College Tester",
            "email": email,
            "password": "Password123!",
            "confirm_password": "Password123!",
        },
    )
    assert resp.status_code == 201
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def test_recommendations_save_and_compare(client: TestClient) -> None:
    headers = _register_student(client, "colleges@example.com")

    # Save academic profile first
    client.put(
        "/api/students/profile",
        headers=headers,
        json={
            "gre_score": 320,
            "toefl_score": 106,
            "university_rating": 4,
            "sop": 4.0,
            "lor": 4.0,
            "cgpa": 8.7,
            "research": True,
        },
    )

    recs = client.get("/api/colleges/recommendations", headers=headers)
    assert recs.status_code == 200
    rec_data = recs.json()
    assert rec_data["has_profile"] is True
    total_recs = len(rec_data["ambitious"]) + len(rec_data["target"]) + len(rec_data["safer"])
    assert total_recs >= 5

    # List colleges and save two, then compare
    colleges_resp = client.get("/api/colleges", headers=headers)
    assert colleges_resp.status_code == 200
    colleges = colleges_resp.json()["items"]
    assert len(colleges) >= 2
    c1_id, c2_id = colleges[0]["id"], colleges[1]["id"]

    save_resp = client.post(
        "/api/saved-colleges",
        headers=headers,
        json={"college_id": c1_id, "notes": "Top choice"},
    )
    assert save_resp.status_code == 201

    saved_list = client.get("/api/saved-colleges", headers=headers)
    assert saved_list.status_code == 200
    assert len(saved_list.json()) == 1

    cmp_resp = client.post(
        "/api/colleges/compare",
        headers=headers,
        json={"college_ids": [c1_id, c2_id]},
    )
    assert cmp_resp.status_code == 200
    assert len(cmp_resp.json()["colleges"]) == 2

    del_resp = client.delete(f"/api/saved-colleges/{c1_id}", headers=headers)
    assert del_resp.status_code == 204


def test_admin_rbac_and_college_crud(client: TestClient, admin_headers: dict) -> None:
    student_headers = _register_student(client, "normal_student@example.com")

    # Student must be blocked from admin endpoints and college mutations
    assert client.get("/api/admin/dashboard", headers=student_headers).status_code == 403
    assert client.get("/api/admin/users", headers=student_headers).status_code == 403
    assert client.get("/api/admin/statistics", headers=student_headers).status_code == 403
    assert (
        client.post(
            "/api/colleges",
            headers=student_headers,
            json={
                "name": "Unauthorized Univ",
                "location": "City",
                "country": "USA",
                "website": "https://example.edu",
                "min_gre": 300,
                "min_toefl": 90,
                "min_cgpa": 7.5,
            },
        ).status_code
        == 403
    )

    # Admin can create, update, delete colleges and view dashboard/stats
    created = client.post(
        "/api/colleges",
        headers=admin_headers,
        json={
            "name": "Verified Tech University",
            "location": "Austin, TX",
            "country": "United States",
            "website": "https://verified-tech.example.edu",
            "min_gre": 318,
            "min_toefl": 102,
            "min_cgpa": 8.5,
            "min_university_rating": 3,
            "tuition_fee_usd": 41000,
            "is_verified": True,
            "data_source_label": "Verified Official Portal",
            "courses": [
                {"name": "M.S. in Computer Science", "degree_level": "MS", "duration_months": 24}
            ],
        },
    )
    assert created.status_code == 201
    cid = created.json()["id"]

    updated = client.put(
        f"/api/colleges/{cid}",
        headers=admin_headers,
        json={"min_gre": 320},
    )
    assert updated.status_code == 200
    assert updated.json()["min_gre"] == 320

    dash = client.get("/api/admin/dashboard", headers=admin_headers)
    assert dash.status_code == 200
    assert dash.json()["total_colleges"] >= 1

    stats = client.get("/api/admin/statistics", headers=admin_headers)
    assert stats.status_code == 200
    assert "r2_score" in stats.json()["ml_metrics"]

    deleted = client.delete(f"/api/colleges/{cid}", headers=admin_headers)
    assert deleted.status_code == 204
