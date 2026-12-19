# BÁO CÁO TUẦN 4 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 4 (Xây dựng Backend RESTful API & Bảo mật JWT)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 4
1. **Khắc phục lỗ hổng bảo mật cấu hình & JWT:**
   - **[`app/config/database.php`](../../app/config/database.php):** Đưa `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` sang biến môi trường (`getenv`), loại bỏ hoàn toàn câu lệnh `CREATE TABLE`/`ALTER TABLE` khỏi luồng kết nối mỗi request, ẩn chi tiết `PDOException` qua `error_log`.
   - **[`app/middleware/Jwt.php`](../../app/middleware/Jwt.php):** Đọc `JWT_SECRET` từ biến môi trường, kiểm tra thuật toán `HS256`, dùng `hash_equals` chống timing attack, và bắt buộc kiểm tra claim `exp` tồn tại & chưa hết hạn trong `Jwt::decode()`.
2. **Xây dựng bộ API chuyên biệt cho Smart Court ([`app/controllers/SmartCourtApiController.php`](../../app/controllers/SmartCourtApiController.php) & [`index.php`](../../index.php)):**
   - Định tuyến riêng qua `index.php?url=smartcourt/{action}` kết nối trực tiếp schema `smart_court`.
   - Cấu hình CORS theo allowlist `CORS_ALLOWED_ORIGIN` thay cho `*`.
   - Triển khai các endpoint cốt lõi: `GET smartcourt/health`, `GET smartcourt/clubs`, `GET smartcourt/courts/{clubId}`, `GET smartcourt/slots?court_id=&date=`, `GET/POST smartcourt/bookings`, `POST smartcourt/cancel`.

---

## 2. Bằng chứng đính kèm
- [x] Mã nguồn Backend API: [`SmartCourtApiController.php`](../../app/controllers/SmartCourtApiController.php), [`Jwt.php`](../../app/middleware/Jwt.php), [`database.php`](../../app/config/database.php)
- [ ] Ảnh chụp kết quả chạy Postman Collection (`SmartCourt_API.postman_collection.json`) pass các endpoint *(SV chụp khi chạy local PHP + MySQL)*

---

## 3. Khó khăn & Kế hoạch Tuần 5
- **Khó khăn:** Cần đảm bảo khi nhiều người chơi bấm chọn cùng 1 khung giờ cao điểm (17:00–21:00) thì chỉ có 1 người giữ được chỗ, tránh race condition.
- **Kế hoạch Tuần 5:** Triển khai `SlotLockService` với Redis `SET NX EX 300` + Lua script kiểm tra chủ sở hữu khi hủy giữ chỗ, kèm fallback bảng `slot_holds` trong MySQL.

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
