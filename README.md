# Todo Class 101

> **개발 입문 CLASS 101 — 하나의 웹 서비스로 이해하는 개발의 전체 과정**

기존 프로젝트를 GitHub에서 가져와 실행하고, AI Coding Agent로 기능을 추가한 뒤, 테스트와 변경 사항 확인(Diff)을 거쳐 팀원에게 공유(Branch / PR)하고 Docker와 클라우드로 배포하는 전체 개발 흐름을 실습하는 **Todo List 웹 서비스**입니다.

---

## 1. 전체 구조 및 기술 스택

```text
[브라우저: Next.js (localhost:3000)]
        │  REST API (JSON / fetch)
        ▼
[API 서버: FastAPI (localhost:8000)]
        │  SQLAlchemy ORM
        ▼
[데이터베이스: PostgreSQL (localhost:5432)]
```

| 영역 | 기술 | 설명 |
| --- | --- | --- |
| Frontend | Next.js 15 / React 19 / TypeScript | 사용자 화면(UI) 및 API 호출 |
| Backend | FastAPI / Python 3.12+ | REST API, 입력값 검증(Pydantic), Swagger 문서 |
| Database | PostgreSQL 16 | 할 일(`todos`) 영구 저장 |
| Container | Docker / Docker Compose | 프론트엔드·백엔드·DB 실행 환경 통일 |
| Test | Vitest + Testing Library / Pytest | UI 동작 및 API CRUD 검증 |

---

## 2. 프로젝트 폴더 구조

```text
todo-class101/
├── frontend/                  # Next.js 프론트엔드
│   ├── app/                   # 페이지 및 전역 스타일
│   ├── components/            # UI 컴포넌트 (TodoList.tsx)
│   ├── lib/                   # API 호출 함수 (api.ts)
│   ├── types/                 # TypeScript 타입 정의
│   ├── __tests__/             # 프론트엔드 테스트
│   ├── Dockerfile             # 프론트엔드 컨테이너 이미지
│   └── package.json           # JS 의존성 및 실행 스크립트
├── backend/                   # FastAPI 백엔드
│   ├── app/                   # 설정, DB 연결, ORM 모델, 스키마, CRUD
│   ├── tests/                 # 백엔드 API 테스트
│   ├── main.py                # FastAPI 엔트리포인트
│   ├── Dockerfile             # 백엔드 컨테이너 이미지
│   └── requirements.txt       # Python 의존성
├── compose.yaml               # Docker Compose 전체 서비스 구성
├── .env.example               # 환경변수 예시 파일
├── AGENTS.md                  # AI Coding Agent 공통 작업 규칙
├── CLAUDE.md                  # Claude Code 전용 지침
├── SETUP.md                   # 수강생 사전 환경 설정 가이드
├── DEPLOYMENT.md              # AWS + Cloudflare 서비스 배포 가이드
└── CHEATSHEET.md              # Git, 터미널, 개발 용어 요약집
```

---

## 3. 브랜치 구성

| 브랜치 | 역할 |
| --- | --- |
| `main` | 필터 기능이 없는 초기 실습 프로젝트 (할 일 추가·조회·수정·삭제·완료 토글 지원) |
| `feature/todo-filter` | 강의 중 AI Agent와 함께 `전체 / 진행 중 / 완료` 필터 기능을 추가하는 작업 브랜치 |
| `solution` | 필터 기능 구현 및 테스트 검증까지 완료된 정답 코드 브랜치 |

---

## 4. 빠른 시작 — 로컬 환경 실행

처음 실행하는 경우 상세 사전 설치 안내는 [SETUP.md](./SETUP.md)를 참고하세요.

### 4-1. 환경변수 파일 준비 (선택)

기본값이 설정되어 있으나, 로컬 설정을 직접 관리하려면 예시 파일을 복사합니다.

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux
cp .env.example .env
```

### 4-2. PostgreSQL 실행 (Docker 활용)

```bash
docker compose up -d database
```

### 4-3. 백엔드 실행 (터미널 1)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

> macOS/Linux에서는 가상환경 활성화 시 `source .venv/bin/activate`를 사용합니다.

서버가 실행되면 아래 주소에서 API 문서를 확인할 수 있습니다.
- Swagger UI: <http://localhost:8000/docs>
- Health Check: <http://localhost:8000/health>

### 4-4. 프론트엔드 실행 (터미널 2)

```bash
cd frontend
npm install
npm run dev
```

브라우저에서 <http://localhost:3000> 에 접속하면 초기 샘플 데이터 4개가 포함된 Todo List를 확인할 수 있습니다.

---

## 5. Docker Compose로 한 번에 실행하기

로컬에서 Node.js나 Python 개발 서버를 개별 실행하지 않고, 컨테이너로 전체 서비스를 통일해 실행할 수 있습니다.

> **주의:** 로컬에서 `3000`, `8000`, `5432` 포트를 사용 중인 프로세스가 있다면 먼저 종료(`Ctrl + C` 또는 `docker compose down`)한 뒤 실행하세요.

```bash
docker compose up -d
docker compose ps
```

정상 실행 시 3개 컨테이너가 모두 `Up` / `Running` 상태로 표시됩니다.
- `todo-frontend` (<http://localhost:3000>)
- `todo-backend` (<http://localhost:8000/docs>)
- `todo-database` (`localhost:5432`)

종료할 때는 아래 명령을 실행합니다.

```bash
docker compose down
```

---

## 6. REST API 명세

| Method | Endpoint | 설명 | 상태 코드 |
| --- | --- | --- | --- |
| `GET` | `/health` | 서버 상태 확인 | `200 OK` |
| `GET` | `/todos` | 전체 Todo 목록 조회 | `200 OK` |
| `GET` | `/todos/{todo_id}` | 단건 Todo 조회 | `200 OK` / `404` |
| `POST` | `/todos` | 새 Todo 생성 | `201 Created` |
| `PATCH` | `/todos/{todo_id}` | Todo 제목 또는 완료 상태 수정 | `200 OK` / `404` |
| `DELETE` | `/todos/{todo_id}` | Todo 삭제 | `204 No Content` / `404` |

---

## 7. 테스트 실행 방법

### 백엔드 테스트 (Pytest + In-Memory SQLite)

```bash
cd backend
python -m pytest
```

### 프론트엔드 테스트 및 타입 검사 (Vitest + TypeScript)

```bash
cd frontend
npm test
npm run typecheck
```

---

## 8. 함께 보면 좋은 문서

- [SETUP.md](./SETUP.md): GitHub, GitHub Desktop, VS Code, Node.js, Python, Docker 사전 준비 가이드
- [AGENTS.md](./AGENTS.md): AI Coding Agent 작업 규칙 및 실습 프롬프트
- [CLAUDE.md](./CLAUDE.md): Claude Code 프로젝트 지침
- [DEPLOYMENT.md](./DEPLOYMENT.md): AWS Lightsail/EC2 + Docker + Cloudflare HTTPS 배포 가이드
- [CHEATSHEET.md](./CHEATSHEET.md): 강의 중 자주 쓰는 터미널·Git 명령어 및 용어 요약
