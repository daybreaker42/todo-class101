# 서비스 배포 가이드 (DEPLOYMENT.md)

로컬 컴퓨터에서 실행하던 `todo-class101` 서비스를 **AWS(Lightsail 또는 EC2) + Docker Compose + Cloudflare(도메인 및 HTTPS)** 환경으로 공개 배포하는 안내 문서입니다.

---

## 1. 배포 아키텍처 개요

```text
[사용자 브라우저]
       │ HTTPS (443)
       ▼
[Cloudflare DNS / Proxy / SSL]
       │
       ▼
[AWS Lightsail / EC2 (Ubuntu + Docker)]
  ├── Reverse Proxy (Caddy 또는 Nginx)
  │     ├── /         ──▶ todo-frontend (:3000)
  │     └── /api/*    ──▶ todo-backend (:8000)
  └── todo-database (PostgreSQL :5432 또는 AWS RDS)
```

---

## 2. 사전 준비물

1. **AWS 계정** 및 생성된 서버 인스턴스 (Ubuntu 24.04 LTS 권장, 방화벽에서 `22`, `80`, `443` 포트 허용)
2. **개인 도메인** (Cloudflare에 등록 및 네임서버 연결 완료)
3. **서버 접속 키(`.pem`)**

---

## 3. 서버 초기 설정 (Ubuntu + Docker)

SSH로 서버에 접속한 뒤 Docker와 Docker Compose 플러그인을 설치합니다.

```bash
sudo apt-get update
sudo apt-get install -y git docker.io docker-compose-v2
sudo usermod -aG docker $USER
```

> 권한 적용을 위해 SSH를 한 번 종료한 뒤 다시 접속하세요.

저장소를 서버로 가져옵니다. (완성본 배포 시 `solution` 브랜치를 체크아웃할 수 있습니다.)

```bash
git clone https://github.com/daybreaker42/todo-class101.git
cd todo-class101
# 완성본을 배포하려면 아래 주석 해제
# git checkout solution
```

---

## 4. 운영 환경변수(`.env`) 설정

운영 환경에 맞게 `.env` 파일을 생성합니다.

```bash
cp .env.example .env
nano .env
```

아래 항목을 운영 서버 도메인과 안전한 비밀번호로 변경하세요.

```dotenv
POSTGRES_USER=postgres
POSTGRES_PASSWORD=강력한_데이터베이스_비밀번호로_변경
POSTGRES_DB=todo_class101
POSTGRES_PORT=5432

BACKEND_PORT=8000
FRONTEND_PORT=3000

# 실제 접속할 프론트엔드 도메인으로 변경
CORS_ORIGINS=https://todo.example.com

# 프론트엔드가 호출할 백엔드 API 공개 주소
NEXT_PUBLIC_API_URL=https://api-todo.example.com

SEED_SAMPLE_DATA=true
```

> **중요:** `NEXT_PUBLIC_API_URL`은 Next.js **빌드 시점**에 프론트엔드 번들에 포함됩니다. 값을 바꾼 뒤에는 반드시 프론트엔드 이미지를 다시 빌드(`docker compose up -d --build`)해야 반영됩니다.

### (선택) AWS RDS 사용 시
직접 PostgreSQL 컨테이너를 운영하는 대신 AWS RDS(PostgreSQL)를 사용할 수 있습니다.
이 경우 `DATABASE_URL`에 RDS 엔드포인트를 입력하고, RDS 보안 그룹에서 EC2/Lightsail 서버의 5432 포트 접근을 허용합니다.

```dotenv
DATABASE_URL=postgresql+psycopg://postgres:비밀번호@your-rds-endpoint.amazonaws.com:5432/todo_class101
```

---

## 5. Docker Compose로 서비스 실행

```bash
docker compose up -d --build
docker compose ps
```

서버 내부에서 동작을 간단히 확인합니다.

```bash
curl http://127.0.0.1:8000/health
curl -I http://127.0.0.1:3000
```

---

## 6. 도메인 연결 및 HTTPS 설정 (Cloudflare + Caddy 예시)

### 6-1. Cloudflare DNS 레코드 추가
Cloudflare 대시보드 → **DNS → Records**에서 서버 공인 IP를 연결합니다.

| Type | Name | Content | Proxy status |
| --- | --- | --- | --- |
| `A` | `todo` | `<AWS 서버 공인 IP>` | Proxied (주황색 구름) |
| `A` | `api-todo` | `<AWS 서버 공인 IP>` | Proxied (주황색 구름) |

Cloudflare **SSL/TLS** 모드는 서버에 인증서를 설치한 경우 **Full (strict)** 를 권장합니다. (단순 테스트용 HTTP 원본 서버만 열 때는 Flexible도 가능하지만, 운영 환경에서는 반드시 원본 서버에도 TLS를 구성하세요.)

### 6-2. 서버 리버스 프록시 (Caddy 예시)

서버에 Caddy를 설치하면 자동으로 HTTPS 인증서를 발급하고 포트 `3000` / `8000`으로 트래픽을 전달할 수 있습니다.

```caddyfile
todo.example.com {
    reverse_proxy 127.0.0.1:3000
}

api-todo.example.com {
    reverse_proxy 127.0.0.1:8000
}
```

---

## 7. 배포 후 확인 체크리스트

- [ ] `https://todo.example.com` 에 PC 및 모바일에서 정상 접속되는가?
- [ ] 브라우저 개발자 도구 `Network` 탭에서 API 요청이 `https://api-todo.example.com/todos` 로 정상 전송되는가?
- [ ] CORS 오류 없이 할 일 추가·수정·삭제·필터가 동작하는가?
- [ ] 새로고침 후에도 DB 데이터가 유지되는가?

---

## 8. 비용 및 보안 주의사항 (Slide 19)

1. **AWS 비용 관리:** Lightsail, EC2, RDS, 고정 IP, 스토리지는 사용 시간에 따라 요금이 부과됩니다. 강의/실습 종료 후 사용하지 않는 리소스는 중지하거나 삭제하고, **AWS Billing 예산 알림**을 설정해 두세요.
2. **DB 포트 외부 차단:** 운영 환경에서는 `5432` 포트를 전 세계(`0.0.0.0/0`)에 열지 마세요.
3. **민감정보 관리:** `.env` 파일과 `.pem` SSH 키는 절대 GitHub 저장소에 올리지 마세요.
