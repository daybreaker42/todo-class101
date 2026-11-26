import os

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["SEED_SAMPLE_DATA"] = "false"

from fastapi.testclient import TestClient
import pytest

from app.database import Base, SessionLocal, engine, seed_initial_todos
from main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_database():
    """Reset the in-memory SQLite tables before each test."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_and_list_todos():
    create_response = client.post("/todos", json={"title": "프로젝트 실행하기"})
    assert create_response.status_code == 201
    created = create_response.json()
    assert created["title"] == "프로젝트 실행하기"
    assert created["completed"] is False
    assert isinstance(created["id"], int)

    list_response = client.get("/todos")
    assert list_response.status_code == 200
    todos = list_response.json()
    assert len(todos) == 1
    assert todos[0]["title"] == "프로젝트 실행하기"


def test_create_todo_rejects_blank_title():
    empty_response = client.post("/todos", json={"title": ""})
    assert empty_response.status_code == 422

    whitespace_response = client.post("/todos", json={"title": "   "})
    assert whitespace_response.status_code == 422


def test_update_todo_title_and_completed():
    created = client.post("/todos", json={"title": "초기 제목"}).json()
    todo_id = created["id"]

    patch_completed = client.patch(f"/todos/{todo_id}", json={"completed": True})
    assert patch_completed.status_code == 200
    assert patch_completed.json()["completed"] is True
    assert patch_completed.json()["title"] == "초기 제목"

    patch_title = client.patch(f"/todos/{todo_id}", json={"title": "  수정된 제목  "})
    assert patch_title.status_code == 200
    assert patch_title.json()["title"] == "수정된 제목"
    assert patch_title.json()["completed"] is True


def test_update_todo_rejects_empty_payload():
    created = client.post("/todos", json={"title": "검증용 항목"}).json()
    todo_id = created["id"]

    response = client.patch(f"/todos/{todo_id}", json={})
    assert response.status_code == 422


def test_delete_todo_and_404():
    created = client.post("/todos", json={"title": "삭제 대상"}).json()
    todo_id = created["id"]

    delete_response = client.delete(f"/todos/{todo_id}")
    assert delete_response.status_code == 204

    get_response = client.get(f"/todos/{todo_id}")
    assert get_response.status_code == 404

    delete_again = client.delete(f"/todos/{todo_id}")
    assert delete_again.status_code == 404


def test_seed_initial_todos_runs_once():
    db = SessionLocal()
    try:
        seed_initial_todos(db)
        seed_initial_todos(db)
    finally:
        db.close()

    todos = client.get("/todos").json()
    assert len(todos) == 4
    assert sum(1 for item in todos if item["completed"]) == 1
    assert todos[0]["title"] == "GitHub에서 프로젝트 가져오기"
