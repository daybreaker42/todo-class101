# 사전 환경 설정 가이드 (SETUP.md)

**개발 입문 CLASS 101** 실습을 원활하게 진행하기 위해 강의 시작 전에 아래 도구를 순서대로 준비해 주세요.

---

## 1. 필수 계정 및 프로그램 설치

| 순서 | 도구 | 용도 | 설치 링크 |
| --- | --- | --- | --- |
| 1 | GitHub 계정 | 실습 코드 저장소 접근 및 공유 | <https://github.com/signup> |
| 2 | GitHub Desktop | GUI 기반 Clone / Commit / Push / PR | <https://desktop.github.com/> |
| 3 | VS Code | 코드 편집기 및 내장 터미널 | <https://code.visualstudio.com/> |
| 4 | Node.js (LTS 권장, 20 이상) | Next.js 프론트엔드 실행 환경 (`npm`) | <https://nodejs.org/> |
| 5 | Python (3.11 이상 권장) | FastAPI 백엔드 실행 환경 (`pip`) | <https://www.python.org/downloads/> |
| 6 | Docker Desktop | PostgreSQL 및 컨테이너 통합 실행 | <https://www.docker.com/products/docker-desktop/> |

> **Windows Python 설치 주의사항:** 설치 첫 화면 하단의 **"Add python.exe to PATH"** 체크박스를 반드시 체크하세요.

### 선택 도구 (AI Coding Agent 실습용)
- **Claude Code:** `npm install -g @anthropic-ai/claude-code`
- **Codex CLI:** `npm install -g @openai/codex`

---

## 2. 설치 확인 명령어

터미널(Windows는 PowerShell 또는 VS Code 내장 터미널, macOS는 Terminal)을 열고 아래 명령어가 정상 출력되는지 확인합니다.

```bash
git --version
node -v
npm -v
python --version
docker --version
```

> Windows에서 `python --version`이 Microsoft Store로 연결되면 `py --version`으로 확인하거나, Windows 설정 → 앱 → 앱 실행 별칭에서 `python.exe` 별칭을 꺼 주세요.

---

## 3. 실습 저장소 가져오기 (Clone)

1. **GitHub Desktop**을 실행하고 GitHub 계정으로 로그인합니다.
2. 상단 메뉴 `File` → `Clone Repository...`를 클릭합니다.
3. `URL` 탭에서 저장소 주소 `https://github.com/daybreaker42/todo-class101` 를 입력하거나 목록에서 `todo-class101`을 선택합니다.
4. 저장할 로컬 경로를 지정하고 `Clone` 버튼을 누릅니다.
5. VS Code에서 `File` → `Open Folder...`로 방금 복제한 `todo-class101` 폴더를 엽니다.

---

## 4. 환경변수 및 가상환경 준비

### 4-1. `.env` 파일 생성 (선택)

`compose.yaml`과 백엔드/프론트엔드 기본값이 내장되어 있지만, 환경변수 분리 구조를 익히기 위해 예시 파일을 복사해 둘 수 있습니다.

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

### 4-2. Docker Desktop 실행 및 DB 준비

Docker Desktop 앱을 실행한 상태에서 프로젝트 루트 폴더에서 아래 명령을 입력합니다.

```bash
docker compose up -d database
```

### 4-3. Python 가상환경(`.venv`) 및 백엔드 패키지 설치

**Windows PowerShell**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

> PowerShell에서 `Activate.ps1` 실행 권한 오류가 나면 아래 명령을 한 번 실행한 뒤 다시 시도하세요.
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
> ```

**macOS / Linux**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### 4-4. 프론트엔드 패키지 설치

새 터미널을 열어 프로젝트 루트에서 실행합니다.

```bash
cd frontend
npm install
```

---

## 5. 사전 점검 체크리스트

1. 백엔드 실행: `backend` 폴더(가상환경 활성화 상태)에서 `python -m uvicorn main:app --reload` 실행 후 <http://localhost:8000/docs> 접속 확인
2. 프론트엔드 실행: `frontend` 폴더에서 `npm run dev` 실행 후 <http://localhost:3000> 접속 확인
3. 초기 샘플 Todo 4개(완료 1개 포함)가 화면에 표시되는지 확인
4. 확인이 끝나면 두 터미널에서 `Ctrl + C`로 종료

---

## 6. 자주 겪는 문제 해결

- **포트 충돌 (`Address already in use` / `3000`, `8000`, `5432`):** 이미 실행 중인 로컬 서버나 Docker 컨테이너가 있는지 확인 후 `Ctrl + C` 또는 `docker compose down`으로 종료하세요.
- **DB 연결 실패 (`Connection refused`):** Docker Desktop이 켜져 있는지, `docker compose up -d database`가 정상 실행 중인지 확인하세요.
- **프론트엔드에서 API 오류 표시:** 백엔드 서버(`http://localhost:8000`)가 실행 중인지, `.env`의 `NEXT_PUBLIC_API_URL`과 `CORS_ORIGINS`가 일치하는지 확인하세요.
