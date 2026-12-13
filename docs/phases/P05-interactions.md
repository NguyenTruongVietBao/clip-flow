# P05 — Tương tác (Like, Lưu, Bình luận, Chia sẻ)

**Đọc**: SPEC §3, §5 (Like, Save, Comment, Notification), §6, §9. **Mục tiêu**: phản hồi tức thì, số liệu luôn đúng.

## Tasks

- **P05-T1** `interactions` module: like/unlike, save/unsave **idempotent**, cập nhật `likeCount/saveCount/likeReceivedCount` trong transaction; tạo `Notification` LIKE (không tạo lại khi like–unlike–like trong 24h, không thông báo cho chính mình).
- **P05-T2** `comments` module: list (cursor; "Hàng đầu" theo likeCount + gần đây, và "Mới nhất"), tạo, trả lời 1 cấp (reply vào reply → gắn parent gốc + mention), xóa (tác giả hoặc chủ video), ghim (chủ video, tối đa 1), like bình luận, tôn trọng `allowComments`, parse `@mention` → thông báo, `replyCount/commentCount` đúng.
- **P05-T3** Web: `useLikeMutation/useSaveMutation` **optimistic** (cập nhật cache feed + trang video + profile; rollback + toast khi lỗi).
- **P05-T4** `CommentPanel` thật: infinite scroll, ô nhập (Enter gửi, Shift+Enter xuống dòng, đếm ký tự), mở/thu trả lời, menu xóa/ghim/báo cáo, trạng thái "Bình luận đã tắt".
- **P05-T5** Chia sẻ: copy link + toast, Web Share API khi có, `POST /videos/:id/share` (throttle).
- **P05-T6** Hiệu ứng trái tim double-tap/double-click, tôn trọng `prefers-reduced-motion`.

## Gate

```
pnpm verify
pnpm --filter api test -- interactions comments
pnpm --filter web exec playwright test e2e/interactions.spec.ts
```
Test bắt buộc: 20 request like song song cùng một user/video → `likeCount` đúng 1; unlike lặp lại không làm số đếm âm; rollback optimistic khi API trả 500.

- [ ] Reload sau mọi hành động vẫn đúng số đếm.
- [ ] Phản hồi UI < 100ms khi like (đo trong E2E), tự rollback khi lỗi.
- [ ] Trả lời, ghim, xóa, tắt bình luận hoạt động đúng quyền (kiểm cả bằng gọi API trực tiếp bằng user khác → 403).
- [ ] Khách bấm like/comment → modal đăng nhập, đăng nhập xong hành động tự thực hiện lại.
