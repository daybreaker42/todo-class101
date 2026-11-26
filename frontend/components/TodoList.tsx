"use client";

import { FormEvent, KeyboardEvent, useEffect, useState } from "react";

import { createTodo, deleteTodo, getTodos, updateTodo } from "@/lib/api";
import type { Todo } from "@/types/todo";

type TodoFilter = "all" | "active" | "done";

const FILTER_OPTIONS: { value: TodoFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "active", label: "진행 중" },
  { value: "done", label: "완료" },
];

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadInitialTodos() {
      try {
        setLoading(true);
        setErrorMessage(null);
        const data = await getTodos();
        if (!ignore) {
          setTodos(data);
        }
      } catch (error) {
        if (!ignore) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "할 일 목록을 불러오는 중 오류가 발생했습니다.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadInitialTodos();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleAddTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      setErrorMessage("할 일 제목을 입력해 주세요.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage(null);
      const created = await createTodo({ title: trimmed });
      setTodos((prev) => [...prev, created]);
      setNewTitle("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "할 일을 추가하는 중 오류가 발생했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleTodo(todo: Todo) {
    try {
      setErrorMessage(null);
      const updated = await updateTodo(todo.id, {
        completed: !todo.completed,
      });
      setTodos((prev) =>
        prev.map((item) => (item.id === todo.id ? updated : item)),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "완료 상태를 변경하지 못했습니다.",
      );
    }
  }

  function startEditing(todo: Todo) {
    setErrorMessage(null);
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingTitle("");
  }

  async function saveEditing(todoId: number) {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setErrorMessage("수정할 할 일 제목을 입력해 주세요.");
      return;
    }

    try {
      setErrorMessage(null);
      const updated = await updateTodo(todoId, { title: trimmed });
      setTodos((prev) =>
        prev.map((item) => (item.id === todoId ? updated : item)),
      );
      setEditingId(null);
      setEditingTitle("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "할 일 제목을 수정하지 못했습니다.",
      );
    }
  }

  function handleEditKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    todoId: number,
  ) {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveEditing(todoId);
    } else if (event.key === "Escape") {
      cancelEditing();
    }
  }

  async function handleDeleteTodo(todoId: number) {
    try {
      setErrorMessage(null);
      await deleteTodo(todoId);
      setTodos((prev) => prev.filter((item) => item.id !== todoId));
      if (editingId === todoId) {
        cancelEditing();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "할 일을 삭제하지 못했습니다.",
      );
    }
  }

  const visibleTodos = todos.filter((todo) => {
    if (filter === "done") return todo.completed;
    if (filter === "active") return !todo.completed;
    return true;
  });
  const completedCount = todos.filter((todo) => todo.completed).length;

  const emptyMessage =
    todos.length === 0
      ? "등록된 할 일이 없습니다. 위 입력창에서 첫 할 일을 추가해 보세요."
      : filter === "active"
        ? "진행 중인 할 일이 없습니다."
        : "완료된 할 일이 없습니다.";

  return (
    <section className="todo-card" aria-label="Todo List">
      <header className="todo-header">
        <span className="demo-badge">DEMO PROJECT</span>
        <h1 className="todo-heading">Todo List</h1>
        <p className="todo-subtitle">
          개발 입문 CLASS 101 — 하나의 웹 서비스로 이해하는 개발의 전체 과정
        </p>
      </header>

      <form className="todo-form" onSubmit={handleAddTodo}>
        <input
          type="text"
          className="todo-input"
          aria-label="새 할 일"
          placeholder="새로운 할 일을 입력하세요"
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          disabled={submitting}
          maxLength={200}
        />
        <button
          type="submit"
          className="todo-add-button"
          disabled={submitting}
        >
          {submitting ? "추가 중..." : "추가"}
        </button>
      </form>

      <div className="filter-bar" role="group" aria-label="할 일 필터">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={
              filter === option.value ? "filter-button active" : "filter-button"
            }
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {errorMessage ? (
        <div className="error-banner" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {loading ? (
        <div className="state-message">할 일 목록을 불러오는 중...</div>
      ) : visibleTodos.length === 0 ? (
        <div className="state-message">{emptyMessage}</div>
      ) : (
        <ul className="todo-list">
          {visibleTodos.map((todo) => {
            const isEditing = editingId === todo.id;

            return (
              <li key={todo.id} className="todo-item">
                <div className="todo-item-main">
                  <input
                    type="checkbox"
                    className="todo-checkbox"
                    checked={todo.completed}
                    onChange={() => void handleToggleTodo(todo)}
                    aria-label={`${todo.title} 완료 여부`}
                  />

                  {isEditing ? (
                    <input
                      type="text"
                      className="todo-edit-input"
                      aria-label="할 일 수정 입력"
                      value={editingTitle}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      onKeyDown={(event) => handleEditKeyDown(event, todo.id)}
                      maxLength={200}
                      autoFocus
                    />
                  ) : (
                    <span
                      className={
                        todo.completed ? "todo-title completed" : "todo-title"
                      }
                    >
                      {todo.title}
                    </span>
                  )}
                </div>

                <div className="todo-actions">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        className="action-button primary"
                        onClick={() => void saveEditing(todo.id)}
                      >
                        저장
                      </button>
                      <button
                        type="button"
                        className="action-button"
                        onClick={cancelEditing}
                      >
                        취소
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="action-button"
                        onClick={() => startEditing(todo)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="action-button danger"
                        onClick={() => void handleDeleteTodo(todo.id)}
                      >
                        삭제
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="todo-footer">
        <span>전체 {todos.length}개</span>
        <span>완료 {completedCount}개</span>
      </footer>
    </section>
  );
}
