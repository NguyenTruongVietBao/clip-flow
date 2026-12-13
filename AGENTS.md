# AGENTS.md — ClipFlow (web clone kiểu TikTok, UI bằng React)

File này là **hiến pháp** của dự án. Đọc đầu tiên, tuân thủ tuyệt đối. Chi tiết sản phẩm nằm ở `docs/SPEC.md`, kế hoạch nằm ở `docs/phases/`.

## 1. Vòng lặp làm việc (lặp lại cho mỗi giai đoạn)

1. Mở `PROGRESS.md` → xác định giai đoạn hiện tại (`CURRENT_PHASE`).
2. Đọc `docs/phases/PXX-*.md` của giai đoạn đó và **chỉ** các mục `docs/SPEC.md` mà file phase tham chiếu (không đọc cả SPEC nếu không cần).
3. Ghi kế hoạch ≤ 10 dòng vào `PROGRESS.md` (mục "Kế hoạch hiện tại").
4. Thực hiện các task theo thứ tự ID. **Sau mỗi task**: chạy lệnh kiểm tra nhỏ nhất có ý nghĩa, rồi commit (Conventional Commits).
5. Cuối phase: chạy toàn bộ mục **Gate** của file phase. Chỉ khi **mọi lệnh pass** mới đánh dấu `DONE` trong `PROGRESS.md`.
6. Viết báo cáo theo mẫu ở mục 7 rồi **dừng**. Không tự sang phase kế tiếp trừ khi được yêu cầu.

## 2. Quy tắc cứng (vi phạm = làm lại)

- **Không hỏi lại người dùng.** Thiếu thông tin → chọn phương án đơn giản, phổ biến nhất, ghi 1–2 dòng vào `DECISIONS.md` (mục "Giả định").
- **Không làm trước** việc của phase sau, **không bỏ sót** task của phase hiện tại.
- Không để `TODO`, `FIXME`, dữ liệu mock hay hàm rỗng trong code thuộc phạm vi phase. Ngoại lệ duy nhất: dữ liệu giả của P01 trong `apps/web/src/mocks/`, phải xóa sạch ở P04.
- Không thêm dependency ngoài `docs/SPEC.md` mục 2. Nếu bắt buộc, ghi lý do vào `DECISIONS.md`.
- **Cấm**: Redux, GraphQL, CQRS, Event Sourcing, Redis/Kafka/RabbitMQ/BullMQ, CSS-in-JS runtime, `any` không có chú thích lý do, `// @ts-ignore`.
- Không dùng logo, icon, âm thanh, văn bản thương hiệu của TikTok. Dùng tên ClipFlow, logo SVG tự vẽ, `lucide-react`.
- Mọi kiểm tra quyền phải ở **backend**; không tin UI.
- Không in secret, token, mật khẩu ra log hay commit.

## 3. Phiên bản & tài liệu

- Framework mới thay đổi nhanh. **Không dựa vào trí nhớ** cho API của Next.js 16, React 19.3, Tailwind v4, Prisma, Zod 4, TanStack Query v5, NestJS. Khi cần chắc chắn: đọc tài liệu chính thức đúng phiên bản đã cài (docs của package trong `node_modules`, nextjs.org/docs có `llms.txt`, react.dev, tailwindcss.com, prisma.io/docs...).
- Ở P00: tra bản stable mới nhất bằng `pnpm view <pkg> version`, **ghim phiên bản chính xác**, ghi bảng phiên bản vào `DECISIONS.md`. Dùng bản đã vá bảo mật mới nhất của Next.js/React.

## 4. Lệnh chuẩn (tạo ở P00, dùng xuyên suốt)

```
pnpm dev            # web + api + worker
pnpm build
pnpm lint           # biome
pnpm typecheck
pnpm test           # vitest (unit + integration)
pnpm test:e2e       # playwright
pnpm db:migrate     # prisma migrate dev
pnpm db:seed
pnpm verify         # lint + typecheck + test + build  (BẮT BUỘC xanh trước mỗi commit cuối phase)
```

## 5. Quy ước code

- TypeScript strict; Zod là nguồn sự thật cho validation, schema dùng chung ở `packages/shared`.
- Backend: `controller → service → repository(Prisma)`. Nghiệp vụ ở service. Lỗi trả `{ "error": { "code", "message", "details"? } }`.
- Frontend: cấu trúc theo feature (`features/<tên>/{components,hooks,api,types}`); Server Component cho trang SEO, Client Component cho player/tương tác. React Compiler bật, không `useMemo/useCallback` thủ công trừ khi đo được lý do.
- Chuỗi hiển thị nằm trong `messages/{vi,en}.json`, không hard-code.
- Tên file kebab-case, component PascalCase, một component chính mỗi file.
- Mọi thao tác ghi số đếm phải trong **cùng transaction** với thao tác gốc; like/save/follow phải idempotent.
- Test đặt cạnh code (`*.test.ts(x)`), E2E ở `apps/web/e2e/`.

## 6. Khi bị kẹt

- Một lệnh lỗi: đọc lỗi kỹ, sửa nguyên nhân gốc. **Không chạy lại cùng lệnh lỗi quá 3 lần** mà không thay đổi gì.
- Thử tối đa 2 hướng khác nhau. Vẫn kẹt → chọn phương án đơn giản hơn đáp ứng tiêu chí nghiệm thu, ghi vào `PROGRESS.md` mục "Blockers" kèm nguyên nhân và hướng đã thử, rồi tiếp tục task khác không phụ thuộc.
- Không xóa/skip test để cho qua gate. Không hạ tiêu chí nghiệm thu.

## 7. Mẫu báo cáo cuối phase

```
## Báo cáo PXX
Đã làm: <file/module chính>
Lệnh kiểm chứng đã chạy: <lệnh> → <kết quả>
Gate: [✅/❌] từng dòng
Giả định mới (đã ghi DECISIONS.md): ...
Tồn đọng/Blockers: ...
```

## 8. Quản lý ngữ cảnh

- Dùng `grep`/`rg` để tìm, không đọc cả repo. Không dán log dài; tóm tắt lỗi và đường dẫn file.
- Sau khi xong phase, cập nhật `PROGRESS.md` thật ngắn gọn (trạng thái + quyết định quan trọng) để phiên làm việc sau tiếp tục được mà không cần lịch sử hội thoại.
