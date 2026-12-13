# PROGRESS

CURRENT_PHASE: P00

| Phase | Tên                                    | Trạng thái  |
| ----- | -------------------------------------- | ----------- |
| P00   | Nền tảng dự án                         | DONE        |
| P01   | Design system & App shell (mock)       | TODO        |
| P02   | Database & Xác thực                    | TODO        |
| P03   | Upload & pipeline video                | TODO        |
| P04   | Player & feed Dành cho bạn             | TODO        |
| P05   | Tương tác (like/lưu/bình luận/chia sẻ) | TODO        |
| P06   | Quan hệ xã hội & Hồ sơ                 | TODO        |
| P07   | Khám phá, tìm kiếm, hashtag            | TODO        |
| P08   | Thông báo & cài đặt                    | TODO        |
| P09   | Kiểm duyệt & admin                     | TODO        |
| P10   | Hoàn thiện, E2E, triển khai            | TODO        |

## Kế hoạch hiện tại

P00-T1–T10 hoàn tất. Gate đạt đầy đủ ngày 2026-12-13 (Asia/Saigon).

## Quyết định quan trọng

- Node.js 26.15.0 LTS, pnpm 12.29.0, Next.js 16.5.1 và React 19.3.1 đã ghim.
- MinIO và mc build từ mã nguồn upstream đã ghim. Máy kiểm chứng dùng cổng PostgreSQL 15432 trong `.env` local.
- API và worker dùng TypeScript watch và Node watch. Health kiểm tra PostgreSQL và bucket S3 thực tế.
- Vitest đạt 7/7. Chrome xác nhận vi/en, giao diện sáng/tối và Swagger UI. CI qua actionlint và các lệnh verify trong container Linux.

## Blockers

Gate P00 đã đạt và GitHub Actions xác nhận CI thành công trên nhánh `main` cho commit `b47cca4`. [Lượt chạy CI](https://github.com/NguyenTruongVietBao/clip-flow/actions/runs/49130169724).
