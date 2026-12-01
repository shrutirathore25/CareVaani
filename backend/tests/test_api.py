from fastapi.testclient import TestClient

from app.main import app


def test_api():
    with TestClient(app) as c:
        assert c.get("/health").status_code == 200
        assert len(c.get("/departments").json()) == 11
        assert c.get("/departments/9").json()["name"] == "Cardiology"
        assert c.get("/departments/999").status_code == 404
        assert c.get("/departments/search", params={"q": "heart"}).json()[0]["id"] == 9
        assert len(c.get("/appointments").json()) == 2
        assert c.get("/patient-journey").json()["current_step"] == 2
        assert len(c.get("/hospital/map").json()["rooms"]) == 11
        r = c.post("/assistant/chat", json={"message": "Where is Cardiology?", "language": "en"}).json()
        assert r["department"]["id"] == 9 and r["highlight"]["floor"] == 2
        assert c.post("/assistant/chat", json={"message": ""}).status_code == 422
