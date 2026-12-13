# P01 — Design system & App Shell (dữ liệu giả)

**Đọc**: SPEC §9. **Mục tiêu**: toàn bộ khung giao diện đúng responsive, chưa cần backend. Dữ liệu giả chỉ nằm trong `apps/web/src/mocks/`.

## Tasks

- **P01-T1** Token thiết kế (màu sáng/tối, radius, shadow, typography) bằng `@theme`; cài đủ component shadcn ở SPEC §9; Inter qua `next/font`.
- **P01-T2** Logo SVG ClipFlow gốc + favicon; bảng màu tím–hồng-cam.
- **P01-T3** `AppShell`: `Sidebar` (đủ mục, khối gợi ý/đang theo dõi từ mock), `TopBar`, `MobileBottomNav`, `SearchPanel` (UI), chuyển bố cục theo 3 breakpoint (SPEC §9).
- **P01-T4** `AuthModal` (tab Đăng nhập/Đăng ký) mở từ bất kỳ đâu qua Zustand `useAuthModal.open({ reason })`; form dùng RHF + Zod (chưa gọi API).
- **P01-T5** `VideoCard` (poster, caption có hashtag/mention dạng link, tác giả), `ActionBar` (like/comment/save/share, số rút gọn, trạng thái đã like), `FollowButton`, `CommentPanel` (desktop sidebar/mobile sheet, dữ liệu mock).
- **P01-T6** Hàm `formatCount` (999→"999", 1200→"1.2K", 3 400 000→"3.4M") + unit test.
- **P01-T7** Trang `/dev/ui` liệt kê mọi component với đủ trạng thái (chỉ bật ở môi trường dev).
- **P01-T8** Chuỗi hiển thị đưa vào `messages/vi.json` và `en.json`.

## Gate

```
pnpm verify
pnpm --filter web exec playwright test e2e/shell.spec.ts   # tạo spec: 3 viewport 375/768/1440, không cuộn ngang, điều hướng chính
```

- [ ] Spec kiểm tra không tràn ngang ở 375/768/1440 và pass.
- [ ] Dialog/Sheet có focus trap, Esc đóng, phím Tab đi hết sidebar.
- [ ] Lighthouse a11y ≥ 95 trên `/` (ghi số vào báo cáo).
- [ ] `formatCount` có test pass.
