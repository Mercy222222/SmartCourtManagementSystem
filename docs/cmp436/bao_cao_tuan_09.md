# BÁO CÁO TUẦN 9 — HUTECH CMP436 (`TNQ0210975`)

- **Sinh viên:** Võ Hữu Trí — MSSV: `2380602326` — Lớp: `23DTHC7`
- **Đề tài:** Smart Court Management System — Hệ thống quản lý và đặt sân thể thao thông minh, ứng dụng đa nền tảng
- **Giai đoạn:** Tuần 9 (Kiểm thử tải, Pilot thực tế & Đo chỉ số “Sau”)
- **Ngày nộp:** *(SV tự điền theo tab Ngày quan trọng trên LMS)*

---

## 1. Kế hoạch & Đầu việc thực hiện trong Tuần 9
- [ ] Chạy script `k6` mô phỏng 20–50 người dùng đồng thời gọi `POST smartcourt/hold` vào cùng 1 slot giờ cao điểm (kỳ vọng: đúng 1 thành công, 0 ca double-booking).
- [ ] Tổ chức chạy thử nghiệm (Pilot) với người chơi/chủ sân thật (tối thiểu 15 lượt đặt sân bấm giờ).
- [ ] Cập nhật bảng **Trước – Sau** vào [`README.md`](../../README.md):
  - Thời gian chốt 1 lịch đặt sân (phút/lượt) — mục tiêu `< 2 phút`.
  - Số ca trùng lịch (ca/tuần) — mục tiêu `0 ca/tuần`.
- [ ] Tổng hợp và khắc phục lỗi phát sinh trong quá trình Pilot.

---

## 2. Kết quả đo lường Trước – Sau (Điền sau Pilot)
| Chỉ số | Trước (Hiện trạng) | Sau (Pilot thực tế) | Đạt mục tiêu? |
| :--- | :---: | :---: | :---: |
| **Thời gian chốt 1 lịch đặt sân** *(phút/lượt)* | 15–30 phút *(theo mẫu Zalo W01)* | *(Điền kết quả đo Pilot)* | *(Đạt/Chưa)* |
| **Số ca trùng lịch đặt sân** *(ca/tuần)* | 2–4 ca/tuần | *(Điền kết quả Pilot & k6)* | *(Đạt/Chưa)* |

---

## 3. Bằng chứng đính kèm
- [ ] Báo cáo kết quả chạy `k6` (screenshot/log)
- [ ] Bảng ghi chép thời gian Pilot (15 lượt) & ảnh phản hồi người dùng thử

---

## 4. Xác nhận tiến độ với GVHD
- **Nhận xét của GVHD:** *(Để trống)*
- **Điểm tiến độ / Xác nhận:** *(Để trống)*
