# BÁO CÁO TUẦN 2 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 2 (Sửa lỗi cốt lõi Mobile App & Đặc tả yêu cầu hệ thống SRS)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 2

### 1.1. Khắc phục nhóm lỗi logic P0 trên Mobile App
1. **QR Code động ([`QRCodeModal.tsx`](../../SmartCourtManagementSystem/components/QRCodeModal.tsx)):** Thay thế icon tĩnh `<QrCode />` bằng `<QRCode value={booking.qrCodeToken || booking.id} />` từ thư viện `react-native-qrcode-svg` để sinh mã QR check-in thực tế theo từng vé đặt sân.
2. **Cố định mã giao dịch & khóa hết hạn ([`PaymentGatewayModal.tsx`](../../SmartCourtManagementSystem/components/PaymentGatewayModal.tsx)):** Dùng `useMemo` cố định `transactionCode` theo mỗi lần mở modal (không bị đổi mỗi giây khi bộ đếm ngược tick), đồng thời khóa nút xác nhận thanh toán khi `secondsLeft === 0` (`isExpired`).
3. **Khóa slot đang giữ / bảo trì & đếm ngược 05:00 ([`CourtSlotGrid.tsx`](../../SmartCourtManagementSystem/components/CourtSlotGrid.tsx)):** Chặn thao tác chọn (`disabled`) đối với khung giờ `booked`, `maintenance` và `hold` của người khác; hiển thị bộ đếm ngược thời gian giữ chỗ và nhãn `Bảo Trì`.
4. **Dải 14 ngày động ([`useBookingStore.ts`](../../SmartCourtManagementSystem/stores/useBookingStore.ts), [`booking.tsx`](../../SmartCourtManagementSystem/app/(tabs)/booking.tsx)):** Loại bỏ ngày hardcode `2026-10-18`, tự động sinh dải 14 ngày kể từ ngày hiện tại (`TODAY_DATE`).
5. **Quản lý trạng thái Ghép trận ([`useMatchStore.ts`](../../SmartCourtManagementSystem/stores/useMatchStore.ts), [`CreateMatchModal.tsx`](../../SmartCourtManagementSystem/components/CreateMatchModal.tsx), [`matches.tsx`](../../SmartCourtManagementSystem/app/(tabs)/matches.tsx)):** Tạo store `useMatchStore` giúp trận mới tạo hiển thị ngay trên danh sách, chặn tham gia trùng (`already_joined`) và chặn tham gia khi trận đã đủ 4/4 người (`full`).
6. **Chi tiết banner bảo trì ([`index.tsx`](../../SmartCourtManagementSystem/app/(tabs)/index.tsx)):** Cập nhật `onPressDetails` trên `MaintenanceBanner` để hiển thị thông báo chi tiết lịch bảo trì sân.

---

## 2. Đặc tả yêu cầu hệ thống (SRS tóm tắt)

### 2.1. Yêu cầu chức năng (Functional Requirements)
| Mã | Nhóm vai trò | Mô tả chức năng |
| :--- | :--- | :--- |
| **FR-01** | Người chơi | Đăng ký, đăng nhập (JWT), cập nhật hồ sơ cá nhân & chỉ số trình độ VPR. |
| **FR-02** | Người chơi | Tìm kiếm cụm sân, xem lịch trống 14 ngày theo sân/khung giờ thời gian thực. |
| **FR-03** | Người chơi | Giữ chỗ tạm thời 05 phút (Lock slot), thanh toán qua Ví / MoMo / VNPay / VietQR và nhận vé QR. |
| **FR-04** | Người chơi | Hủy sân / đổi giờ theo chính sách hoàn tiền (>6h: 100%, 2–6h: 50%, <2h: 0%). |
| **FR-05** | Người chơi | Tạo trận mở (Open Match), lọc theo VPR, tham gia trận & chia tiền 1/4 tự động. |
| **FR-06** | Chủ sân / NV | Quét QR check-in vé điện tử tại quầy (chống quét lặp), đặt hộ khách vãng lai/Zalo trên cùng timeline. |
| **FR-07** | Chủ sân / NV | Khóa khung giờ bảo trì, xem thống kê doanh thu & tỷ lệ lấp đầy sân. |

### 2.2. Yêu cầu phi chức năng (Non-Functional Requirements)
- **Chống trùng lịch tuyệt đối (Consistency):** Áp dụng khóa phân tán (TTL 300s) kết hợp ràng buộc `UNIQUE` tại CSDL để đạt **0 ca trùng lịch/tuần**.
- **Hiệu năng thao tác:** Thời gian từ lúc mở app chọn sân đến khi giữ chỗ/chốt đơn **< 2 phút/lượt**.
- **Bảo mật:** Mật khẩu băm `bcrypt`/`Argon2`, JWT có thời hạn (`exp`), biến môi trường tách riêng khỏi mã nguồn.

---

## 3. Bằng chứng đính kèm
- [x] Mã nguồn đã sửa lỗi P0 trong `SmartCourtManagementSystem/`
- [ ] Ảnh chụp màn hình trước/sau sửa lỗi QR Code & Slot Grid *(SV chụp từ Expo Go / Android Emulator)*
- [ ] Commit Git đẩy lên GitHub `Mercy222222/SmartCourtManagementSystem`

---

## 4. Khó khăn & Kế hoạch Tuần 3
- **Khó khăn:** Hệ thống hiện tại vẫn đang dùng dữ liệu giả lập `MOCK_*` và chưa có CSDL riêng cho nghiệp vụ đặt sân (thư mục `database/` hiện là schema mẫu e-commerce `my_store`).
- **Kế hoạch Tuần 3:** Thiết kế ERD, Use Case, Sequence Diagram và viết script SQL `database/smartcourt_schema.sql` tách biệt hoàn toàn cho Smart Court.

---

## 5. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
