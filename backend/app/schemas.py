from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class TodoCreate(BaseModel):
    """Request payload for creating a new Todo item."""

    title: str = Field(..., min_length=1, max_length=200)
    completed: bool = False

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("할 일 제목을 입력해 주세요.")
        return stripped


class TodoUpdate(BaseModel):
    """Request payload for updating an existing Todo item."""

    title: str | None = Field(default=None, min_length=1, max_length=200)
    completed: bool | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("할 일 제목을 입력해 주세요.")
        return stripped

    @model_validator(mode="after")
    def ensure_any_field_present(self) -> "TodoUpdate":
        if self.title is None and self.completed is None:
            raise ValueError("수정할 항목(title 또는 completed)을 하나 이상 입력해 주세요.")
        return self


class TodoResponse(BaseModel):
    """Response representation of a Todo item."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    completed: bool
    created_at: datetime
    updated_at: datetime
