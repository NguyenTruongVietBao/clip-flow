# P04 — Player & Feed "Dành cho bạn" (lõi sản phẩm)

**Đọc**: SPEC §5 (VideoView), §6 (Feed, view), §8, §9 (Player). **Mục tiêu**: cuộn feed mượt dùng dữ liệu thật; **xóa toàn bộ `src/mocks/`**.

## Tasks

- **P04-T1** `feed` module: `for-you` theo SPEC §8 (loại video đã xem, trộn 7/2/1, khách dùng `sessionId`), cursor, `viewerState` theo batch. Cron 5 phút cập nhật `score`; hàm tính score tách riêng, thuần, có test.
- **P04-T2** `POST /videos/:id/view`: ghi `VideoView` (1 lần/video/session/24h), tăng `viewCount` bằng `UPDATE ... SET viewCount = viewCount + 1`.
- **P04-T3** `VideoPlayer`: HLS adapter (native/hls.js lazy), **windowing tối đa 3 `<video>`**, hook `useActiveVideo` (IntersectionObserver ≥ 0.7, chỉ 1 video phát), preload video kế, mute/volume bền vững (Zustand + localStorage), seek bar, phím tắt SPEC §9, hiệu ứng pause, nút thử lại khi lỗi.
- **P04-T4** `FeedList`: `useInfiniteQuery`, prefetch khi còn 3 video, scroll-snap, nút ↑/↓, khôi phục vị trí khi quay lại.
- **P04-T5** Đồng bộ URL `/@username/video/:id` bằng `replaceState`; trang video SSR (`generateMetadata`, OG, JSON-LD `VideoObject`) hydrate đúng video.
- **P04-T6** Trạng thái skeleton/rỗng/lỗi/offline.
- **P04-T7** Thay mọi mock bằng API thật; xóa `src/mocks/`; cập nhật seed (≥ 40 video đi qua pipeline P03).

## Gate

```
pnpm db:seed && pnpm verify
pnpm --filter web exec playwright test e2e/feed.spec.ts
grep -R "mocks/" apps/web/src && exit 1 || true
```
`feed.spec.ts` bắt buộc: cuộn qua 15 video, tại **mọi thời điểm** đúng 1 `<video>` không paused và tổng `<video>` trong DOM ≤ 3; F5 giữ đúng video theo URL.

- [ ] Cuộn ≥ 40 video: số phần tử `<video>` ≤ 3, bộ nhớ (JS heap) không tăng tuyến tính — ghi số đo đầu/cuối vào báo cáo.
- [ ] Giả lập "Fast 4G": khoảng đen khi chuyển video ≤ 300ms (đo bằng `requestVideoFrameCallback` hoặc thời điểm `playing`).
- [ ] Test hàm score và trộn feed pass; video đã xem không lặp lại trong 7 ngày.
- [ ] Không còn import từ `src/mocks/`.
