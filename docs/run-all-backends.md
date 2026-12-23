# Chạy toàn bộ backend (portfolio + VOC, FJob, EDP, E-Commerce)

Tài liệu ghi lại lệnh chạy **backend** của portfolio và 4 dự án thành phần trên máy local Windows (PowerShell), kèm cổng, URL kiểm tra và các cổng dễ xung đột khi chạy nhiều dự án cùng lúc.

> Quy ước: các lệnh chạy trong cửa sổ PowerShell riêng cho từng dự án; giữ cửa sổ mở khi cần chạy nền. Stop bằng `Ctrl+C` hoặc `docker compose down` tùy dự án.

## 1. Tổng quan nhanh

| Dự án | Thư mục | Cách chạy chính | Backend / Gateway | Web (nếu có) |
|---|---|---|---|---|
| Portfolio | `E:\project\portfolio\portfolio-agency\dev-portfolio\web` | `npm run dev:api` hoặc `npm run dev` | `http://127.0.0.1:4100` | `http://127.0.0.1:3000` (chỉ khi dùng `npm run dev`) |
| VOC | `E:\Project\Hybrid\VOC` | `docker compose up -d --build` | `http://localhost:5120` (api-gateway) | `http://localhost:3000` |
| FJob | `E:\Project\Hybrid\FJob` | `dotnet run` từng service (local) hoặc `docker compose -f docker-compose.production.yml up -d --build` | `http://localhost:5100` (api-gateway) | `http://localhost:5105` |
| EDP | `E:\Project\EDP` | `.\tools\api\start_review_server.ps1 -Port 18195 ...` | `http://127.0.0.1:18195` (API + web cùng cổng) | phục vụ trong cùng cổng 18195 |
| E-Commerce | `E:\Project\E_Commerce` | `docker compose up -d --build` hoặc `pwsh -File .\setup.ps1` | `http://localhost:5000` (gateway) | `http://localhost:3000` |

Thứ tự gợi ý: **hạ tầng (DB/Redis/RabbitMQ) → backend → web/kiểm tra**.

## 2. Yêu cầu môi trường

- **Docker Desktop** (bật WSL2/engine trước khi chạy): dùng cho VOC, E-Commerce, và tùy chọn cho FJob.
- **Node.js 20+** và `npm`: portfolio, EDP web, VOC frontend.
- **.NET SDK 8**: FJob (chạy local bằng `dotnet run`).
- **Rust toolchain** + môi trường riêng của EDP: nạp bằng `. E:\tools\edp-env.ps1` trước khi `cargo build`.
- **SQL Server Express** trên máy host (instance `TANTRAN\SQLEXPRESS`) cho VOC, trừ khi đã có sẵn.
- **MySQL 8.0** cài sẵn (cho FJob local) hoặc dùng container MySQL của FJob.

## 3. Portfolio

Thư mục: `E:\project\portfolio\portfolio-agency\dev-portfolio\web`

```powershell
Set-Location E:\project\portfolio\portfolio-agency\dev-portfolio\web
npm install                # lần đầu
npm run dev:api            # chỉ Express API (:4100)
```

Hoặc chạy cả API + Next.js web:

```powershell
npm run dev                # API :4100 + Next dev :3000
```

- API mặc định `127.0.0.1:4100` (đổi bằng biến `PORT`, `HOST`; xem `.env.example`).
- Kiểm tra: `Invoke-WebRequest http://127.0.0.1:4100/api/health`.
- Trên production `npm run build` rồi `npm start` (chạy API + `next start -p 3000`).
- Traffic dashboard `/traffic` dùng route handler của Next (không cần riêng API Express cho Upstash/Vercel KV); chi tiết ở `docs/traffic.md`.

## 4. VOC

Thư mục: `E:\Project\Hybrid\VOC`

### Chuẩn bị (lần đầu)

1. Docker Desktop đang chạy.
2. File `.env` ở gốc repo (đã có sẵn; tạo từ `.env.example` nếu thiếu) với `JWT_SECRET`, `SQL_APP_PASSWORD`, `INTERNAL_API_KEY`, `RABBITMQ_USER`, `RABBITMQ_PASSWORD`.
3. SQL Server Express trên host (`TANTRAN\SQLEXPRESS`, Windows Authentication) — MSSQL **không** nằm trong Docker. Nếu database chưa có:
   - Chạy `database\mssql\init.sql` để tạo database/bảng.
   - Chạy `database\mssql\import_csv.ps1` để nạp dữ liệu CSV.
   - Đảm bảo login `voc_app` trên SQL Server có mật khẩu khớp `SQL_APP_PASSWORD` trong `.env` (xem ghi chú trong `.env`).

### Chạy

```powershell
Set-Location E:\Project\Hybrid\VOC
docker compose up -d --build
```

Lần đầu build khá lâu (nhiều service .NET + Python + Ollama). Có thể chỉ bật nhóm service cần dùng:

```powershell
docker compose up -d --build api-gateway auth-service user-service vocabulary-service learning-service grammar-service analytics-service nlp-service translation-service speech-service grammar-ai-service recommendation-service writing-service frontend
```

### Cổng

| Service | Cổng host |
|---|---|
| frontend (nginx) | `3000` |
| api-gateway | `5120` |
| auth-service | `5058` |
| user-service | `5029` |
| vocabulary-service | `5063` |
| learning-service | `5068` |
| grammar-service | `5073` |
| analytics-service | `5100` |
| nlp-service | `8001` |
| translation-service | `8002` |
| speech-service | `8003` |
| recommendation-service | `8005` |
| grammar-ai-service | `8006` |
| writing-service | `8007` |
| jenkins-controller (profile `ci`) | `8090`, `50000` |

- Kiểm tra gateway: `Invoke-WebRequest http://localhost:5120/health`.
- Xem log: `docker compose logs -f api-gateway`; dừng: `docker compose down`.
- Profile tùy chọn: `docker compose --profile ci up -d jenkins-controller` (Jenkins), `--profile tunnel` (cloudflared).
- `infrastructure\docker-compose.infrastructure.yml` là stack hạ tầng phụ (Redis `6380`, RabbitMQ `5673`/`15673`, MinIO `9001`, Elasticsearch `9201`) chỉ bật khi cần chạy dịch vụ ngoài Docker trỏ vào:

```powershell
docker compose -f infrastructure\docker-compose.infrastructure.yml up -d
```

## 5. FJob

Thư mục: `E:\Project\Hybrid\FJob`

### Cách A — Chạy local bằng `dotnet run` (khuyến nghị khi dev)

1. Khởi động MySQL local (cổng `3307`, database `FJobDb`, user `fjob` / `FJobDb_123!`):

```powershell
Set-Location E:\Project\Hybrid\FJob
.\scripts\start-local-mysql.ps1
```

Hoặc dùng container: `docker compose -f docker-compose.production.yml up -d mysql`.

2. Mở **7 cửa sổ PowerShell** tại `E:\Project\Hybrid\FJob`, chạy theo thứ tự:

```powershell
dotnet run --project services/identity-access-service/src/FJob.IdentityAccessService --launch-profile http
dotnet run --project services/job-catalog-service/src/FJob.JobCatalogService --launch-profile http
dotnet run --project services/crawl-orchestration-service/src/FJob.CrawlOrchestrationService --launch-profile http
dotnet run --project services/job-search-service/src/FJob.JobSearchService --launch-profile http
dotnet run --project services/api-gateway/src/FJob.ApiGateway --launch-profile http
dotnet run --project services/frontend-web/src/FJob.FrontendWeb --launch-profile http
dotnet run --project services/admin-operations-service/src/FJob.AdminOperationsService --launch-profile http
```

> **Lưu ý `job-search-service`:** `appsettings.json` của service này mặc định trỏ MySQL `Server=mysql;Port=3306` (dành cho Docker). Khi chạy local phải nạp biến môi trường trước khi `dotnet run`:
>
> ```powershell
> $env:ConnectionStrings__MySql = 'Server=127.0.0.1;Port=3307;Database=FJobDb;User ID=fjob;Password=FJobDb_123!;SslMode=None;AllowPublicKeyRetrieval=True'
> dotnet run --project services/job-search-service/src/FJob.JobSearchService --launch-profile http
> ```
>
> Bốn service kia đã mặc định `127.0.0.1:3307`.

3. (Tùy chọn) `ocr-service` viết bằng Python, chạy riêng cổng `5000`/`5001` nếu cần parse CV — xem `services/ocr-service/README.md`. `crawl-execution-service` là worker crawler Python, không phải HTTP service.

| Service | URL local |
|---|---|
| api-gateway | `http://localhost:5100` |
| job-catalog-service | `http://localhost:5101` |
| crawl-orchestration-service | `http://localhost:5102` |
| job-search-service | `http://localhost:5103` |
| identity-access-service | `http://localhost:5104` |
| frontend-web | `http://localhost:5105` |
| admin-operations-service | `http://localhost:5106` |
| ocr-service (tùy chọn) | `http://localhost:5001` |

- Kiểm tra: `http://localhost:5100/health`, `http://localhost:5104/metrics`, `http://localhost:5105/ready`.
- Tài khoản seed local: `admin.operator` / `Operator@123` (operator), `admin.viewer` / `Viewer@123` (readonly).
- Quy trình gốc trong repo: `scripts\run-phase6.ps1`, `scripts\stop-local-mysql.ps1`.

### Cách B — Docker Compose (full stack)

```powershell
Set-Location E:\Project\Hybrid\FJob
Copy-Item .env.production.example .env.production    # nếu chưa có, rồi sửa mật khẩu/secret
docker compose --env-file .env.production -f docker-compose.production.yml up -d --build
```

Cổng mặc định: MySQL `3307`, Redis `6379`, RabbitMQ `5672`/`15672`, Ollama `11434`, gateway `5100`, catalog `5101`, orchestration `5102`, search `5103`, identity `5104`, frontend `5105`, admin `5106`, ocr `5001`.

Có thể chỉ bật nhóm chính (bỏ qua `ollama-init`/`ocr-service` để nhẹ hơn):

```powershell
docker compose --env-file .env.production -f docker-compose.production.yml up -d --build mysql redis rabbitmq identity-access-service job-catalog-service crawl-orchestration-service job-search-service api-gateway frontend-web admin-operations-service
```

## 6. EDP

Thư mục: `E:\Project\EDP`

EDP là **một backend Rust (`edp-api`)** phục vụ cả API lẫn web đã build (`web\dist`). Quy trình tham chiếu: `QUY-TRINH-CHAY-LAI-DU-AN.md`.

### 1) Dừng server cũ (nếu có)

```powershell
$exePath = 'E:\Project\EDP\target\debug\edp-api.exe'
Get-CimInstance Win32_Process -Filter "Name = 'edp-api.exe'" |
  Where-Object { $_.ExecutablePath -eq $exePath } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
```

### 2) Build backend

```powershell
Set-Location E:\Project\EDP
. E:\tools\edp-env.ps1
cargo build -j 1 -p edp-api --bin edp-api
```

### 3) Build web (`web\dist`)

```powershell
Set-Location E:\Project\EDP\web
$env:npm_config_cache = 'E:\tools\npm-cache'
. E:\tools\edp-env.ps1
npm run build
```

### 4) Chạy server thử

```powershell
Set-Location E:\Project\EDP
.\tools\api\start_review_server.ps1 -Port 18195 -Name 'g1d11\manual' -AdminEmail ban@example.com
```

- Giữ cửa sổ này mở; mở `http://127.0.0.1:18195/`.
- Kiểm tra: `Invoke-WebRequest http://127.0.0.1:18195/healthz`; `/v1/library` chưa đăng nhập trả `401 AUTH_REQUIRED` là đúng.
- `-AdminEmail` chỉ dùng khi thư mục dữ liệu được tạo lần đầu. **Không đổi `-Name`**, không xóa `target\review\g1d11\manual` và không chạy `create-admin` thủ công nếu chưa được yêu cầu.
- Script tự bật/tắt các thành phần phụ thuộc nếu có sẵn trên máy: `edp-auto.exe`, `edp-raw-cli.exe` (thư mục `target\release`), model trong `E:\Project\EDP\models`, LLM local `E:\tools\llm\...`, SAM3 trong `E:\tools\sam3-venv`. Thiếu chúng thì chức năng tương ứng bị tắt (có cảnh báo), server vẫn chạy.
- Dừng: `Ctrl+C` ở cửa sổ server (nếu treo, dùng lại lệnh dừng ở bước 1).
- Chỉnh UI (`npm run dev` trong `web`, Vite `127.0.0.1:5173`) chỉ dùng khi API đang ở `127.0.0.1:8080` (proxy `/v1`, `/healthz`, `/readyz`); với server thử `18195` hãy dùng trực tiếp URL đó.

## 7. E-Commerce

Thư mục: `E:\Project\E_Commerce`

### Chuẩn bị

- Docker Desktop đang chạy.
- File `.env` ở gốc repo (đã có; nếu thiếu thì `Copy-Item .env.example .env` rồi điền `SQL_PASSWORD`, `JWT_SECRET`, `JWT_ISSUER`, `JWT_AUDIENCE`, `INTERNAL_AUTH_SECRET`, `REDIS_PASSWORD`, `SMTP_*`, `MINIO_*`...).
- Database được tạo tự động khi service khởi động (`EnsureCreatedAsync`), không cần chạy migration tay.

### Cách A — Script setup (nhóm lõi)

```powershell
Set-Location E:\Project\E_Commerce
pwsh -File .\setup.ps1
```

Script khởi động `sql-server`, `redis`, `minio` → chờ SQL Server healthy → build/chạy `identity`, `catalog`, `cart`, `order`, `gateway` → `web`. Kiểm tra:

- Web: `http://localhost:3000`
- Gateway: `http://localhost:5000` (`/health`, `/live`)

Thêm `-HotReload` để dùng `docker-compose.dev.yml` (`dotnet watch`):

```powershell
pwsh -File .\setup.ps1 -HotReload
```

### Cách B — Toàn bộ stack bằng Docker Compose

```powershell
Set-Location E:\Project\E_Commerce
docker compose up -d --build
```

Chỉ chạy nhóm lõi (nhanh hơn):

```powershell
docker compose up -d --build sql-server redis minio identity catalog cart order gateway web
```

Các service khác khi cần: `payment`, `inventory`, `notification`, `review`, `wishlist`, `search`, `admin`, `recommendation`, `rabbitmq`, `seq`, `elasticsearch`.

### Cổng (file `docker-compose.override.yml` được tự nạp khi dùng `docker compose`)

| Nhóm | Cổng host |
|---|---|
| web | `3000` |
| gateway | `5000` |
| SQL Server | `1433` |
| Redis | `6379` |
| RabbitMQ | `5672`, `15672` |
| MinIO | `9000` (API), `9001` (console) |
| Seq | `5341`, `8081` |
| Elasticsearch | `9200` |
| Service .NET | identity `5001`, catalog `5002`, cart `5003`, order `5004`, inventory `5006`, review `5007`, wishlist `5008`, notification `5009`, search `5010`, admin `5012` (payment `5005`, recommendation `5011` không publish ra host) |

Xem log / dừng:

```powershell
docker compose logs -f gateway
docker compose down            # giữ dữ liệu trong volume; không thêm -v nếu chưa muốn xóa DB
```

## 8. Chạy nhiều dự án cùng lúc — xung đột cổng cần biết

Mặc định **không thể bật tất cả cùng lúc** vì trùng cổng host. Các xung đột chính:

| Cổng | Dự án trùng | Cách xử lý |
|---|---|---|
| `3000` | Portfolio web (`npm run dev`), VOC `frontend`, E-Commerce `web` | Chỉ chạy portfolio web khi cần; hoặc đổi cổng: E-Commerce đặt `WEB_PORT=3001`, VOC sửa mapping `frontend` (hoặc dừng `frontend`), portfolio dùng `npm run dev:api` hoặc `npx next dev -p 3200` |
| `5100` | FJob `api-gateway` và VOC `analytics-service` | Đặt `$env:API_GATEWAY_PORT = '5110'` khi chạy FJob Docker (hoặc sửa mapping compose FJob), hoặc dừng analytics của VOC |
| `5001` | FJob `ocr-service` và E-Commerce `identity` (qua override) | Không bật `ocr-service` khi chạy kèm E-Commerce, hoặc sửa mapping `5001:5000` trong compose FJob |
| `6379` | FJob `redis` và E-Commerce `redis` | Chạy FJob Docker với `$env:REDIS_PORT = '6380'` (và cập nhật biến môi trường tương ứng nếu có), hoặc chỉ chạy một stack Docker |
| `5672` / `15672` | FJob `rabbitmq` và E-Commerce `rabbitmq` | Tương tự: `$env:RABBITMQ_PORT = '5673'`, `$env:RABBITMQ_MANAGEMENT_PORT = '15673'` cho FJob |
| `1433` | SQL Server của E-Commerce (do override publish) với SQL Server cài trên host | Dừng service SQL trên host hoặc bỏ publish `1433` trong override |
| `4100`, `18195` | Không trùng dự án nào | Portfolio API và EDP có thể luôn chạy nền |

Tổ hợp chạy đồng thời ổn định:

- **Portfolio (API 4100) + EDP (18195) + một trong ba stack Docker** (VOC / FJob / E-Commerce) — không cần đổi gì nếu portfolio không chạy web ở `3000`.
- **VOC + E-Commerce**: chỉ trùng `3000` → đổi `WEB_PORT=3001` cho E-Commerce (hoặc ngược lại) là chạy chung được.
- **FJob Docker + VOC**: trùng `5100` → đổi `API_GATEWAY_PORT` của FJob (ví dụ `5110`).
- **FJob local + E-Commerce**: nếu FJob local không bật Redis/RabbitMQ của nó thì không trùng `6379`/`5672`; FJob local dùng MySQL `3307`, gateway `5100–5106`, không trùng dải `5000–5012` của E-Commerce.

## 9. Kiểm tra nhanh (smoke test)

```powershell
Invoke-WebRequest http://127.0.0.1:4100/api/health            # Portfolio API
Invoke-WebRequest http://localhost:5120/health               # VOC gateway
Invoke-WebRequest http://localhost:5100/health               # FJob gateway
Invoke-WebRequest http://127.0.0.1:18195/healthz             # EDP
Invoke-WebRequest http://localhost:5000/health               # E-Commerce gateway
```

Khi một lệnh lỗi kết nối: xem cửa sổ đang chạy service tương ứng hoặc `docker compose ps` / `docker compose logs --tail=100 <service>`.
