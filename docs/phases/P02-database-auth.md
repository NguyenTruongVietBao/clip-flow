# P02 — Database & Xác thực

**Đọc**: SPEC §3, §5, §6 (Auth, Users), §10 (Bảo mật). **Mục tiêu**: tài khoản thật, phiên an toàn, nối vào UI.

## Tasks

- **P02-T1** `schema.prisma` đủ theo SPEC §5; migration đầu; SQL migration bật `pg_trgm`, `unaccent` và tạo trigger/cột `searchVector` + các index bắt buộc.
- **P02-T2** `auth` module: register (kiểm trùng username/email, mật khẩu ≥ 8 ký tự), login, refresh (**rotation + phát hiện tái sử dụng → thu hồi cả family**), logout, `me`, forgot/reset password (gửi mail qua Mailpit, token hash trong DB, hết hạn 1 giờ).
- **P02-T3** `AuthGuard` (JWT từ cookie `httpOnly; Secure(prod); SameSite=Lax`), `OptionalAuthGuard`, `@CurrentUser()`, kiểm tra `Origin` cho request ghi.
- **P02-T4** Throttle `/auth/*`; log đăng nhập thất bại (không ghi mật khẩu/token).
- **P02-T5** Sinh OpenAPI client (`openapi-typescript`) cho web, bọc trong `lib/api` bằng `openapi-fetch`; **single-flight refresh** khi 401 (nhiều request đồng thời chỉ gọi refresh một lần).
- **P02-T6** Web: nối `AuthModal` + trang `/login`, `/register`, `/forgot-password`, `/reset-password`; `useSession()` (TanStack Query) hydrate từ SSR; `proxy.ts` chỉ bảo vệ `/upload`, `/settings/*`, `/activity`, `/admin`.
- **P02-T7** `useRequireAuth(action)`: khách → mở modal; sau đăng nhập tự chạy lại `action`.
- **P02-T8** Kiểm duyệt đầu vào bằng schema Zod dùng chung ở `packages/shared`.
- **P02-T9** `db:seed` bản đầu: admin + vài user (đủ để dev).

## Gate

```
pnpm db:migrate && pnpm verify
pnpm --filter api test              # gồm test auth bên dưới
pnpm --filter web exec playwright test e2e/auth.spec.ts
```
Test bắt buộc (tạo): đăng ký trùng, sai mật khẩu, hết hạn token, refresh tái sử dụng thu hồi family, reset password dùng token 2 lần bị từ chối.

- [ ] Đăng ký → đăng xuất → đăng nhập → reload giữ phiên (E2E pass).
- [ ] Email reset hiện trong Mailpit (kiểm bằng API Mailpit trong test).
- [ ] Mật khẩu là argon2id; grep log/repo không thấy token hay mật khẩu.
- [ ] 10 request đăng nhập liên tiếp từ cùng IP bị 429 kèm `Retry-After`.
