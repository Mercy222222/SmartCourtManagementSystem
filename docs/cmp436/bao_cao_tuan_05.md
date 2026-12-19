# BÁO CÁO TUẦN 5 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 5 (Khóa slot chống trùng lịch bằng Redis & Realtime)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 5
1. **Triển khai dịch vụ khóa slot nguyên tử ([`app/services/SlotLockService.php`](../../app/services/SlotLockService.php)):**
   - **Khóa giữ chỗ 5 phút (TTL 300s):** Dùng lệnh nguyên tử Redis `SET slot_hold:{slotKey} {user_id, token} NX EX 300`. Nếu slot đã bị giữ bởi người khác, trả ngay `409 Conflict`; nếu cùng `user_id` gia hạn, cập nhật TTL thêm 300s.
   - **Giải phóng lock an toàn:** Khi hủy giữ chỗ (`releaseHold`), sử dụng **Lua script** so sánh đúng `lockToken` của chủ sở hữu trước khi xóa key để tránh xóa nhầm lock của người khác.
   - **Cơ chế Fallback MySQL (`slot_holds`):** Tự động chuyển sang bảng `slot_holds` (với `PRIMARY KEY` trên `slot_key` và kiểm tra `expires_at`) khi môi trường dev chưa bật Redis Server.
2. **Tích hợp vào luồng API đặt sân ([`SmartCourtApiController.php`](../../app/controllers/SmartCourtApiController.php)):**
   - Kiểm tra slot đã được đặt (`booked`) trong MySQL trước khi cấp lock.
   - Gắn `hold_expires_at` vào phản hồi của API `smartcourt/slots` để Mobile App hiển thị đếm ngược chính xác.

---

## 2. Bằng chứng đính kèm
- [x] Mã nguồn `SlotLockService.php` hỗ trợ Redis `SET NX EX 300` + Lua script & MySQL fallback
- [ ] Log/video 2 thiết bị (hoặc 2 tab Postman) gọi song song `POST smartcourt/hold` cùng 1 khung giờ (1 trả `200 OK`, 1 trả `409 Conflict`) *(SV quay/chụp khi chạy thử)*

---

## 3. Khó khăn & Kế hoạch Tuần 6
- **Khó khăn:** Ứng dụng di động (`services/api.ts`) hiện vẫn đang gọi endpoint e-commerce cũ và bỏ qua dữ liệu trả về từ server.
- **Kế hoạch Tuần 6:** Tích hợp Mobile App với `SmartCourtApiController` qua biến môi trường `EXPO_PUBLIC_API_URL`, lưu JWT bằng `expo-secure-store` và cache bằng `AsyncStorage`.

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
