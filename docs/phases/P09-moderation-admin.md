# P09 — Kiểm duyệt & Admin tối thiểu

**Đọc**: SPEC §5 (Report, AuditLog), §6 (Reports/Admin). **Mục tiêu**: có công cụ xử lý nội dung vi phạm.

## Tasks

- **P09-T1** `reports`: tạo báo cáo (video/bình luận/người dùng), lý do chuẩn hóa, unique theo (reporter, target), throttle.
- **P09-T2** Tự động ẩn tạm video (`REMOVED`) khi đạt ngưỡng báo cáo (cấu hình qua env), chờ admin.
- **P09-T3** Admin API + trang `/admin` (guard role ADMIN ở **cả** API lẫn `proxy.ts`): danh sách báo cáo, xem nội dung, gỡ/khôi phục video, khóa tài khoản; mọi hành động ghi `AuditLog`.
- **P09-T4** Bộ lọc từ cấm cấu hình được (bảng DB hoặc file) áp dụng cho caption/bình luận.
- **P09-T5** Người dùng bị khóa: không đăng nhập được, nội dung bị ẩn khỏi mọi truy vấn qua `VideoAccessPolicy`.

## Gate

```
pnpm verify
pnpm --filter api test -- reports admin
pnpm --filter web exec playwright test e2e/admin.spec.ts
```

- [ ] User thường gọi API admin hoặc vào `/admin` → 403/redirect (test cả hai).
- [ ] Gỡ video làm video biến mất khỏi feed/search/profile/hashtag ngay (test), có bản ghi `AuditLog`.
- [ ] Báo cáo trùng bị từ chối; vượt ngưỡng tự ẩn video.
