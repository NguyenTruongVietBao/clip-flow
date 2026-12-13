# P07 — Khám phá, Tìm kiếm, Hashtag

**Đọc**: SPEC §5 (Hashtag, searchVector, index), §6 (Explore/Search), §9. **Mục tiêu**: tìm và khám phá nhanh, đúng quyền.

## Tasks

- **P07-T1** Cron cập nhật `Hashtag.recentCount` (video 7 ngày gần nhất) → hashtag thịnh hành.
- **P07-T2** `explore`: `GET /explore?category=` (danh mục cố định ánh xạ tới hashtag/bộ lọc: Tất cả, Ca nhạc, Hài hước, Thể thao, Ẩm thực, Du lịch, Giáo dục), `GET /hashtags/trending`, `/hashtags/:name`, `/hashtags/:name/videos`.
- **P07-T3** `search`: `suggest` (tiền tố username/hashtag), `search` 4 tab; video dùng `tsvector` + `ts_rank` kết hợp `score` với cấu hình hỗ trợ **không dấu** (`unaccent`); người dùng/hashtag dùng `pg_trgm`; **qua `VideoAccessPolicy` của P06**.
- **P07-T4** `/explore`: chip danh mục cuộn ngang, lưới video (hover preview, lượt xem, tác giả), mở trang video kèm danh sách "tiếp theo" cùng danh mục.
- **P07-T5** Search UI: panel gợi ý debounce 250ms, điều hướng ↑/↓/Enter/Esc, lịch sử localStorage (tối đa 10, có xóa), trang `/search?q=` với tab + infinite scroll, tô đậm từ khóa.
- **P07-T6** `/tag/:name` (SSR): tiêu đề, số video, lưới video, `generateMetadata`.
- **P07-T7** Seed lớn: script sinh 10 000 bản ghi Video giả (không cần file thật) để đo hiệu năng truy vấn.

## Gate

```
pnpm verify
pnpm --filter api test -- search explore
pnpm --filter web exec playwright test e2e/search.spec.ts
pnpm --filter api exec tsx scripts/bench-search.ts   # tạo: in p95 cho suggest, search video, feed for-you trên 10k video
```

- [ ] Tìm "am thuc" ra kết quả chứa "ẩm thực".
- [ ] p95 `suggest` < 150ms và `search` < 300ms trên 10k video (ghi số vào báo cáo); nếu không đạt, bổ sung index/`EXPLAIN ANALYZE` và ghi lại.
- [ ] Video PRIVATE/FOLLOWERS không xuất hiện trong search/hashtag với người không có quyền (test).
- [ ] Điều hướng bàn phím trong panel gợi ý hoạt động.
