# KẾ HOẠCH & MẪU BÁO CÁO TUẦN 2 → TUẦN 10 (HUTECH CMP436 — `TNQ0210975`)

> **Cách dùng:** Mỗi tuần nộp 1 báo cáo riêng trên LMS. Trước khi nộp, cập nhật mục **Kết quả thực hiện** bằng commit Git/PR thật, **ảnh chụp màn hình thật** và **khó khăn phát sinh thực tế** — không giữ lại placeholder.

---

## Tuần 2 — Sửa lỗi cốt lõi Mobile App & Khảo sát yêu cầu
- **Mục tiêu:** Sửa dứt điểm các bug logic phía client và hoàn thiện tài liệu yêu cầu chức năng (SRS) cho 2 vai trò chính (**Người chơi** và **Chủ sân/Nhân viên**).
- **Danh sách công việc kỹ thuật (đối chiếu từ audit repo):**
  - [ ] `QRCodeModal.tsx`: thay icon tĩnh `<QrCode />` bằng `<QRCode value={booking.qrCodeToken} />` từ `react-native-qrcode-svg`.
  - [ ] `PaymentGatewayModal.tsx`: cố định `transactionCode` bằng `useMemo`/`useState` (không đổi mỗi giây khi countdown tick) và khóa nút xác nhận khi `secondsLeft === 0`.
  - [ ] `CourtSlotGrid.tsx`: khóa chọn (`disabled`) với slot `hold` của người khác và `maintenance`; thêm bộ đếm ngược 05:00 cho slot đang giữ.
  - [ ] `booking.tsx` & `useBookingStore.ts`: tạo dải 14 ngày động từ ngày hiện tại thay cho `2026-10-18`.
  - [ ] `CreateMatchModal.tsx` & `matches.tsx`: đưa danh sách trận vào `useMatchStore` để tạo trận hiện ngay, chặn join trùng và chặn trận đã đủ 4 người.
  - [ ] `index.tsx`: sửa `onPressDetails` trên `MaintenanceBanner` mở chi tiết thông báo bảo trì.
  - [ ] Đồng bộ chuỗi tiếng Việt/Anh qua `useLanguageStore`.
- **Bằng chứng cần nộp:** Commit Git + ảnh chụp trước/sau sửa + bảng đặc tả yêu cầu (Functional / Non-Functional Requirements).
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 2)*

---

## Tuần 3 — Thiết kế hệ thống & CSDL đặt sân riêng
- **Mục tiêu:** Tách hoàn toàn thiết kế đặt sân khỏi schema e-commerce (`my_store`) hiện có.
- **Danh sách công việc:**
  - [ ] Vẽ sơ đồ Use Case (Player, Staff/Owner, Admin).
  - [ ] Vẽ Sequence Diagram cho luồng: **Giữ slot 5 phút (Redis Lock) → Thanh toán → Webhook xác nhận → Cấp vé QR**.
  - [ ] Thiết kế ERD + script SQL tạo bảng riêng cho Smart Court: `users`, `clubs`, `courts`, `time_slots`, `slot_holds`, `bookings`, `matches`, `match_players`, `coaches`, `coaching_bookings`, `wallet_transactions`, `notifications`, `reviews`, `coupons`.
  - [ ] Thiết kế ràng buộc unique chống trùng lịch cấp DB: `UNIQUE(court_id, booking_date, start_time)` cho các đơn còn hiệu lực.
  - [ ] Chốt hợp đồng OpenAPI / Postman Collection.
- **Bằng chứng cần nộp:** File ảnh ERD, Use Case, Sequence Diagram + `database/smartcourt_schema.sql` + Postman collection.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 3)*

---

## Tuần 4 — Xây dựng Backend RESTful API & Bảo mật JWT
- **Mục tiêu:** Triển khai các API thật thay thế dữ liệu giả, đồng thời vá lỗi bảo mật đã phát hiện trong audit.
- **Danh sách công việc:**
  - [ ] Đưa `DB_*` và `JWT_SECRET` ra biến môi trường (`.env`), bỏ secret cứng trong `app/middleware/Jwt.php`.
  - [ ] Bắt buộc kiểm tra `exp` tồn tại và còn hạn trong `Jwt::decode()`.
  - [ ] Bỏ `CREATE TABLE`/`ALTER TABLE` khỏi `app/config/database.php` (chuyển sang script migration riêng); ẩn chi tiết `PDOException` khỏi response production.
  - [ ] Cấu hình CORS theo allowlist thay cho `*`.
  - [ ] Xây API cho: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /clubs`, `GET /clubs/:id/courts`, `GET /courts/:id/slots?date=`, `GET/POST /coaches`, `GET /bookings/me`.
- **Bằng chứng cần nộp:** Bộ test Postman pass toàn bộ các endpoint + ảnh log response.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 4)*

---

## Tuần 5 — Khóa slot chống trùng lịch (Redis) & Realtime
- **Mục tiêu:** Hiện thực hóa cam kết kỹ thuật cốt lõi trong `README.md` (**Redis Locking**).
- **Danh sách công việc:**
  - [ ] Xây API `POST /slots/:id/hold` dùng Redis `SET slot_hold:{slotId} {userId} NX EX 300` (atomic lock, trả `409 Conflict` nếu đã có người giữ).
  - [ ] Xây API `DELETE /slots/:id/hold` kiểm tra đúng chủ sở hữu lock (Lua script so sánh token trước khi xóa).
  - [ ] Job/TTL tự động giải phóng khi quá 5 phút chưa thanh toán.
  - [ ] Đồng bộ trạng thái slot realtime (Socket.IO / SSE) giữa nhiều thiết bị.
  - [ ] Test thủ công bằng 2 request gọi song song vào cùng 1 slot — đảm bảo chỉ 1 request thành công.
- **Bằng chứng cần nộp:** Log/video 2 thiết bị bấm cùng 1 khung giờ (1 thành công, 1 báo `409 Đang được giữ`).
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 5)*

---

## Tuần 6 — Tích hợp Mobile App với API thật & Lưu trữ bền vững
- **Mục tiêu:** Loại bỏ phụ thuộc vào `MOCK_*` trong luồng chạy chính của app.
- **Danh sách công việc:**
  - [ ] Chuyển `BASE_URL` sang biến môi trường `EXPO_PUBLIC_API_URL` (không hardcode `localhost:8080`).
  - [ ] Lưu JWT access/refresh token bằng `expo-secure-store`, gắn interceptor tự động đính `Authorization: Bearer` và refresh khi gặp `401`.
  - [ ] Lưu cache cài đặt ngôn ngữ, trạng thái cần thiết bằng `AsyncStorage`.
  - [ ] Áp dụng `@tanstack/react-query` (`useQuery`, `useMutation`, loading skeleton, retry, invalidateQueries) cho Clubs, Courts, Slots, Bookings, Matches.
  - [ ] Đóng gói `mockData.ts` sau cờ `EXPO_PUBLIC_USE_MOCK=false`.
- **Bằng chứng cần nộp:** Video demo luồng đăng nhập thật → tải sân/slot từ DB → khởi động lại app vẫn giữ phiên.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 6)*

---

## Tuần 7 — Thanh toán Sandbox & Hủy/Đổi giờ/Hoàn tiền
- **Mục tiêu:** Đảm bảo tính đúng đắn của giao dịch tài chính và chính sách hoàn tiền ở `COURT_POLICIES`.
- **Danh sách công việc:**
  - [ ] Tích hợp VNPay Sandbox / MoMo Test / VietQR (webhook/IPN) — server tự sinh `transactionCode` và tự tính giá (không tin giá từ client).
  - [ ] Đảm bảo xử lý webhook **idempotent** (gọi lặp không cộng tiền/xác nhận 2 lần).
  - [ ] Cập nhật trạng thái đơn: `pending → paid / expired / cancelled / refunded`.
  - [ ] Thêm nút **Hủy sân / Đổi giờ** trên `history.tsx` theo đúng ngưỡng >6h (100%), 2–6h (50%), <2h (0%) và hoàn vào ví thật trong DB.
  - [ ] Ghi đầy đủ `wallet_transactions` và thông báo cho người dùng.
- **Bằng chứng cần nộp:** Ảnh giao dịch Sandbox + lịch sử biến động ví + unit test hàm tính hoàn tiền.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 7)*

---

## Tuần 8 — Ghép trận cộng đồng & Giao diện chủ sân/nhân viên
- **Mục tiêu:** Hoàn chỉnh trải nghiệm cho cả **người chơi** lẫn **chủ cụm sân** (đúng đối tượng đề bài).
- **Danh sách công việc:**
  - [ ] Nối `OpenMatch` với API thật: tạo trận, tham gia, rời trận, kiểm tra trùng giờ & khoảng VPR, chia bill 1/4 bằng deep link/mã mời.
  - [ ] Màn hình **Chủ sân / Nhân viên** (phân quyền `staff`/`owner`):
    - Quét QR check-in vé điện tử tại quầy (`expo-camera`, chống quét lặp vé đã dùng).
    - **Đặt hộ khách vãng lai/Zalo/điện thoại** trên cùng timeline online để chống trùng lịch giữa các kênh.
    - Khóa khung giờ bảo trì (`maintenance`) và xem báo cáo doanh thu / tỷ lệ lấp đầy sân.
  - [ ] Đánh giá sao & nhận xét sân/HLV sau khi hoàn tất lượt chơi.
- **Bằng chứng cần nộp:** Video demo đặt hộ tại quầy + quét QR check-in + tạo/ghép trận giữa 2 tài khoản.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 8)*

---

## Tuần 9 — Kiểm thử tải, Pilot thực tế & Đo chỉ số “Sau”
- **Mục tiêu:** Thu thập **bằng chứng định lượng thật** để điền vào cột **“Sau”** trong `README.md`.
- **Danh sách công việc:**
  - [ ] Chạy script `k6` mô phỏng 20–50 người dùng cùng gọi `POST /slots/:id/hold` vào 1 slot giờ cao điểm (kỳ vọng: đúng 1 thành công, 0 ca double-booking).
  - [ ] Tổ chức chạy thử nghiệm (Pilot) với người chơi/chủ sân thật (tối thiểu 15 lượt đặt sân bấm giờ).
  - [ ] Đo và cập nhật bảng **Trước – Sau** vào `README.md`:
    - Thời gian chốt 1 lịch đặt sân (phút/lượt) — mục tiêu `< 2 phút`.
    - Số ca trùng lịch (ca/tuần) — mục tiêu `0 ca/tuần`.
  - [ ] Tổng hợp lỗi phát sinh trong Pilot và khắc phục.
- **Bằng chứng cần nộp:** Báo cáo kết quả `k6`, bảng đo thời gian Pilot, ảnh chụp/feedback người dùng thử.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 9)*

---

## Tuần 10 — Hoàn thiện báo cáo tổng kết, đóng gói & bảo vệ
- **Mục tiêu:** Đóng gói sản phẩm sạch, tái lập được và sẵn sàng bảo vệ trước hội đồng.
- **Danh sách công việc:**
  - [ ] Dọn repo (tách các dự án không liên quan khỏi nhánh đồ án, đưa `bin/pnpm.exe`, `LangXiMi/bin/`, `LangXiMi/obj/`, APK lớn hoặc Git LFS/Release vào quy chuẩn sạch).
  - [ ] Cập nhật `package`/`bundleIdentifier` trong `app.json` đúng định danh sản phẩm; build APK Release bản cuối qua EAS Build.
  - [ ] Kiểm tra quyển báo cáo Word/PDF theo quy định Khoa CNTT HUTECH (đầy đủ sơ đồ, bảng Trước–Sau có bằng chứng, tài liệu tham khảo).
  - [ ] Chuẩn bị Slide thuyết trình + Video demo kịch bản chuẩn (Online + Offline tại quầy + Concurrency test).
- **Bằng chứng cần nộp:** Link repo sạch, link tải APK cuối, slide thuyết trình, video demo, báo cáo tổng kết.
- **Kết quả thực tế / Nhận xét GVHD:** *(Điền khi hoàn thành Tuần 10)*
