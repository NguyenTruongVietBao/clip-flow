# P10 — Hoàn thiện, E2E, triển khai

**Đọc**: SPEC §10. **Mục tiêu**: sẵn sàng phát hành bản demo.

## Tasks

- **P10-T1** Hiệu năng: Lighthouse mobile cho `/`, `/@:u/video/:id`, `/explore`; `@next/bundle-analyzer`; lazy-load `hls.js`/panel/dialog; `EXPLAIN ANALYZE` mọi truy vấn feed/search, bổ sung index nếu cần.
- **P10-T2** Bảo mật: rà OWASP Top 10, `pnpm audit`, CSP chặt, HSTS (prod), thử IDOR trên **mọi** endpoint ghi (viết test tự động liệt kê route từ OpenAPI và thử bằng user khác), kiểm tra giới hạn upload và rate limit.
- **P10-T3** A11y: axe-core trong Playwright cho các trang chính, không còn lỗi `serious/critical`.
- **P10-T4** E2E tối thiểu 6 kịch bản: (1) khách xem feed + modal đăng nhập, (2) đăng ký → upload → READY, (3) like/bình luận/trả lời, (4) follow → feed Đang theo dõi, (5) tìm kiếm + hashtag, (6) báo cáo + admin gỡ video.
- **P10-T5** `sitemap.xml`, `robots.txt`, oEmbed `/api/oembed`, kiểm JSON-LD.
- **P10-T6** Triển khai: Dockerfile đa tầng cho web, api (có FFmpeg), worker; `docker-compose.prod.yml`; tài liệu biến môi trường, cách trỏ sang S3/R2, cách đặt CDN trước bucket HLS.
- **P10-T7** Tài liệu: hoàn thiện `README.md` (kiến trúc, sơ đồ luồng upload, chạy/test/seed), `DECISIONS.md`, `docs/scaling.md` (khi nào thêm Redis, queue riêng, CDN, tách worker, search engine chuyên dụng — kèm ngưỡng số liệu cụ thể).
- **P10-T8** Báo cáo tổng kết cuối (`REPORT.md`): phiên bản, giả định, số liệu Lighthouse, hạn chế đã biết, đề xuất bước tiếp.

## Gate

```
pnpm verify && pnpm test:e2e
docker compose -f docker-compose.prod.yml up -d --build   # từ máy sạch theo README
```

- [ ] CI xanh toàn bộ (lint, typecheck, test, build, e2e).
- [ ] Lighthouse mobile trang video: Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95.
- [ ] Test IDOR tự động pass cho mọi endpoint ghi.
- [ ] Hệ thống dựng được từ máy sạch chỉ bằng README + `.env`.
