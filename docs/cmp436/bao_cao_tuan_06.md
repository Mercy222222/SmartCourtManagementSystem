# BÁO CÁO TUẦN 6 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 6 (Tích hợp Mobile App với API thật & Lưu trữ bền vững)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 6
1. **Cấu hình biến môi trường Mobile App ([`.env.example`](../../SmartCourtManagementSystem/.env.example)):**
   - Tách `EXPO_PUBLIC_API_URL` (`http://localhost:8080/index.php?url=smartcourt`) và cờ `EXPO_PUBLIC_USE_MOCK=false` khỏi mã nguồn.
2. **Nâng cấp tầng giao tiếp API ([`services/api.ts`](../../SmartCourtManagementSystem/services/api.ts)):**
   - Kết nối trực tiếp các endpoint của `SmartCourtApiController`: `/clubs`, `/courts/{clubId}`, `/slots`, `/hold` (`POST`/`DELETE`), `/bookings` (`GET`/`POST`), `/cancel` (`POST`).
   - Tích hợp `expo-secure-store` (`tokenStorage`) để lưu JWT token an toàn; gắn Axios request interceptor tự động đính `Authorization: Bearer <token>` và xóa token khi gặp `401 Unauthorized`.
   - Bổ sung cơ chế fallback về dữ liệu mẫu khi chưa bật backend local để thuận tiện demo offline.

---

## 2. Bằng chứng đính kèm
- [x] Mã nguồn [`services/api.ts`](../../SmartCourtManagementSystem/services/api.ts) và [`.env.example`](../../SmartCourtManagementSystem/.env.example)
- [ ] Video demo luồng kết nối API thật từ Mobile App (tải CLB/sân/slot từ MySQL) *(SV quay khi chạy cùng PHP + MySQL)*

---

## 3. Khó khăn & Kế hoạch Tuần 7
- **Khó khăn:** Cần bổ sung luồng thanh toán Sandbox (VNPay/MoMo/VietQR) có webhook/IPN và chức năng hủy/đổi giờ hoàn tiền theo chính sách trên màn hình lịch sử.
- **Kế hoạch Tuần 7:** Hoàn thiện webhook thanh toán idempotent và tích hợp nút Hủy sân / Hoàn tiền trên `history.tsx`.

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
