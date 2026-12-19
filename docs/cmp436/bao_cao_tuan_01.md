# BÁO CÁO TUẦN 1 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 1 (Khởi động đề tài, đo hiện trạng “Trước” & xác lập MVP)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Công việc đã hoàn thành trong Tuần 1
- Chốt **câu định vị đề tài** giải quyết bài toán đặt sân thủ công qua Zalo/sổ tay và trùng lịch giờ cao điểm (17:00–21:00).
- Thiết lập bảng đo lường chỉ số **Trước – Sau** (để trống cột “Sau” chờ giai đoạn Pilot).
- Khởi tạo kho mã nguồn GitHub `Mercy222222/SmartCourtManagementSystem` và dựng nguyên mẫu giao diện di động bằng **React Native (Expo SDK 52, TypeScript)**:
  - 5 màn hình tab chính (`Khám phá`, `Đặt sân / HLV`, `Ghép trận`, `Vé của tôi`, `Cá nhân`).
  - Màn hình thanh toán (`checkout.tsx`) và các modal nghiệp vụ (lịch giải đấu, bảng xếp hạng VPR, nạp ví, HLV, đăng nhập, điều khoản).
  - Đã xuất bản cài đặt APK thử nghiệm qua Expo Cloud (`SmartCourtManagementSystem-Release.apk`).

---

## 2. Bảng đo lường chỉ số Trước – Sau (W01)

| Chỉ số | Cách đo | Trước (Hiện trạng & Kế hoạch đo) | Sau | Ngày đo “Trước” | Bằng chứng |
| :--- | :--- | :--- | :-: | :---: | :--- |
| **1. Thời gian chốt 1 lịch đặt sân** *(phút/lượt)* | Timestamp tin nhắn chốt cuối cùng trừ timestamp tin nhắn hỏi đầu tiên trên Zalo (15 mẫu, khung giờ 17h–21h). | **Ước tính:** 15–30 phút/lượt.<br>**Giá trị đo thật (TB):** *(Điền sau khi lấy mẫu 15 chat)* | *(Trống — chờ Pilot Tuần 9)* | 16/10 – 20/10/2026 | `docs/w01/zalo_timestamps/` & `docs/w01/bang_do_truoc.csv` |
| **2. Số ca trùng lịch đặt sân** *(ca/tuần)* | Đếm vị trí gạch xóa đổi giờ trên sổ lịch sân + tin nhắn xin lỗi/hoàn cọc trong 2 tuần liên tiếp. | **Ước tính:** 2–4 ca/tuần.<br>**Giá trị đo thật (TB):** *(Điền sau khi rà soát sổ)* | *(Trống — chờ Pilot Tuần 9)* | 16/10 – 20/10/2026 | `docs/w01/so_lich_san/` |

---

## 3. Bằng chứng đính kèm (Checklist `docs/w01/`)
- [ ] Ảnh chụp màn hình 15 đoạn chat Zalo khung giờ 17h–21h (đã che thông tin cá nhân nhạy cảm) → lưu tại `docs/w01/zalo_timestamps/`
- [ ] Ảnh chụp sổ lịch sân/Excel có vết gạch sửa hoặc tin nhắn đổi giờ/xin lỗi khách → lưu tại `docs/w01/so_lich_san/`
- [ ] Bảng tính ghi chép trung bình thời gian chốt lịch & số ca trùng lịch → `docs/w01/bang_do_truoc.csv`
- [x] Ảnh chụp màn hình ứng dụng mobile nguyên mẫu → [`docs/screenshots/app_home_screen.png`](../screenshots/app_home_screen.png)

---

## 4. Khó khăn / Rủi ro & Kế hoạch Tuần 2
- **Khó khăn / Gap phát hiện qua rà soát mã nguồn:**
  - App mobile đang chạy bằng dữ liệu mẫu (`MOCK_*`); [api.ts](../../SmartCourtManagementSystem/services/api.ts) đang gọi endpoint e-commerce PHP và bỏ qua dữ liệu trả về.
  - Phát hiện một số lỗi logic client (`QRCodeModal` hiển thị icon tĩnh thay vì QR động, `PaymentGatewayModal` tạo mã giao dịch mới mỗi giây, `CourtSlotGrid` chưa khóa click slot `hold`, `CreateMatchModal`/`matches.tsx` chưa cập nhật danh sách trận, ngày đặt sân hardcode `2026-10-18`).
- **Kế hoạch Tuần 2:**
  - Hoàn tất thu thập bằng chứng thật cho `docs/w01/`.
  - Sửa toàn bộ nhóm lỗi P0 trên giao diện mobile và chốt đặc tả yêu cầu (SRS) cho các vai trò: Người chơi, Nhân viên/Chủ sân, Admin.

---

## 5. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống — ghi nhận sau buổi họp tuần 1)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
