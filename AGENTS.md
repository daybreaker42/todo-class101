# AGENTS.md — AI Coding Agent 작업 규칙

이 문서는 `todo-class101` 저장소에서 작업하는 모든 AI Coding Agent(Claude Code, Codex 등)가 반드시 따라야 하는 공통 규칙과 검증 기준을 정의합니다.

---

## 1. 프로젝트 개요 및 구조

- **목적:** 개발 입문 강의(`개발 입문 CLASS 101`)용 Todo List 웹 서비스
- **프론트엔드:** `frontend/` (Next.js App Router, React 19, TypeScript)
  - 메인 UI 컴포넌트: `frontend/components/TodoList.tsx`
  - API 클라이언트: `frontend/lib/api.ts`
  - 타입 정의: `frontend/types/todo.ts`
  - 전역 스타일: `frontend/app/globals.css`
  - 테스트: `frontend/__tests__/TodoList.test.tsx`
- **백엔드:** `backend/` (FastAPI, SQLAlchemy 2.0, Pydantic v2, PostgreSQL / SQLite 테스트)
  - 앱 진입점: `backend/main.py`
  - 설정/DB/모델/스키마/CRUD: `backend/app/`
  - 테스트: `backend/tests/test_todos.py`
- **인프라/문서:** `compose.yaml`, `.env.example`, `README.md`, `SETUP.md`, `DEPLOYMENT.md`, `CHEATSHEET.md`

---

## 2. 핵심 작업 원칙 (Constraints)

1. **요청 전 사전 파악:** 코드를 수정하기 전에 `README.md`와 관련 파일을 먼저 읽고 현재 구조를 파악합니다.
2. **기존 기능 보존 (No Regression):** 기존의 Todo 추가, 조회, 수정, 삭제, 완료 토글 기능을 임의로 제거하거나 동작 방식을 깨뜨리지 않습니다.
3. **변경 범위 준수:** 프론트엔드 UI 기능 요청 시 명시적인 지시가 없다면 백엔드 API(`backend/`)와 데이터베이스 스키마를 수정하지 않습니다.
4. **코드 스타일 유지:**
   - 프론트엔드는 TypeScript strict 모드를 통과해야 하며, `any` 남용을 피합니다.
   - 기존 디자인 톤(흰 배경, 검은/회색 계열의 단순하고 직관적인 UI, 한국어 레이블)을 유지합니다.
   - 불필요한 외부 UI/상태 관리 라이브러리를 추가하지 않습니다.
5. **보안 규칙:** `.env` 파일이나 실제 비밀키/DB 비밀번호를 코드나 Git에 커밋하지 않습니다.

---

## 3. 검증 명령어 (Verification)

작업 완료 후 변경한 영역의 테스트 및 타입 검사를 실행하고 결과를 보고합니다.

```bash
# 프론트엔드 단위 테스트 및 TypeScript 검사
cd frontend
npm test
npm run typecheck

# 백엔드 API 테스트 (백엔드를 수정했거나 전체 검증 시)
cd backend
python -m pytest
```

### 기능 검증 체크리스트 (강의 Slide 16 기준)
- [ ] 전체 필터에서 모든 Todo가 표시되는가?
- [ ] 진행 중 필터에서 미완료 항목만 표시되는가?
- [ ] 완료 필터에서 완료 항목만 표시되는가?
- [ ] 기존 Todo 추가 기능이 동작하는가?
- [ ] 기존 수정 및 삭제 기능이 동작하는가?
- [ ] 새로고침 후 데이터가 유지되는가?
- [ ] 브라우저 Console에 새로운 오류가 없는가?

---

## 4. 강의 실습용 프롬프트 (Slide 14 참고)

강의 중 AI Agent에게 필터 기능을 요청할 때는 아래 프롬프트를 그대로 사용할 수 있습니다.

```text
현재 프로젝트의 구조와 README.md를 먼저 확인해.
Todo List에 다음 필터 기능을 추가해 줘.

- 전체
- 진행 중
- 완료

기존 Todo 추가, 수정, 삭제 기능은 그대로 유지해.
백엔드 API와 DB 구조는 변경하지 마.
기존 코드 스타일을 준수해.
구현 후 테스트를 실행하고 수정한 파일과 변경 사항을 설명해 줘.
```
