# Hồ sơ Đồ án Chuyên ngành CNTT — HUTECH CMP436 (`TNQ0210975`)

- **Học phần:** `CMP436` — Đồ án chuyên ngành Công nghệ thông tin
- **Mã lớp LMS:** `course-v1:TH+CMP436_TNQ0210975+HK1-2026-2027`
- **Học kỳ:** HK1 2026–2027
- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Tên đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giảng viên hướng dẫn (GVHD):** *(Chưa có trong repo — điền theo thông tin trên LMS)*

> **Ghi chú:** Bộ tài liệu này bám sát danh sách **11 mục nộp bài** hiển thị trên thanh điều hướng khóa học LMS HUTECH (1 phiếu đăng ký đề tài + 10 báo cáo tuần). Các trường liên quan đến deadline (tab *Ngày quan trọng*), biểu mẫu Word gốc của giảng viên (nếu có đính kèm trong iframe từng tuần), chữ ký GVHD và số liệu đo thực tế (*Pilot / bằng chứng Zalo*) được để trống để sinh viên điền đúng sự thật, không tự bịa số liệu.

---

## Bảng theo dõi 11 mốc nộp bài trên LMS HUTECH

| STT | Mục trên LMS | Trạng thái LMS | Tài liệu chuẩn bị sẵn | Hiện trạng kỹ thuật liên quan trong repo | Việc sinh viên cần làm trước khi nộp |
| :---: | :--- | :---: | :--- | :--- | :--- |
| 0 | **Nộp phiếu đăng ký đề tài** (`seq_dk` / `v_dk`) | Chưa hoàn thành | [00_phieu_dang_ky_de_tai.md](00_phieu_dang_ky_de_tai.md) | Đã có câu định vị đề tài, KPI Trước–Sau, ứng dụng Expo SDK 52 & bản APK release | Điền tên GVHD, ngày đăng ký, copy sang biểu mẫu Word/PDF nếu LMS yêu cầu |
| 1 | **Nộp báo cáo tuần 1** | Chưa hoàn thành | [bao_cao_tuan_01.md](bao_cao_tuan_01.md) & [`docs/w01/`](../w01/README.md) | Đã có khung bảng Trước–Sau trong `README.md`, **chưa có** bằng chứng ảnh trong `docs/w01/` | Bổ sung 15 ảnh timestamp chat Zalo, ảnh sổ lịch sân có vết gạch xóa & điền bảng đo thật |
| 2 | **Nộp báo cáo tuần 2** | Đã sửa code & viết báo cáo | [bao_cao_tuan_02.md](bao_cao_tuan_02.md) | Đã sửa lỗi P0 (`QRCodeModal`, `PaymentGatewayModal`, `CourtSlotGrid`, `useMatchStore`, ngày động 14 ngày, `MaintenanceBanner`) | Chụp ảnh trước/sau trên máy ảo & commit Git trước khi nộp LMS |
| 3 | **Nộp báo cáo tuần 3** | Đã có thiết kế & schema | [bao_cao_tuan_03.md](bao_cao_tuan_03.md) | Đã có `architecture_diagrams.md`, `database/smartcourt_schema.sql` & `api-tests/SmartCourt_API.postman_collection.json` | Xuất ảnh sơ đồ nếu LMS yêu cầu file ảnh/Word |
| 4 | **Nộp báo cáo tuần 4** | Đã có API & bảo mật JWT | [bao_cao_tuan_04.md](bao_cao_tuan_04.md) | Đã có `SmartCourtApiController.php`, `Jwt.php` (env + `exp`), `database.php` (env, bỏ migration tự động) | Chụp ảnh test Postman pass các endpoint local |
| 5 | **Nộp báo cáo tuần 5** | Đã có Redis Lock & fallback | [bao_cao_tuan_05.md](bao_cao_tuan_05.md) | Đã có `SlotLockService.php` (`SET NX EX 300`, Lua script release, MySQL `slot_holds` fallback) | Quay/chụp log 2 request song song (1 thành công, 1 trả `409 Conflict`) |
| 6 | **Nộp báo cáo tuần 6** | Đã nối API & SecureStore | [bao_cao_tuan_06.md](bao_cao_tuan_06.md) | Đã cập nhật `services/api.ts` nối `smartcourt/*`, `expo-secure-store`, `.env.example` | Quay video demo app tải CLB/sân/slot từ MySQL local |
| 7 | **Nộp báo cáo tuần 7** | Mẫu kế hoạch sẵn | [bao_cao_tuan_07.md](bao_cao_tuan_07.md) | API `/cancel` đã có khung; cần nối webhook Sandbox & nút hủy/đổi giờ trên `history.tsx` | Hoàn thiện code Tuần 7 & điền bằng chứng |
| 8 | **Nộp báo cáo tuần 8** | Mẫu kế hoạch sẵn | [bao_cao_tuan_08.md](bao_cao_tuan_08.md) | Đã có `useMatchStore` local; cần nối API thật & màn hình Staff/Owner check-in QR | Hoàn thiện code Tuần 8 & quay video demo |
| 9 | **Nộp báo cáo tuần 9** | Mẫu kế hoạch sẵn | [bao_cao_tuan_09.md](bao_cao_tuan_09.md) | Cột **Sau** trong `README.md` đang trống | Chạy `k6`, chạy Pilot 15 lượt thật & điền cột **Sau** |
| 10 | **Nộp báo cáo tuần 10** | Mẫu kế hoạch sẵn | [bao_cao_tuan_10.md](bao_cao_tuan_10.md) | Đã có APK cũ; repo còn thư mục ngoài đồ án (`smm-panel`, `LangXiMi`, `bin/pnpm.exe`) | Dọn repo, build APK bản cuối, hoàn tất quyển báo cáo & slide bảo vệ |
