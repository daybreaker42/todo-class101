from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.config import settings
from app.crud import delete_todo, get_todo, list_todos, save_todo, update_todo
from app.database import get_db, init_db
from app.schemas import TodoCreate, TodoResponse, TodoUpdate


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Initialize database tables and optional sample data on startup."""
    init_db()
    yield


app = FastAPI(
    title="Todo Class 101 API",
    version="1.0.0",
    description="개발 입문 CLASS 101 실습용 Todo List REST API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok"}


@app.get("/todos", response_model=list[TodoResponse], tags=["Todos"])
def read_todos(db: Session = Depends(get_db)) -> list[TodoResponse]:
    """Retrieve all Todo items."""
    return list_todos(db)


@app.get("/todos/{todo_id}", response_model=TodoResponse, tags=["Todos"])
def read_todo(todo_id: int, db: Session = Depends(get_db)) -> TodoResponse:
    """Retrieve a single Todo item by id."""
    todo = get_todo(db, todo_id)
    if todo is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="해당 Todo를 찾을 수 없습니다.",
        )
    return todo


@app.post("/todos", response_model=TodoResponse, status_code=status.HTTP_201_CREATED, tags=["Todos"])
def create_todo(todo: TodoCreate, db: Session = Depends(get_db)) -> TodoResponse:
    """Create a new Todo item."""
    return save_todo(db, todo)


@app.patch("/todos/{todo_id}", response_model=TodoResponse, tags=["Todos"])
def patch_todo(
    todo_id: int,
    todo_in: TodoUpdate,
    db: Session = Depends(get_db),
) -> TodoResponse:
    """Update an existing Todo item's title or completion status."""
    todo = get_todo(db, todo_id)
    if todo is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="해당 Todo를 찾을 수 없습니다.",
        )
    return update_todo(db, todo, todo_in)


@app.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Todos"])
def remove_todo(todo_id: int, db: Session = Depends(get_db)) -> Response:
    """Delete an existing Todo item."""
    todo = get_todo(db, todo_id)
    if todo is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="해당 Todo를 찾을 수 없습니다.",
        )
    delete_todo(db, todo)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
