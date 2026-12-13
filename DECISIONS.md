# DECISIONS

## Bảng phiên bản đã ghim

Tra qua `pnpm view <pkg> version` ngày 2026-12-13 (Asia/Saigon). Node.js 26.15.0 LTS được đối chiếu với danh mục phát hành chính thức.

| Package | Phiên bản |
|---|---|
| `@aws-sdk/client-s3` | 3.1189.0 |
| `@biomejs/biome` | 2.6.11 |
| `@commitlint/cli` | 21.3.0 |
| `@commitlint/config-conventional` | 21.3.0 |
| `@fastify/helmet` | 13.2.1 |
| `@fastify/static` | 10.1.12 |
| `@nestjs/common` | 12.6.3 |
| `@nestjs/core` | 12.6.3 |
| `@nestjs/platform-fastify` | 12.6.3 |
| `@nestjs/swagger` | 12.1.3 |
| `@nestjs/throttler` | 6.8.0 |
| `@radix-ui/react-slot` | 1.5.3 |
| `@tailwindcss/postcss` | 4.3.5 |
| `@types/node` | 26.6.12 |
| `@types/pg` | 8.23.1 |
| `@types/react` | 19.3.3 |
| `@types/react-dom` | 19.3.0 |
| `babel-plugin-react-compiler` | 1.0.0 |
| `class-variance-authority` | 0.7.1 |
| `clsx` | 2.1.1 |
| `fastify` | 5.12.8 |
| `husky` | 9.1.7 |
| `lint-staged` | 17.7.0 |
| `lucide-react` | 1.91.0 |
| `next` | 16.5.1 |
| `next-intl` | 4.17.2 |
| `next-themes` | 0.4.6 |
| `Node.js` | 26.15.0 LTS |
| `pg` | 8.23.1 |
| `pino` | 10.4.0 |
| `pnpm` | 12.29.0 |
| `postcss` | 8.5.35 |
| `react` | 19.3.1 |
| `react-dom` | 19.3.1 |
| `reflect-metadata` | 0.2.2 |
| `rxjs` | 7.8.2 |
| `tailwind-merge` | 3.7.3 |
| `tailwindcss` | 4.3.5 |
| `turbo` | 2.11.14 |
| `typescript` | 6.0.3 |
| `vitest` | 5.1.2 |
| `zod` | 4.6.7 |

## Giả định

- 2026-12-13 — Repo ban đầu chưa có Git. Khởi tạo nhánh `main` để ghi commit theo từng task.
- 2026-12-13 — Cổng PostgreSQL 5432 đã được dùng trên máy kiểm chứng. Dùng cổng 15432 trong `.env` local, giữ mặc định 5432 trong Compose và tệp mẫu.

## Đánh đổi kiến trúc

- TypeScript 6.0.3 là bản vá của nhánh mới nhất tương thích với peer range của Swagger và cấu hình decorator metadata của NestJS. Fastify 5.12.8 khớp phiên bản adapter NestJS, còn `@fastify/static` 10.1.12 thuộc nhánh Swagger và adapter cùng hỗ trợ.
- `pg` và `@types/pg` phục vụ probe `SELECT 1` trước khi có Prisma schema ở P02. `@aws-sdk/client-s3` kiểm tra bucket đã tạo qua `HeadBucket`.
- `@fastify/static` phục vụ asset Swagger, `@fastify/helmet` tích hợp Helmet với Fastify. `postcss` và plugin Tailwind phục vụ build CSS, `babel-plugin-react-compiler` bật React Compiler, và Slot, CVA, clsx cùng tailwind-merge hỗ trợ component shadcn/ui.
- API và worker phát triển dùng TypeScript watch và Node watch trên cùng output đã biên dịch. Cấu hình này giữ decorator metadata đồng nhất giữa `pnpm dev` và build production.
- Docker Hub và Quay từ chối tải MinIO và mc trong môi trường kiểm chứng. Docker Compose build bản upstream từ commit ghim, chỉ publish trên loopback cho môi trường local. MinIO dùng bản `RELEASE.2025-10-15T17-29-55Z`, mc dùng `RELEASE.2025-08-13T08-35-41Z`.
- Worker P00 kiểm tra khả năng kết nối DB và S3 theo chu kỳ. Pipeline video bắt đầu từ P03. Test E2E và lệnh Prisma giữ chỗ đến phase tương ứng.
