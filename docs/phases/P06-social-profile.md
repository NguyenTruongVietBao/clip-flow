# P06 — Quan hệ xã hội & Hồ sơ

**Đọc**: SPEC §5 (Follow, Block, visibility), §6 (Users, Follow, Feed following), §9. **Mục tiêu**: follow, hồ sơ, feed Đang theo dõi, quyền riêng tư đúng ở mọi nơi.

## Tasks

- **P06-T1** `follows` module: follow/unfollow idempotent, cập nhật `followerCount/followingCount` trong transaction, không tự follow, thông báo FOLLOW, danh sách followers/following (cursor), block/unblock (ẩn nội dung hai chiều, tự hủy follow hai phía).
- **P06-T2** `users` module: `GET /users/:username` (kèm `viewerState`), `PATCH /users/me` (displayName, bio, username đổi tối đa 1 lần/30 ngày), avatar qua presigned URL (crop vuông phía client, ≤ 5MB), `GET /users/suggested` (bạn của bạn trước, rồi top follower, loại người đã follow/bị chặn).
- **P06-T3** Chính sách hiển thị **tập trung một chỗ** (`VideoAccessPolicy`/query helper): PUBLIC / FOLLOWERS / PRIVATE × khách / follower / chủ / bị chặn / admin. **Mọi truy vấn video** (feed, profile, search, hashtag, trang chi tiết, liked/saved) bắt buộc đi qua helper này.
- **P06-T4** Feed `following` + trang `/following` dùng lại `FeedList`.
- **P06-T5** Trang `/@username` (SSR): header, nút Follow/Chỉnh sửa/Chặn, tab **Videos** (lưới 9:16, thumbnail + lượt xem, hover phát preview), **Đã lưu**, **Đã thích** (chỉ chủ tài khoản), tài khoản private hiển thị "Tài khoản riêng tư"; metadata OG.
- **P06-T6** Dialog followers/following có infinite scroll và nút follow tại chỗ; sidebar hiển thị "Đang theo dõi" và "Gợi ý" thật.
- **P06-T7** `/settings/profile` chỉnh sửa hồ sơ + đổi avatar.

## Gate

```
pnpm verify
pnpm --filter api test -- access-policy follows
pnpm --filter web exec playwright test e2e/social.spec.ts
```

- [ ] Test ma trận quyền (≥ 5 vai × 3 mức visibility × mọi endpoint trả video) pass 100%, không rò rỉ.
- [ ] Follow/unfollow cập nhật số hai phía và optimistic; user bị chặn không thấy nhau.
- [ ] A follow B → video của B xuất hiện ở `/following` của A.
- [ ] Trang profile SSR có `<title>` và OG đúng.
