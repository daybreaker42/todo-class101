# CLAUDE.md

Claude Code가 `todo-class101` 저장소에서 작업할 때 참고하는 프로젝트 가이드입니다. 공통 규칙은 [AGENTS.md](./AGENTS.md)를 따릅니다.

---

## 1. 작업 시작 전 확인 사항

1. 먼저 [README.md](./README.md)와 [AGENTS.md](./AGENTS.md)를 읽어 프로젝트 구조와 제약을 확인하세요.
2. 현재 체크아웃된 Git 브랜치가 `main`인지 `feature/todo-filter`인지 확인하세요. 강의 실습에서는 `feature/todo-filter` 브랜치에서 작업하는 것을 권장합니다.

---

## 2. 주요 코드 진입점

- **UI 상태 및 Todo 목록 렌더링:** `frontend/components/TodoList.tsx`
- **API 호출 (`GET`, `POST`, `PATCH`, `DELETE`):** `frontend/lib/api.ts`
- **스타일시트:** `frontend/app/globals.css`
- **프론트엔드 테스트:** `frontend/__tests__/TodoList.test.tsx`
- **FastAPI 엔드포인트:** `backend/main.py`
- **CRUD 및 스키마:** `backend/app/crud.py`, `backend/app/schemas.py`, `backend/app/models.py`

---

## 3. 구현 가이드라인

- **최소 변경 원칙:** 요청받은 기능을 구현하는 데 필요한 파일만 수정하고, 무관한 파일이나 설정은 건드리지 않습니다.
- **프론트엔드 필터 구현 시:** `frontend/components/TodoList.tsx` 내부의 `visibleTodos` 계산과 필터 UI 상태를 중심으로 간결하게 구현하고, 백엔드 API 및 DB 모델은 변경하지 않습니다.
- **UI 일관성:** 흰색 배경, 깔끔한 테두리, 한국어 문구(`전체`, `진행 중`, `완료`, `추가`, `수정`, `삭제`)를 유지합니다.

---

## 4. 완료 전 검증 및 보고 형식

코드 수정 후 반드시 아래 명령어로 검증을 수행하세요.

```bash
cd frontend && npm test && npm run typecheck
```

백엔드 코드를 수정한 경우 아래 명령어도 함께 실행합니다.

```bash
cd backend && python -m pytest
```

작업 완료 보고 시에는 다음 세 가지를 명확히 설명합니다.
1. 수정한 파일 목록
2. 핵심 변경 내용 요약 (기존 기능이 유지되었는지 포함)
3. 실행한 테스트/검사 명령어 및 결과
