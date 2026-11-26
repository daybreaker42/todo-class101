# 개발 입문 CLASS 101 치트시트 (CHEATSHEET.md)

강의 중 자주 나오는 터미널 명령어, Git 작업 흐름, 핵심 개발 용어를 한눈에 찾아볼 수 있는 요약집입니다.

---

## 1. 터미널(CLI) 기본 명령어 (Slide 07)

| 명령어 | 설명 | 예시 |
| --- | --- | --- |
| `pwd` | 현재 작업 중인 폴더 경로 확인 | `pwd` |
| `ls` | 현재 폴더의 파일 및 하위 폴더 목록 보기 | `ls` |
| `cd <폴더>` | 지정한 폴더로 이동 | `cd frontend` |
| `cd ..` | 상위 폴더로 한 단계 이동 | `cd ..` |
| `clear` | 터미널 화면 정리 | `clear` |
| `Ctrl + C` | 실행 중인 서버나 명령 강제 중단 | - |

---

## 2. 프로젝트 실행 및 테스트 명령어

### 로컬 실행
```bash
# 1) 데이터베이스 시작
docker compose up -d database

# 2) 백엔드 실행 (backend 폴더, 가상환경 활성화 후)
python -m uvicorn main:app --reload

# 3) 프론트엔드 실행 (frontend 폴더)
npm run dev
```

### Docker Compose 전체 실행
```bash
docker compose up -d      # 백그라운드 실행
docker compose ps         # 실행 중인 컨테이너 상태 확인
docker compose logs -f    # 실시간 로그 보기 (종료: Ctrl + C)
docker compose down       # 컨테이너 중지 및 제거
```

### 테스트 및 타입 검사
```bash
# 백엔드 테스트
cd backend && python -m pytest

# 프론트엔드 테스트 & 타입 검사
cd frontend && npm test && npm run typecheck
```

---

## 3. Git / GitHub 핵심 개념과 흐름 (Slide 03, 04, 17)

| 개념 | 의미 |
| --- | --- |
| **Repository** | 코드와 변경 이력이 함께 저장되는 프로젝트 공간 |
| **Clone** | 원격(GitHub) 저장소를 내 컴퓨터로 복제 |
| **Branch** | 기존 작업 흐름(`main`)에서 분리된 나만의 작업 공간 |
| **Diff** | 수정 전 코드와 수정 후 코드의 차이 |
| **Commit** | 변경 사항을 하나의 스냅샷으로 로컬에 기록 |
| **Push** | 로컬의 Commit을 GitHub 원격 저장소에 업로드 |
| **Pull Request (PR)** | 내 Branch의 변경 사항을 검토 후 합쳐 달라고 요청 |
| **Merge** | 검토가 끝난 Branch의 변경 사항을 대상 Branch에 통합 |

### Commit 메시지 예시
```text
feat: add todo status filter
```

---

## 4. 핵심 개발 용어 정리

| 용어 | 쉬운 설명 |
| --- | --- |
| **CRUD** | Create(생성), Read(조회), Update(수정), Delete(삭제) — 대부분 서비스의 기본 동작 |
| **Frontend** | 사용자가 보고 클릭하는 화면 영역 (Next.js / TypeScript) |
| **Backend** | 요청을 검증하고 비즈니스 로직을 처리하는 서버 영역 (FastAPI / Python) |
| **API** | 프론트엔드와 백엔드가 데이터를 주고받는 약속된 창구 (`GET /todos`, `POST /todos`) |
| **Database (DB)** | 데이터를 영구적으로 저장하는 창고 (PostgreSQL) |
| **Dependency** | 내 코드가 동작하기 위해 필요한 외부 라이브러리 (`package.json`, `requirements.txt`) |
| **Localhost** | 현재 내가 사용 중인 내 컴퓨터 자신을 가리키는 주소 (`127.0.0.1`) |
| **Port** | 한 컴퓨터 안에서 실행 중인 여러 서비스를 구분하는 번호 (`3000`, `8000`, `5432`) |
| **Bug / Debugging** | 프로그램의 결함(Bug)을 찾고 원인을 분석해 고치는 과정(Debugging) |
| **Regression** | 새 기능을 넣다가 기존에 잘 되던 기능이 망가지는 현상 |
| **Docker** | 실행 환경(OS, 라이브러리, DB 등)을 컨테이너로 묶어 어디서나 똑같이 실행되게 하는 도구 |
| **HTTPS** | 사용자와 서버 사이를 오가는 통신 내용을 암호화해 보호하는 프로토콜 |

---

## 5. AI Coding Agent 프롬프트 4요소 (Slide 14)

AI에게 기능을 맡길 때는 아래 네 가지를 빠짐없이 적으면 정확도가 크게 높아집니다.

1. **Context (맥락):** 현재 프로젝트 구조와 먼저 읽어야 할 문서(`README.md`)
2. **Requirement (요구사항):** 추가하거나 고쳐야 할 정확한 기능 (`전체 / 진행 중 / 완료` 필터)
3. **Constraint (제약사항):** 건드리면 안 되는 영역 (`기존 CRUD 유지`, `백엔드/DB 수정 금지`)
4. **Verification (검증 방법):** 작업 후 실행할 테스트와 설명 요청

---

## 6. 기능 수정 후 7단계 검증 체크리스트 (Slide 16)

1. `전체` 필터에서 모든 Todo가 표시되는가?
2. `진행 중` 필터에서 미완료 항목만 표시되는가?
3. `완료` 필터에서 완료 항목만 표시되는가?
4. 기존 Todo 추가 기능이 정상 동작하는가?
5. 기존 수정 및 삭제 기능이 정상 동작하는가?
6. 브라우저를 새로고침해도 데이터가 유지되는가?
7. 브라우저 개발자 도구 `Console` 탭에 새로운 오류가 없는가?
