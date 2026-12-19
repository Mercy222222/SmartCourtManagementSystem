# BÁO CÁO TUẦN 7 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 7 (Thanh toán Sandbox & Hủy/Đổi giờ/Hoàn tiền)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 7
- [x] Thêm hàm `cancelBooking` trong [`useBookingStore.ts`](../../SmartCourtManagementSystem/stores/useBookingStore.ts) tính mức hoàn tiền tự động theo mốc thời gian: `>6h` (100%), `2–6h` (50%), `<2h` (0%).
- [x] Thêm nút **Hủy Sân** trên màn hình vé [`history.tsx`](../../SmartCourtManagementSystem/app/(tabs)/history.tsx), tự động hoàn tiền vào ví (`updateWallet`), ghi thông báo và gọi `apiService.cancelBooking(...)`.
- [x] Hiển thị trạng thái `ĐÃ HỦY & HOÀN TIỀN` / `ĐÃ HỦY` trên danh sách vé.
- [ ] Tích hợp VNPay Sandbox / MoMo Test / VietQR (webhook/IPN) ở môi trường staging có Internet công khai.

---

## 2. Kết quả thực tế & Bằng chứng đính kèm
- *(Điền kết quả sau khi hoàn thành code & chạy test)*
- [ ] Ảnh giao dịch Sandbox + lịch sử biến động ví
- [ ] Unit test hàm tính mức hoàn tiền theo mốc thời gian

---

## 3. Khó khăn & Kế hoạch Tuần 8
- **Khó khăn phát sinh:** *(SV tự ghi nhận)*
- **Kế hoạch Tuần 8:** Hoàn thiện ghép trận cộng đồng nối API thật & xây màn hình dành cho Chủ sân/Nhân viên (quét QR check-in, đặt hộ khách vãng lai).

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
