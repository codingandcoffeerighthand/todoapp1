# TodoApp

Node.js + TypeScript todo API với **Hono**, **Drizzle**, **PostgreSQL**, **hexagonal architecture**, **CQRS**, **Unit of Work**, **event store** và **OpenTelemetry sidecar**.

## Stack

- **Runtime**: Node.js + TypeScript (ESM)
- **API**: Hono
- **ORM**: Drizzle
- **DB**: PostgreSQL (Docker Compose)
- **Kiến trúc**: Hexagonal (ports & adapters), CQRS, Unit of Work
- **Events**: Event dispatcher (persist vào event store + notify in-process); **Notification** subscribe vào event dispatcher (không dùng Postgres channel)
- **Observability**: OpenTelemetry sidecar; **Dashboard**: OpenObserve (log, tracing)

## Cấu trúc thư mục

```
src/
├── domain/           # Entity, events
├── ports/            # Interfaces (repositories, event dispatcher, unit of work)
├── application/      # CQRS: commands, queries, handlers
├── adapters/         # Drizzle repos, Postgres event store, Hono routes
├── infrastructure/   # DB connection, schema, migrate
├── modules/
│   └── notification/ # Module: subscribe vào event dispatcher, xử lý event
├── instrumentation.ts # OpenTelemetry
└── main.ts
otel-sidecar/         # Collector config (OTLP → logging, Prometheus)
```

## Chạy với Docker Compose

```bash
docker compose up -d postgres
npm install
npm run db:push
# hoặc: npm run db:generate && npm run db:migrate
npm run dev
```

API: http://localhost:3000 (notification module subscribe event dispatcher, cùng process)

Chạy OpenTelemetry sidecar (nhận OTLP từ API):

```bash
docker run --rm -v $(pwd)/otel-sidecar/config.yaml:/etc/otelcol/config.yaml -p 4317:4317 -p 4318:4318 -p 8888:8888 otel/opentelemetry-collector-contrib:latest --config=/etc/otelcol/config.yaml
```

Hoặc dùng full stack (gồm OpenObserve):

```bash
docker compose up -d --build
```

- API: http://localhost:3000
- **OpenObserve dashboard**: http://localhost:5080 (đăng nhập: `root@example.com` / `Complexpass123`)
- Prometheus metrics (sidecar): http://localhost:8889/metrics

## Dashboard OpenObserve (log, tracing)

Dùng [OpenObserve](https://openobserve.ai/) làm dashboard xem **traces** và **logs** (telemetry từ collector).

### Bước 1: Tạo org + credentials trên OpenObserve

- Cloud: [cloud.openobserve.ai](https://cloud.openobserve.ai) hoặc self-hosted.
- Lấy **endpoint** (dạng `https://api.openobserve.ai/api/<your-org>`, không slash cuối) và **Authorization** (Basic base64 user:password).

### Bước 2: Cấu hình sidecar gửi OTLP sang OpenObserve

Sửa `otel-sidecar/config-openobserve.yaml`:

```yaml
exporters:
  otlphttp/openobserve:
    endpoint: https://api.openobserve.ai/api/YOUR_ORG   # thay YOUR_ORG
    headers:
      Authorization: Basic YOUR_BASE64_CREDENTIALS      # thay credentials
      stream-name: default
```

### Bước 3: Chạy sidecar với config OpenObserve

```bash
docker run --rm -v $(pwd)/otel-sidecar/config-openobserve.yaml:/etc/otelcol/config.yaml:ro \
  -p 4317:4317 -p 4318:4318 -p 8888:8888 \
  otel/opentelemetry-collector-contrib:latest --config=/etc/otelcol/config.yaml
```

Hoặc dùng Docker Compose:

```bash
docker compose -f docker-compose.yml -f docker-compose.openobserve.yml up --build
```

(Đảm bảo API đang gửi OTLP tới sidecar: `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`.)

### Bước 4: Xem dashboard trong OpenObserve

- **Traces**: Menu **Traces** — xem trace từ API (CreateTodo, GetTodos, event.dispatcher, notification.handle…).
- **Logs**: Menu **Logs** — stream `default` (telemetry từ collector; app log có thể thêm OTLP logs sau).

### Retention và backup S3

- **Metrics**: giữ 1 ngày (API OpenObserve tối thiểu 3 ngày nên script dùng 3 nếu đặt &lt; 3).
- **Logs**: giữ 30 ngày, sau đó có thể backup sang S3.

Sau khi `docker compose up -d`, chạy script đặt retention theo từng stream:

```bash
./scripts/openobserve-set-retention.sh
```

Biến môi trường tùy chọn: `OPENOBSERVE_URL`, `OPENOBSERVE_ORG`, `OPENOBSERVE_USER`, `OPENOBSERVE_PASSWORD`, `OPENOBSERVE_METRICS_RETENTION_DAYS` (mặc định 1), `OPENOBSERVE_LOGS_RETENTION_DAYS` (30), `OPENOBSERVE_TRACES_RETENTION_DAYS` (7).

**Backup logs vào S3**: Mở `docker-compose.yml`, bỏ comment khối env `ZO_LOCAL_MODE_STORAGE`, `ZO_S3_*`, `AWS_*` và đặt `OPENOBSERVE_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`. OpenObserve sẽ ghi stream data (logs, metrics, traces) thẳng lên S3. Dữ liệu cũ hơn retention vẫn bị xóa theo từng stream; để lưu lâu dài có thể dùng S3 Lifecycle (chuyển object sang Glacier hoặc bucket archive).

## Scripts

| Script | Mô tả |
|--------|--------|
| `npm run dev` | Chạy API (tsx watch) |
| `npm run build` | Build TypeScript |
| `npm run start` | Chạy API (sau build) |
| `npm run db:generate` | Tạo migration Drizzle |
| `npm run db:migrate` | Chạy migration |
| `npm run db:studio` | Drizzle Studio |
| `npm run stress-test` | Stress test: 10 users, random API, 10 phút |
| `./scripts/openobserve-set-retention.sh` | Đặt retention: metrics 1d (min 3d), logs 30d, traces 7d |

## API

- **Swagger UI**: [http://localhost:3000/ui](http://localhost:3000/ui) — Tài liệu tương tác
- **OpenAPI JSON**: `GET /doc` — Spec OpenAPI 3.0

- `GET /health` — Health check
- `GET /todos` — Danh sách todo
- `GET /todos/:id` — Chi tiết todo
- `POST /todos` — Tạo todo (body: `{ "title": "...", "description": "..." }`)
- `PATCH /todos/:id` — Cập nhật (body: `{ "title"?, "description"?, "status"? }`)
- `DELETE /todos/:id` — Xóa todo

## Biến môi trường

- `DATABASE_URL` — PostgreSQL connection string (mặc định: `postgres://todoapp:todoapp_secret@localhost:5432/todoapp`)
- `PORT` — Cổng API (mặc định: 3000)
- `OTEL_EXPORTER_OTLP_ENDPOINT` — OTLP endpoint cho sidecar (mặc định: http://localhost:4318)

### Khi dùng OpenObserve (docker-compose)

- Credentials trong `otel-sidecar/config-openobserve-local.yaml`: dùng **Authorization** từ OpenObserve UI (Data Sources → OTLP). Đã cấu hình cả **OTLP HTTP** (5080) và **OTLP gRPC** (5081).
- **Nếu OpenObserve “no data ingested”**:
  1. Đảm bảo API đang chạy và gửi OTLP tới sidecar: `OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-sidecar:4318` (API trong Docker) hoặc `http://localhost:4318` (API chạy trên host).
  2. Gửi vài request tới API (ví dụ `GET /health`, `POST /todos`) để tạo trace.
  3. Trong OpenObserve chọn stream **default**, mục **Traces**; có thể mất vài chục giây để dữ liệu hiển thị.
