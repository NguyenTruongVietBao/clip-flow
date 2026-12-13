# KICKOFF — các prompt ngắn để giao việc cho agent

## 1. Prompt khởi động (dán một lần ở phiên đầu)

```
Bạn là Senior Fullstack Engineer. Dự án nằm trong thư mục hiện tại.
Đọc AGENTS.md (bắt buộc, tuân thủ tuyệt đối), sau đó PROGRESS.md.
Thực hiện giai đoạn P00 theo docs/phases/P00-foundation.md và chỉ các mục SPEC mà file đó tham chiếu.
Không hỏi lại. Hoàn thành tất cả task, chạy Gate, cập nhật PROGRESS.md, viết báo cáo theo mẫu rồi dừng.
```

## 2. Prompt cho các giai đoạn tiếp theo

```
Đọc AGENTS.md và PROGRESS.md. Giai đoạn trước đã DONE.
Thực hiện giai đoạn <PXX> theo docs/phases/<file>.md. Chạy Gate đầy đủ, cập nhật PROGRESS.md, báo cáo rồi dừng.
```

## 3. Prompt tiếp tục sau khi bị ngắt/hết context

```
Đọc AGENTS.md và PROGRESS.md. Chạy `git status` và `git log --oneline -15` để xác định công việc đã làm.
Tiếp tục giai đoạn CURRENT_PHASE từ task chưa hoàn thành đầu tiên; không làm lại phần đã commit và đã pass kiểm tra.
```

## 4. Prompt review độc lập (chạy ở phiên mới sau mỗi phase, để tránh agent tự chấm điểm cho mình)

```
Bạn là reviewer khó tính. Đọc AGENTS.md và docs/phases/<file>.md của giai đoạn vừa xong.
Không sửa code. Hãy: (1) tự chạy toàn bộ lệnh trong mục Gate, (2) đối chiếu từng tiêu chí nghiệm thu với code thật,
(3) rà soát lỗ hổng phân quyền, race condition, rò rỉ bộ nhớ, thiếu test, vi phạm quy tắc cứng trong AGENTS.md.
Trả về danh sách lỗi theo mức độ (Blocker/Major/Minor) kèm file:dòng và đề xuất sửa.
```

## 5. Prompt sửa lỗi sau review

```
Đọc AGENTS.md. Sửa lần lượt các lỗi Blocker rồi Major trong báo cáo review dưới đây, mỗi lỗi một commit kèm test tái hiện.
Chạy lại Gate của phase. Không mở rộng phạm vi.
<dán báo cáo review>
```
