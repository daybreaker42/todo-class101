import type { Todo, TodoCreatePayload, TodoUpdatePayload } from "@/types/todo";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

async function parseErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = (await response.json()) as {
      detail?: string | Array<{ msg?: string }>;
    };
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail[0]?.msg) {
      return data.detail[0].msg;
    }
  } catch {
    // Fallback to generic message when error body is not JSON.
  }
  return fallback;
}

export async function getTodos(): Promise<Todo[]> {
  const response = await fetch(`${API_BASE_URL}/todos`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "할 일 목록을 불러오지 못했습니다."),
    );
  }
  return (await response.json()) as Todo[];
}

export async function createTodo(payload: TodoCreatePayload): Promise<Todo> {
  const response = await fetch(`${API_BASE_URL}/todos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "할 일을 추가하지 못했습니다."),
    );
  }
  return (await response.json()) as Todo;
}

export async function updateTodo(
  id: number,
  payload: TodoUpdatePayload,
): Promise<Todo> {
  const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "할 일을 수정하지 못했습니다."),
    );
  }
  return (await response.json()) as Todo;
}

export async function deleteTodo(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "할 일을 삭제하지 못했습니다."),
    );
  }
}
