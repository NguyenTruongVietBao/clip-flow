# P03 — Upload & Pipeline video

**Đọc**: SPEC §5 (Video, VideoJob, Hashtag), §6 (Videos), §7, §10. **Mục tiêu**: đăng video và có HLS phát được.

## Tasks

- **P03-T1** `uploads` module: presigned PUT (video + avatar), ràng buộc content-type/size, throttle.
- **P03-T2** `videos` module: `upload-url`, `complete` (xác minh object, magic bytes), `GET/PATCH/DELETE /videos/:id` (xóa mềm), quyền sở hữu.
- **P03-T3** `VideoProcessor`: `ffprobe` (xác thực), transcode HLS theo mẫu SPEC §7 (xử lý nguồn không có audio), thumbnail, upload kết quả với header cache đúng.
- **P03-T4** `JobRunner`: poll `video_jobs` bằng `FOR UPDATE SKIP LOCKED`, `WORKER_CONCURRENCY`, retry 3 lần backoff, giải phóng job `RUNNING` > 10 phút, script `pnpm --filter api worker`.
- **P03-T5** Parse hashtag (regex Unicode, tối đa 10) và mention khi `READY`; cập nhật `videoCount` và `Hashtag.videoCount`.
- **P03-T6** Job dọn dẹp: xóa object S3 của video đã xóa mềm sau 7 ngày.
- **P03-T7** Trang `/upload`: kéo thả/chọn file, kiểm tra phía client (loại, ≤200MB, ≤60s qua `loadedmetadata`), preview cục bộ, form caption (đếm ký tự, gợi ý hashtag), visibility, bật/tắt bình luận, **upload XHR có progress + hủy**, màn "Đang xử lý" poll 2s, chuyển tới video khi `READY`, `beforeunload` khi đang upload.
- **P03-T8** Fixtures test: sinh video mẫu bằng `ffmpeg -f lavfi` (có audio, không audio, 90s, file hỏng, file giả đuôi `.mp4`).

## Gate

```
pnpm verify
pnpm --filter api test -- video-processor upload-flow     # dùng MinIO thật từ compose
pnpm --filter web exec playwright test e2e/upload.spec.ts
```

- [ ] Video 30s: `READY` trong < 60s, bucket có `master.m3u8`, 2 rendition, thumbnail.
- [ ] Video 90s, file không phải video, file giả đuôi → bị từ chối, thông báo lỗi rõ.
- [ ] Nguồn không có audio vẫn ra HLS hợp lệ.
- [ ] Dừng worker giữa chừng rồi chạy lại: job được nhận lại, không mất video, không xử lý trùng (test).
- [ ] `ffprobe` trên `master.m3u8` hợp lệ; phát được bằng hls.js trong Chromium (E2E kiểm `videoWidth > 0`).
