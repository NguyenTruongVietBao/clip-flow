# SPEC — ClipFlow

Các file phase tham chiếu mục bằng số (ví dụ "SPEC §7"). Đây là nguồn sự thật; mâu thuẫn thì SPEC thắng.

## §1 Sản phẩm

Web chia sẻ video ngắn, bố cục và hành vi tương đương phiên bản web của TikTok, bản sắc **gốc** (tên ClipFlow, màu chủ đạo tím–hồng-cam, logo SVG tự vẽ).

- **Có**: đăng ký/đăng nhập/quên mật khẩu; upload video ≤ 60s, ≤ 200MB (mp4/mov/webm), caption ≤ 150 ký tự, `#hashtag`, `@mention`, visibility PUBLIC/FOLLOWERS/PRIVATE, bật/tắt bình luận; feed Dành cho bạn + Đang theo dõi; like, bình luận (1 cấp trả lời, like, ghim), lưu, chia sẻ; follow, block; hồ sơ (tab Videos/Đã lưu/Đã thích); Khám phá; tìm kiếm (Top/Người dùng/Video/Hashtag); thông báo; báo cáo; cài đặt; admin tối thiểu; i18n vi/en; sáng/tối.
- **Khách** xem được feed/profile/video/search; hành động ghi → mở modal đăng nhập rồi tự thực hiện lại.
- **Không làm**: livestream, DM, quà/xu, quảng cáo, shop, filter/hiệu ứng/thư viện nhạc, duet/stitch, ML, app native, thanh toán, WebSocket, queue ngoài DB.

## §2 Tech stack (cố định)

**Web (`apps/web`)**: React 19.3.x, Next.js 16.x (App Router, Turbopack, `proxy.ts`), TypeScript strict, React Compiler, Tailwind CSS v4, shadcn/ui (Radix), lucide-react, TanStack Query v5, Zustand v5, React Hook Form + Zod v4, Motion, hls.js, next-intl, next-themes, Sonner, openapi-typescript + openapi-fetch.
**API (`apps/api`)**: Node.js LTS mới nhất, NestJS + Fastify, Prisma, PostgreSQL (+ `pg_trgm`, `unaccent`), S3-compatible (MinIO local; AWS SDK v3), FFmpeg, argon2id, JWT, `@nestjs/swagger`, `@nestjs/throttler`, helmet, pino, nodemailer (Mailpit local).
**Repo/QA**: pnpm workspaces, Turborepo, Biome, Vitest, Testing Library, Playwright (+ axe-core), Husky + lint-staged + commitlint, GitHub Actions, Docker Compose (`postgres`, `minio`, `mailpit`).

## §3 Kiến trúc

Clean Architecture vừa đủ; không generic repository. Module backend: `auth, users, videos, feed, interactions, comments, follows, search, explore, notifications, reports, uploads, admin`. Worker video chạy cùng codebase api (process riêng được: `pnpm --filter api worker`), đọc `video_jobs` bằng `SELECT … FOR UPDATE SKIP LOCKED`.
Cursor pagination (base64url của `{sortKey,id}`), mọi danh sách. Số đếm denormalized, cập nhật trong transaction. Like/save/follow idempotent. Lỗi API: `{ "error": { "code", "message", "details"? } }`. Env validate bằng Zod lúc khởi động.

## §4 Cấu trúc repo

```
apps/web/src/{app/[locale]/(main|auth)/..., features/{feed,player,video,comments,profile,search,explore,upload,notifications,auth}, components/{ui,layout}, lib/{api,query,hooks,utils}, messages/{vi,en}.json, mocks/}
apps/web/e2e/
apps/api/src/{modules/*, common/{filters,guards,interceptors,pipes}, worker/}  apps/api/prisma/{schema.prisma,migrations,seed.ts}
packages/shared (Zod schema, type, hằng số)  packages/config (tsconfig, biome)
docker-compose.yml  docker-compose.prod.yml  turbo.json  pnpm-workspace.yaml  biome.json  .env.example
```

## §5 Mô hình dữ liệu (Prisma tối thiểu; thêm cột phụ trợ được)

- **User**: id(cuid), username(unique, lowercase, 3–24, `[a-z0-9._]`), email(unique), passwordHash, displayName, avatarKey, bio(≤80), isPrivate, followerCount, followingCount, likeReceivedCount, videoCount, role(USER|ADMIN), emailVerifiedAt, usernameChangedAt, deletedAt, createdAt
- **RefreshToken**: id, userId, tokenHash(unique), family, expiresAt, revokedAt, userAgent, ip
- **PasswordResetToken**: id, userId, tokenHash, expiresAt, usedAt
- **Video**: id, authorId, caption, status(UPLOADING|PROCESSING|READY|FAILED|REMOVED), visibility(PUBLIC|FOLLOWERS|PRIVATE), allowComments, originalKey, hlsKey, thumbnailKey, previewKey?, durationSec, width, height, aspectRatio, viewCount, likeCount, commentCount, saveCount, shareCount, score(float), publishedAt, createdAt, deletedAt, searchVector(tsvector)
- **Hashtag**(id, name unique lowercase, videoCount, recentCount), **VideoHashtag**(videoId, hashtagId), **Mention**(videoId?|commentId?, mentionedUserId)
- **Like**(userId, videoId), **Save**(userId, videoId), **CommentLike**(userId, commentId), **Follow**(followerId, followingId), **Block**(blockerId, blockedId): PK kép + createdAt
- **Comment**: id, videoId, authorId, parentId?, content(≤500), likeCount, replyCount, isPinned, createdAt, deletedAt
- **VideoView**: id, videoId, viewerId?, sessionId, watchedMs, createdAt
- **Notification**: id, userId, actorId, type(LIKE|COMMENT|REPLY|FOLLOW|MENTION), videoId?, commentId?, groupKey, readAt?, createdAt
- **Report**: id, reporterId, targetType(VIDEO|COMMENT|USER), targetId, reason, note?, status, createdAt (unique reporterId+targetType+targetId)
- **VideoJob**: id, videoId, status(PENDING|RUNNING|DONE|FAILED), attempts, lastError, lockedAt, createdAt, updatedAt
- **AuditLog**: id, adminId, action, targetType, targetId, meta(json), createdAt
- **Index bắt buộc**: Video(authorId,publishedAt desc), Video(status,visibility,score desc), Video(status,publishedAt desc), GIN Video.searchVector, trigram GIN cho User.username và Hashtag.name, Follow(followingId), Comment(videoId,createdAt), Notification(userId,createdAt desc), VideoView(videoId,createdAt), VideoJob(status,createdAt)

## §6 API (REST, prefix `/api/v1`, có OpenAPI)

- **Auth**: POST `/auth/register|login|refresh|logout|forgot-password|reset-password`; GET `/auth/me`
- **Users**: GET `/users/:username`; PATCH `/users/me`; POST `/users/me/avatar` (presigned); POST `/users/me/password`; DELETE `/users/me`; GET `/users/suggested`
- **Follow/Block**: POST|DELETE `/users/:id/follow`; GET `/users/:id/followers|following`; POST|DELETE `/users/:id/block`
- **Videos**: POST `/videos/upload-url`; POST `/videos/:id/complete`; GET|PATCH|DELETE `/videos/:id`; POST `/videos/:id/view|share`; GET `/users/:username/videos`; GET `/users/me/liked|saved`
- **Feed**: GET `/feed/for-you?cursor=&sessionId=`; GET `/feed/following?cursor=`
- **Tương tác**: POST|DELETE `/videos/:id/like|save`
- **Comments**: GET|POST `/videos/:id/comments`; GET `/comments/:id/replies`; DELETE `/comments/:id`; POST|DELETE `/comments/:id/like`; POST `/comments/:id/pin`
- **Explore/Search**: GET `/explore?category=`; GET `/hashtags/trending`; GET `/hashtags/:name`; GET `/hashtags/:name/videos`; GET `/search/suggest?q=`; GET `/search?q=&type=top|users|videos|hashtags`
- **Notifications**: GET `/notifications?type=`; GET `/notifications/unread-count`; POST `/notifications/read-all`
- **Reports/Admin**: POST `/reports`; GET `/admin/reports`; POST `/admin/videos/:id/remove|restore`; POST `/admin/users/:id/suspend`
- **Hệ thống**: GET `/health`
- **Rate limit**: `/auth/*` 10/phút/IP; endpoint ghi 60/phút/user; `/videos/upload-url` 10/giờ/user; trả `Retry-After`.
- Mọi video trả kèm `viewerState {liked, saved, following}` (join theo batch, không N+1).

## §7 Pipeline video

1. `POST /videos/upload-url` → kiểm tra giới hạn, tạo Video `UPLOADING`, trả presigned PUT (hết hạn 10 phút, ràng buộc content-type + content-length).
2. Client PUT trực tiếp lên S3 bằng XHR (có progress, hủy được).
3. `POST /videos/:id/complete` → xác minh object tồn tại, kiểm tra magic bytes, chuyển `PROCESSING`, tạo `VideoJob`.
4. Worker: `ffprobe` (phải có video stream, ≤ 60s) → transcode → thumbnail → cập nhật `READY` + `publishedAt`, parse hashtag (tối đa 10)/mention. Retry 3 lần backoff, sau đó `FAILED` + `lastError`. Job `RUNNING` > 10 phút được giải phóng.
5. Client poll `GET /videos/:id` mỗi 2s khi `PROCESSING`.
6. Xóa video = xóa mềm; job dọn dẹp xóa object S3 sau 7 ngày.

Mẫu lệnh FFmpeg (agent phải kiểm chứng bằng file thật, tạo thư mục `v0`, `v1` trước; nếu nguồn không có audio thì thêm nguồn `-f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100` và `-shortest`):

```
ffmpeg -y -i "$IN" -t 60 \
  -filter_complex "[0:v]split=2[a][b];[a]scale=-2:720[v720];[b]scale=-2:360[v360]" \
  -map "[v720]" -map 0:a -map "[v360]" -map 0:a \
  -c:v libx264 -preset veryfast -profile:v main -crf 23 -g 60 -keyint_min 60 -sc_threshold 0 \
  -c:a aac -b:a 128k \
  -f hls -hls_time 2 -hls_playlist_type vod -hls_segment_type fmp4 \
  -master_pl_name master.m3u8 -var_stream_map "v:0,a:0 v:1,a:1" \
  -hls_segment_filename "$OUT/v%v/seg_%03d.m4s" "$OUT/v%v/index.m3u8"
ffmpeg -y -ss 1 -i "$IN" -frames:v 1 -vf "scale=540:-2" "$OUT/thumb.webp"
```
Upload `$OUT` lên S3 với `Cache-Control: public, max-age=31536000, immutable` cho segment, `no-cache` cho manifest.

## §8 Thuật toán feed

**Dành cho bạn**: chỉ `READY`+`PUBLIC`, tác giả không bị chặn/xóa, loại video đã xem 7 ngày (theo `VideoView`, hoặc `sessionId` cho khách).
`score = (likes*3 + comments*5 + saves*4 + shares*6 + views*0.1) / (ageHours + 2)^1.5`. Cron 5 phút cập nhật `score` cho video đăng ≤ 14 ngày. Mỗi trang 10 video = 7 theo score + 2 từ người đang theo dõi + 1 ngẫu nhiên top 200. Khách: top thịnh hành.
**Đang theo dõi**: `publishedAt DESC`, cursor `(publishedAt,id)`.

## §9 Giao diện

**Desktop ≥1024px**: sidebar trái cố định (~240px): logo, ô tìm kiếm (mở panel), mục Dành cho bạn / Khám phá / Đang theo dõi / Tải lên / Hoạt động(badge) / Hồ sơ, khối Tài khoản gợi ý, khối Đang theo dõi (tối đa 8), nút theme + ngôn ngữ; khách thấy nút Đăng nhập. Header: Tải lên, chuông, avatar menu. Giữa: feed dọc, mỗi video chiếm trọn chiều cao khả dụng, `scroll-snap-type: y mandatory`, letterbox nền mờ. Phải video: cột hành động (avatar + nút `+` follow, like, comment, save, share, số rút gọn 1.2K/3.4M). Panel bình luận trượt từ phải, cạnh video. Nút ↑/↓ chuyển video.
**<640px**: feed toàn màn hình, bottom nav (Trang chủ, Khám phá, ➕, Hoạt động, Hồ sơ), tab trên Đang theo dõi/Dành cho bạn, bình luận là bottom sheet. **640–1024px**: sidebar thu thành thanh icon. Dùng `100dvh` + safe-area.
**Player**: `<video playsinline>`; Safari HLS native, nơi khác hls.js (lazy). **Chỉ 1 video phát**; IntersectionObserver (threshold ≥ 0.7). **Windowing: tối đa 3 `<video>` trong DOM**, còn lại là poster; preload manifest + vài segment của video kế. Autoplay muted; mute/volume lưu `localStorage` (Zustand). Click: play/pause; double-click/tap: like + trái tim Motion (tôn trọng `prefers-reduced-motion`). Seek bar kéo được. Phím tắt (khi không focus input): `↑/↓|J/K`, `Space`, `M`, `L`, `C`, `F`. URL đồng bộ `/@user/video/:id` bằng `replaceState`. Đếm view khi xem ≥2s hoặc ≥50% (1 lần/video/session). Lỗi tải → nút thử lại.
**Trang**: `/`, `/following`, `/explore`, `/search`, `/upload`, `/@:username`, `/@:username/video/:id` (SSR + OG + JSON-LD), `/tag/:name`, `/activity`, `/settings/*`, `/admin`, `/login`, `/register`, `/forgot-password`, 404, error.
**Component UI** (đủ hover/focus-visible/disabled/loading): Button, IconButton, Avatar, Input, Textarea, Dialog, Sheet, DropdownMenu, Tabs, Tooltip, Skeleton, Toast, Badge, Switch. Token màu/spacing/radius bằng CSS variables (`@theme`), font Inter self-host qua `next/font`.

## §10 Phi chức năng

- **Bảo mật**: validate MIME bằng magic bytes; sanitize caption/comment; kiểm tra `Origin` cho request ghi + `SameSite=Lax`; CORS whitelist; kiểm tra quyền sở hữu; chống user enumeration; refresh rotation + phát hiện tái sử dụng (thu hồi cả family); CSP chặt, HSTS ở prod; không lộ stack trace.
- **Hiệu năng**: LCP < 2.5s, CLS < 0.1 (trang video, mobile); `next/image`; code-split `hls.js` + panel; segment HLS cache dài hạn.
- **A11y**: bàn phím đầy đủ, `aria-label` cho nút icon, focus ring, WCAG AA, focus trap ở dialog/sheet.
- **SEO**: SSR + `generateMetadata`, JSON-LD `VideoObject`, `sitemap.xml`, `robots.txt`, oEmbed `/api/oembed`.
- **Seed**: ≥8 user (1 admin), ≥40 video (sinh bằng `ffmpeg -f lavfi` rồi nhân bản, **đi qua đúng pipeline**), ~20 hashtag, ≥200 like, ≥80 bình luận (có reply), follow chéo.
