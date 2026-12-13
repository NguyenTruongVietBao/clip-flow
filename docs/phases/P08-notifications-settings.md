# P08 — Thông báo & Cài đặt

**Đọc**: SPEC §5 (Notification, User), §6 (Notifications, Users), §9. **Mục tiêu**: thông báo gần thời gian thực (polling), cài đặt hoàn chỉnh.

## Tasks

- **P08-T1** `notifications`: list theo loại (cursor), `unread-count`, `read-all`, **gộp** cùng loại cùng video trong 1 giờ qua `groupKey` ("A và 5 người khác đã thích…"), không thông báo cho chính mình, tôn trọng block.
- **P08-T2** Web polling `unread-count` mỗi 30s, **tạm dừng khi tab ẩn** (`visibilitychange`), refetch khi tab hiện lại. **Không thêm WebSocket/SSE.**
- **P08-T3** Trang `/activity`: tab Tất cả/Thích/Bình luận/Theo dõi/Đề cập, nhấp điều hướng đúng đích (video, bình luận được tô sáng), đánh dấu đã đọc, trạng thái rỗng.
- **P08-T4** `/settings`: hồ sơ, tài khoản (đổi mật khẩu — thu hồi mọi refresh token khác; xóa tài khoản có xác nhận mật khẩu, xóa mềm 30 ngày), quyền riêng tư (tài khoản riêng tư, ai được bình luận), danh sách đã chặn, ngôn ngữ, giao diện.
- **P08-T5** Hoàn thiện UX: 404/error đẹp, trạng thái rỗng cho mọi danh sách, skeleton và toast đồng nhất. PWA manifest + icon (tùy chọn).

## Gate

```
pnpm verify
pnpm --filter api test -- notifications account
pnpm --filter web exec playwright test e2e/notifications.spec.ts
```

- [ ] A like video của B → B thấy badge ≤ 30s, nhấp dẫn đúng video.
- [ ] Gộp thông báo đúng; không có thông báo tự gửi cho chính mình.
- [ ] Polling dừng khi tab ẩn (test bằng giả lập `document.hidden`).
- [ ] Xóa tài khoản ẩn mọi nội dung; đăng nhập lại trong 30 ngày khôi phục — hoặc hành vi khác được ghi rõ vào `DECISIONS.md` và có test.
