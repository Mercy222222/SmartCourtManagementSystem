# BÁO CÁO TUẦN 3 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 3 (Thiết kế hệ thống & CSDL đặt sân riêng)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 3
1. **Thiết kế sơ đồ kiến trúc & nghiệp vụ ([`architecture_diagrams.md`](architecture_diagrams.md)):**
   - **Use Case Diagram:** Phân tách rõ 3 nhóm tác nhân `Player`, `Staff/Owner` và `Admin` với 12 ca sử dụng cốt lõi.
   - **Sequence Diagram:** Mô tả chi tiết luồng chống trùng lịch: `POST /smartcourt/slots/hold` → Redis `SET NX EX 300` → trả `409 Conflict` cho người đến sau → thanh toán Webhook IPN → xác nhận đơn & giải phóng lock bằng Lua.
   - **ERD:** Chuẩn hóa các thực thể `users`, `clubs`, `courts`, `slot_holds`, `bookings`, `matches`, `match_players`, `coaches`, `wallet_transactions`, `reviews`, `coupons`.
2. **Xây dựng Script SQL tách biệt hoàn toàn khỏi schema `my_store` ([`database/smartcourt_schema.sql`](../../database/smartcourt_schema.sql)):**
   - Khởi tạo database `smart_court` (`utf8mb4_unicode_ci`).
   - Áp dụng ràng buộc toàn vẹn `CHECK (wallet_balance >= 0)`, `CHECK (vpr_rating BETWEEN 1.00 AND 7.00)`.
   - Thiết lập chỉ mục chống double-booking cấp CSDL cho các đơn đặt sân còn hiệu lực.
3. **Chuẩn hóa hợp đồng API Postman ([`api-tests/SmartCourt_API.postman_collection.json`](../../api-tests/SmartCourt_API.postman_collection.json)):**
   - Đóng gói 10 request chuẩn cho các luồng Health, Auth, Clubs, Courts, Slots, Hold, Release, Bookings và Cancel/Refund.

---

## 2. Bằng chứng đính kèm
- [x] Sơ đồ Use Case, Sequence Diagram & ERD (Mermaid) tại [`docs/cmp436/architecture_diagrams.md`](architecture_diagrams.md)
- [x] Script SQL [`database/smartcourt_schema.sql`](../../database/smartcourt_schema.sql)
- [x] Postman Collection [`api-tests/SmartCourt_API.postman_collection.json`](../../api-tests/SmartCourt_API.postman_collection.json)

---

## 3. Khó khăn & Kế hoạch Tuần 4
- **Khó khăn:** Các controller PHP cũ đang phục vụ luồng e-commerce (`ProductApiController`, `CategoryApiController`) và chưa tách biến môi trường bảo mật.
- **Kế hoạch Tuần 4:** Xây dựng `SmartCourtApiController.php` kết nối schema `smart_court`, đưa cấu hình DB/JWT ra biến môi trường `.env` và kiểm tra chặt `exp` trong `Jwt.php`.

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
