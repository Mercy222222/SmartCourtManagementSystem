# PHIẾU ĐĂNG KÝ ĐỀ TÀI ĐỒ ÁN CHUYÊN NGÀNH CNTT (CMP436)

> **Lưu ý:** Bản nháp nội dung để nộp tại mục **“Nộp phiếu đăng ký đề tài”** trên LMS HUTECH (`seq_dk` / `v_dk`). Nếu khoa có biểu mẫu `.docx`/`.pdf` riêng, sao chép nguyên nội dung dưới đây vào đúng ô của biểu mẫu.

---

## 1. Thông tin chung
- **Học phần:** CMP436 — Đồ án chuyên ngành Công nghệ thông tin
- **Mã lớp học phần:** `TNQ0210975` (HK1 2026–2027)
- **Sinh viên thực hiện:** Võ Hữu Trí
- **MSSV:** `2380602326`
- **Lớp:** `23DTHC7`
- **Số điện thoại / Email:** *(SV tự điền)*
- **Giảng viên hướng dẫn (GVHD):** *(SV tự điền)*
- **Ngày đăng ký:** *(SV tự điền)*

---

## 2. Tên đề tài
- **Tiếng Việt:** Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng (**Smart Court Management System**)
- **Tiếng Anh:** Smart Court Management System — Cross-Platform Sports Court Booking & Management Application

---

## 3. Lý do chọn đề tài & Câu định vị
> “Đồ án giải quyết tình trạng mất nhiều thời gian kiểm tra lịch trống thủ công qua Zalo/sổ tay và sai sót xếp trùng lịch đặt sân vào giờ cao điểm cho các chủ cụm sân thể thao tư nhân (Padel, Pickleball, bóng đá mini) và người chơi, đo bằng thời gian thao tác chốt một lịch đặt sân (phút/lượt) và số ca trùng lịch phát sinh mỗi tuần (ca/tuần).”

---

## 4. Mục tiêu đề tài & Chỉ số đo lường (KPI Trước – Sau)
1. **Giảm thời gian chốt một lịch đặt sân:** Từ ước tính hiện trạng **15–30 phút/lượt** (hỏi qua Zalo, dò sổ tay/Excel, chờ xác nhận chuyển khoản) xuống **dưới 2 phút/lượt** trên ứng dụng.
2. **Triệt tiêu sai sót xếp trùng lịch giờ cao điểm (17:00–21:00):** Từ ước tính hiện trạng **2–4 ca/tuần** xuống **0 ca/tuần** nhờ đồng bộ trạng thái sân thời gian thực và cơ chế khóa phiên đặt sân (**Redis Locking** / unique constraint CSDL).
3. **Số hóa quy trình check-in & quản lý lịch:** Cấp vé QR điện tử sau thanh toán, quản lý ví/lịch sử giao dịch, ghép trận cộng đồng theo trình độ (VPR), và công cụ đặt hộ khách vãng lai/check-in cho chủ sân.

---

## 5. Phạm vi đề tài

### Trong phạm vi (In-scope)
- **Ứng dụng di động đa nền tảng (Android/iOS)** bằng React Native (Expo SDK 52, TypeScript): Khám phá câu lạc bộ, đặt sân theo khung giờ thực tế, giữ chỗ 5 phút, thanh toán (Ví thành viên / MoMo / VNPay Sandbox / VietQR), vé QR check-in, hủy/đổi giờ theo chính sách, ghép trận mở (Open Match), đặt lịch HLV, thông báo, đa ngôn ngữ Việt/Anh.
- **Hệ thống Backend RESTful API & CSDL riêng cho đặt sân:** Quản lý người dùng (JWT), cụm sân, sân, khung giờ, khóa giữ chỗ tạm thời (Redis TTL 300s), đơn đặt sân, giao dịch ví, ghép trận, đánh giá, mã giảm giá.
- **Chức năng quản trị / chủ sân (Staff/Owner):** Quét QR check-in tại quầy, đặt hộ khách vãng lai/điện thoại/Zalo trên cùng timeline, khóa sân bảo trì, thống kê doanh thu và tỷ lệ lấp đầy.
- **Kiểm thử & Pilot:** Test đồng thời (concurrency/load test bằng `k6`) và thử nghiệm người dùng thực tế để đo chỉ số **“Sau”**.

### Ngoài phạm vi (Out-of-scope)
- Tích hợp phần cứng cổng xoay tự động/cảm biến đèn sân vật lý ngoài thực địa.
- Xử lý dòng tiền thật quy mô thương mại (sử dụng môi trường Sandbox/Test để chứng minh quy trình).

---

## 6. Công nghệ dự kiến sử dụng (đối chiếu với hiện trạng repo)
| Thành phần | Công nghệ hiện có trong repo | Điều chỉnh cần hoàn thiện cho đồ án |
| :--- | :--- | :--- |
| **Mobile App** | React Native `0.76.9`, Expo SDK `52`, Expo Router, TypeScript, Zustand, TanStack Query, Axios, `react-native-qrcode-svg`, `expo-secure-store`, `AsyncStorage` | Nối API thật, persist phiên/cache, sửa các bug P0, đổi `bundleIdentifier`/`package` khỏi `chervalier.marc.infinitypadel` nếu cần |
| **Backend API** | Hiện có mã PHP MVC e-commerce (`app/`, `index.php`) | Tách module/schema API đặt sân riêng, đưa cấu hình/JWT secret ra `.env`, bổ sung Redis Locking & webhook thanh toán |
| **CSDL & Cache** | MySQL (hiện mới có schema `my_store`) | Bổ sung schema Smart Court + Redis TTL lock chống double-booking |
| **Đóng gói & CI** | EAS Build (`eas.json`) — đã xuất APK mẫu `SmartCourtManagementSystem-Release.apk` | Build APK bản cuối kết nối API môi trường demo/VPS |
| **Kiểm thử** | `api-tests/` (Postman) | Bổ sung test concurrency/load test `k6` & biên bản kiểm thử chức năng |

---

## 7. Kế hoạch thực hiện (10 tuần theo sườn LMS HUTECH)
- **Tuần 1:** Chốt đề cương, câu định vị, khảo sát hiện trạng & đo chỉ số “Trước” (`/docs/w01/`).
- **Tuần 2:** Sửa lỗi cốt lõi mobile app (QR thật, khóa slot, ghép trận, ngày động) & đặc tả yêu cầu.
- **Tuần 3:** Thiết kế kiến trúc, Use Case, Sequence Diagram, ERD & SQL schema đặt sân.
- **Tuần 4:** Xây dựng Backend RESTful API cốt lõi + xác thực JWT an toàn.
- **Tuần 5:** Triển khai Redis Locking (TTL 5 phút) & đồng bộ slot thời gian thực.
- **Tuần 6:** Tích hợp Mobile App với API thật, TanStack Query & lưu trữ bền vững.
- **Tuần 7:** Thanh toán Sandbox/VietQR (webhook), hủy/đổi giờ & hoàn tiền tự động.
- **Tuần 8:** Hoàn thiện ghép trận cộng đồng, chia bill & giao diện chủ sân/nhân viên check-in.
- **Tuần 9:** Kiểm thử tải (`k6`), chạy Pilot thực tế & đo lường chỉ số “Sau”.
- **Tuần 10:** Dọn dẹp repo, đóng gói APK bản cuối, viết báo cáo tổng kết, slide & video demo bảo vệ.

---

## 8. Xác nhận
| Sinh viên thực hiện | Giảng viên hướng dẫn |
| :---: | :---: |
| *(Ký và ghi rõ họ tên)*<br><br>**Võ Hữu Trí** | *(Ký và ghi rõ họ tên)*<br><br>*(Điền tên GVHD)* |
