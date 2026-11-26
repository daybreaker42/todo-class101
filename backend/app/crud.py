from sqlalchemy.orm import Session

from app.models import Todo
from app.schemas import TodoCreate, TodoUpdate


def list_todos(db: Session) -> list[Todo]:
    """Return all Todo items ordered by creation id."""
    return db.query(Todo).order_by(Todo.id.asc()).all()


def get_todo(db: Session, todo_id: int) -> Todo | None:
    """Return a single Todo item by id, or None if not found."""
    return db.query(Todo).filter(Todo.id == todo_id).first()


def save_todo(db: Session, todo_in: TodoCreate) -> Todo:
    """Create and persist a new Todo item in the database."""
    todo = Todo(title=todo_in.title, completed=todo_in.completed)
    db.add(todo)
    db.commit()
    db.refresh(todo)
    return todo


def update_todo(db: Session, todo: Todo, todo_in: TodoUpdate) -> Todo:
    """Apply partial updates to an existing Todo item and persist changes."""
    if todo_in.title is not None:
        todo.title = todo_in.title
    if todo_in.completed is not None:
        todo.completed = todo_in.completed
    db.commit()
    db.refresh(todo)
    return todo


def delete_todo(db: Session, todo: Todo) -> None:
    """Remove an existing Todo item from the database."""
    db.delete(todo)
    db.commit()
