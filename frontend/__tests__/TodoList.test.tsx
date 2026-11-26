import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import TodoList from "@/components/TodoList";
import * as api from "@/lib/api";
import type { Todo } from "@/types/todo";

vi.mock("@/lib/api", () => ({
  getTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

const mockedGetTodos = vi.mocked(api.getTodos);
const mockedCreateTodo = vi.mocked(api.createTodo);
const mockedUpdateTodo = vi.mocked(api.updateTodo);
const mockedDeleteTodo = vi.mocked(api.deleteTodo);

const sampleTodos: Todo[] = [
  {
    id: 1,
    title: "GitHub에서 프로젝트 가져오기",
    completed: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 2,
    title: "VS Code에서 프로젝트 실행하기",
    completed: false,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

describe("TodoList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetTodos.mockResolvedValue(sampleTodos);
  });

  it("초기 할 일 목록과 요약 개수를 표시한다", async () => {
    render(<TodoList />);

    expect(
      await screen.findByText("GitHub에서 프로젝트 가져오기"),
    ).toBeTruthy();
    expect(screen.getByText("VS Code에서 프로젝트 실행하기")).toBeTruthy();
    expect(screen.getByText("전체 2개")).toBeTruthy();
    expect(screen.getByText("완료 1개")).toBeTruthy();
  });

  it("새 할 일을 추가할 수 있다", async () => {
    mockedCreateTodo.mockResolvedValue({
      id: 3,
      title: "AI Agent로 기능 추가하기",
      completed: false,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    });

    render(<TodoList />);
    await screen.findByText("GitHub에서 프로젝트 가져오기");

    const input = screen.getByLabelText("새 할 일");
    fireEvent.change(input, { target: { value: "AI Agent로 기능 추가하기" } });
    fireEvent.click(screen.getByRole("button", { name: "추가" }));

    await waitFor(() => {
      expect(mockedCreateTodo).toHaveBeenCalledWith({
        title: "AI Agent로 기능 추가하기",
      });
    });

    expect(await screen.findByText("AI Agent로 기능 추가하기")).toBeTruthy();
    expect(screen.getByText("전체 3개")).toBeTruthy();
  });

  it("체크박스를 눌러 완료 상태를 전환할 수 있다", async () => {
    mockedUpdateTodo.mockResolvedValue({
      ...sampleTodos[1],
      completed: true,
    });

    render(<TodoList />);
    await screen.findByText("VS Code에서 프로젝트 실행하기");

    const checkbox = screen.getByLabelText(
      "VS Code에서 프로젝트 실행하기 완료 여부",
    );
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockedUpdateTodo).toHaveBeenCalledWith(2, { completed: true });
    });

    expect(await screen.findByText("완료 2개")).toBeTruthy();
  });

  it("할 일 제목을 수정할 수 있다", async () => {
    mockedUpdateTodo.mockResolvedValue({
      ...sampleTodos[1],
      title: "터미널에서 프로젝트 실행하기",
    });

    render(<TodoList />);
    await screen.findByText("VS Code에서 프로젝트 실행하기");

    const editButtons = screen.getAllByRole("button", { name: "수정" });
    fireEvent.click(editButtons[1]);

    const editInput = screen.getByLabelText("할 일 수정 입력");
    fireEvent.change(editInput, {
      target: { value: "터미널에서 프로젝트 실행하기" },
    });
    fireEvent.click(screen.getByRole("button", { name: "저장" }));

    await waitFor(() => {
      expect(mockedUpdateTodo).toHaveBeenCalledWith(2, {
        title: "터미널에서 프로젝트 실행하기",
      });
    });

    expect(
      await screen.findByText("터미널에서 프로젝트 실행하기"),
    ).toBeTruthy();
  });

  it("할 일을 삭제할 수 있다", async () => {
    mockedDeleteTodo.mockResolvedValue(undefined);

    render(<TodoList />);
    await screen.findByText("GitHub에서 프로젝트 가져오기");

    const deleteButtons = screen.getAllByRole("button", { name: "삭제" });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(mockedDeleteTodo).toHaveBeenCalledWith(1);
    });

    await waitFor(() => {
      expect(screen.queryByText("GitHub에서 프로젝트 가져오기")).toBeNull();
    });
    expect(screen.getByText("전체 1개")).toBeTruthy();
  });

  it("전체 / 진행 중 / 완료 필터로 할 일 목록을 필터링한다", async () => {
    render(<TodoList />);
    await screen.findByText("GitHub에서 프로젝트 가져오기");

    const allButton = screen.getByRole("button", { name: "전체" });
    const activeButton = screen.getByRole("button", { name: "진행 중" });
    const doneButton = screen.getByRole("button", { name: "완료" });

    expect(allButton.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("GitHub에서 프로젝트 가져오기")).toBeTruthy();
    expect(screen.getByText("VS Code에서 프로젝트 실행하기")).toBeTruthy();

    fireEvent.click(activeButton);
    expect(activeButton.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText("GitHub에서 프로젝트 가져오기")).toBeNull();
    expect(screen.getByText("VS Code에서 프로젝트 실행하기")).toBeTruthy();

    fireEvent.click(doneButton);
    expect(doneButton.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("GitHub에서 프로젝트 가져오기")).toBeTruthy();
    expect(screen.queryByText("VS Code에서 프로젝트 실행하기")).toBeNull();

    fireEvent.click(allButton);
    expect(allButton.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("GitHub에서 프로젝트 가져오기")).toBeTruthy();
    expect(screen.getByText("VS Code에서 프로젝트 실행하기")).toBeTruthy();
  });

  it("선택한 필터에 해당하는 항목이 없으면 안내 문구를 표시한다", async () => {
    mockedGetTodos.mockResolvedValue([sampleTodos[1]]);

    render(<TodoList />);
    await screen.findByText("VS Code에서 프로젝트 실행하기");

    fireEvent.click(screen.getByRole("button", { name: "완료" }));

    expect(screen.getByText("완료된 할 일이 없습니다.")).toBeTruthy();
  });
});
