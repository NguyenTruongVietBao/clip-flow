# P00 — Nền tảng dự án

**Đọc**: SPEC §2, §3, §4. **Mục tiêu**: bộ khung chạy được, CI xanh, lệnh chuẩn đầy đủ.

## Tasks

- **P00-T1** Khởi tạo monorepo: `pnpm-workspace.yaml`, `turbo.json`, `apps/web` (Next.js + TS + Tailwind v4 + shadcn/ui), `apps/api` (NestJS + Fastify), `packages/shared`, `packages/config`. Tra và **ghim** phiên bản (AGENTS §3), điền bảng vào `DECISIONS.md`.
- **P00-T2** Biome (lint + format), tsconfig kế thừa từ `packages/config`, path alias, Husky + lint-staged, commitlint (Conventional Commits).
- **P00-T3** Scripts gốc đúng như AGENTS §4 (`dev, build, lint, typecheck, test, test:e2e, db:migrate, db:seed, verify`). `test:e2e` và `db:*` có thể là stub chạy được (exit 0) tới khi phase tương ứng.
- **P00-T4** `docker-compose.yml`: postgres, minio (init tự tạo bucket `clipflow`), mailpit. Healthcheck cho từng service.
- **P00-T5** Env: schema Zod validate lúc khởi động cho web và api; `.env.example` đầy đủ (DB, S3, JWT secrets, SMTP, URL web/api, `WORKER_CONCURRENCY`).
- **P00-T6** API: `/api/v1/health` (kiểm DB + S3), Swagger `/docs`, pino, filter lỗi thống nhất (SPEC §3), helmet, CORS whitelist, throttler toàn cục.
- **P00-T7** Web: layout gốc, `next-intl` (vi mặc định, en), `next-themes`, trang `/` hiển thị trạng thái health của API (tạm thời).
- **P00-T8** `packages/shared`: export một Zod schema mẫu + type, dùng được ở cả web và api (chứng minh wiring).
- **P00-T9** GitHub Actions `ci.yml`: cache pnpm → `pnpm verify`.
- **P00-T10** `README.md` (yêu cầu, cách chạy), hoàn thiện `DECISIONS.md`.

## Gate (phải pass hết)

```
docker compose up -d && docker compose ps          # mọi service healthy
pnpm install --frozen-lockfile
pnpm verify
pnpm dev &  sleep 15 && curl -fsS localhost:4000/api/v1/health | grep -q '"ok"'
curl -fsS localhost:3000/vi | grep -qi clipflow
```

- [ ] Health trả DB và S3 đều `ok`.
- [ ] Đổi ngôn ngữ vi/en và sáng/tối hoạt động.
- [ ] Không còn phiên bản `latest`/`^`/`~` trong `package.json` cho dependency chính.
- [ ] Commit hook chặn commit sai định dạng.
