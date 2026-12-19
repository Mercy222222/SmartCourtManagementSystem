# BÁO CÁO TUẦN 8 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 8 (Ghép trận cộng đồng & Giao diện Chủ sân/Nhân viên)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 8
- [x] Xây dựng cổng **Chủ sân / Nhân viên** ([`StaffPortalModal.tsx`](../../SmartCourtManagementSystem/components/StaffPortalModal.tsx), tích hợp trong [`profile.tsx`](../../SmartCourtManagementSystem/app/(tabs)/profile.tsx)):
  - **Check-in QR:** Xác thực mã vé `qrCodeToken` / `booking.id`, chống check-in lặp vé đã quét và chặn vé đã hủy.
  - **Đặt hộ khách vãng lai / Zalo:** Ghi đơn trực tiếp vào `useBookingStore.bookings` trên cùng timeline online để chống trùng lịch giữa các kênh.
  - **Thống kê nhanh:** Tổng hợp số đơn hợp lệ, doanh thu ghi nhận và số vé đã check-in tại quầy.
- [ ] Nối `OpenMatch` với API thật & tích hợp camera quét QR vật lý (`expo-camera`) khi test trên thiết bị thật.

---

## 2. Kết quả thực tế & Bằng chứng đính kèm
- *(Điền kết quả sau khi hoàn thành code & chạy test)*
- [ ] Video demo đặt hộ tại quầy + quét QR check-in + ghép trận giữa 2 tài khoản

---

## 3. Khó khăn & Kế hoạch Tuần 9
- **Khó khăn phát sinh:** *(SV tự ghi nhận)*
- **Kế hoạch Tuần 9:** Chạy kiểm thử tải `k6` (20–50 user cùng giữ 1 slot), tổ chức Pilot thực tế và điền số liệu cột **“Sau”**.

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
