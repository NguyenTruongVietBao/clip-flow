# ClipFlow

Nền tảng phát triển ClipFlow gồm web Next.js, API NestJS/Fastify và tiến trình worker.

## Yêu cầu

- Node.js 26.15.0 LTS theo `.node-version`.
- pnpm 12.29.0 theo `package.json`. Cài bằng `npm install --global pnpm@12.29.0` nếu máy chưa có.
- Git và Docker với Compose v2 trở lên. Trên Windows, khởi động Docker Desktop với Linux containers.

## Chạy cục bộ

Tại thư mục gốc của repo, sao chép `.env.example` thành `.env`, rồi chạy các lệnh dưới đây.

```sh
pnpm install --frozen-lockfile
docker compose up -d
docker compose ps --all
pnpm dev
```

PostgreSQL, MinIO và Mailpit cần báo `healthy`. Tiến trình `minio-init` sẽ tạo bucket `clipflow` và thoát thành công. Lượt đầu có thể mất vài phút để build MinIO và `mc` từ mã nguồn đã ghim.

| Thành phần | Địa chỉ |
|---|---|
| Web (tiếng Việt mặc định) | [http://localhost:3000/vi](http://localhost:3000/vi) |
| Web (tiếng Anh) | [http://localhost:3000/en](http://localhost:3000/en) |
| API health | [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health) |
| Swagger UI | [http://localhost:4000/docs](http://localhost:4000/docs) |
| MinIO Console | [http://localhost:9001](http://localhost:9001) |
| Mailpit | [http://localhost:8025](http://localhost:8025) |

Các giá trị trong `.env.example` dùng cho môi trường local. Nếu cổng PostgreSQL 5432 đang được dùng, chọn cổng rảnh và cập nhật đồng thời `POSTGRES_PORT` và cổng trong `DATABASE_URL`. Tiếp tục dùng `localhost:3000` khi thử CORS với giá trị `WEB_URL` mặc định.

## Lệnh chuẩn

| Lệnh | Tác dụng |
|---|---|
| `pnpm dev` | Chạy web, API và worker qua Turborepo |
| `pnpm build` | Build các package và ứng dụng |
| `pnpm lint` | Kiểm tra lint và định dạng bằng Biome |
| `pnpm typecheck` | Kiểm tra TypeScript strict |
| `pnpm test` | Chạy Vitest |
| `pnpm test:e2e` | Lệnh giữ chỗ đến P10 |
| `pnpm db:migrate`, `pnpm db:seed` | Lệnh giữ chỗ đến P02 |
| `pnpm verify` | Chạy lint, typecheck, test và build |

Worker có thể chạy riêng bằng `pnpm --filter api worker` sau khi chạy `pnpm build`. CI chạy `pnpm verify` trên Linux với lockfile cố định. Commit dùng định dạng Conventional Commits, ví dụ `feat: add a health endpoint`.
