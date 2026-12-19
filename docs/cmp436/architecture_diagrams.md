# Kiến trúc & Sơ đồ Thiết kế Hệ thống — Smart Court Management System (CMP436 Tuần 3)

## 1. Sơ đồ Use Case

```mermaid
flowchart LR
    Player(["Người chơi (Player)"])
    Staff(["Nhân viên / Chủ sân (Staff/Owner)"])
    Admin(["Quản trị hệ thống (Admin)"])

    subgraph SC["Smart Court Management System"]
        UC1["Đăng ký / Đăng nhập JWT"]
        UC2["Xem CLB, sân & lịch trống"]
        UC3["Giữ chỗ 5 phút (Redis Lock)"]
        UC4["Thanh toán Ví / MoMo / VNPay / VietQR"]
        UC5["Nhận & mở vé QR check-in"]
        UC6["Hủy / đổi giờ & hoàn tiền tự động"]
        UC7["Tạo / tham gia ghép trận (Open Match)"]
        UC8["Đặt lịch HLV"]
        UC9["Quét QR check-in tại quầy"]
        UC10["Đặt hộ khách vãng lai / Zalo"]
        UC11["Khóa sân bảo trì & xem doanh thu"]
        UC12["Quản lý tài khoản, CLB & coupon"]
    end

    Player --> UC1
    Player --> UC2
    Player --> UC3
    Player --> UC4
    Player --> UC5
    Player --> UC6
    Player --> UC7
    Player --> UC8

    Staff --> UC1
    Staff --> UC9
    Staff --> UC10
    Staff --> UC11

    Admin --> UC1
    Admin --> UC12
```

---

## 2. Sơ đồ Tuần tự (Sequence Diagram): Chống trùng lịch bằng Redis Lock

```mermaid
sequenceDiagram
    actor U1 as "Người chơi A"
    actor U2 as "Người chơi B"
    participant API as "SmartCourt REST API"
    participant Redis as "Redis (TTL 300s)"
    participant DB as "MySQL (smart_court)"
    participant Pay as "MoMo / VNPay / VietQR"

    U1->>API: POST /smartcourt/slots/hold (court_td_1, date, 18:30)
    API->>Redis: SET slot_hold:court_td_1_date_1830 lockA NX EX 300
    Redis-->>API: OK
    API->>DB: INSERT INTO slot_holds (slot_key, user_id, lock_token, expires_at)
    API-->>U1: 200 OK (hold_expires_at, lock_token)

    U2->>API: POST /smartcourt/slots/hold (cùng slot)
    API->>Redis: SET slot_hold:court_td_1_date_1830 lockB NX EX 300
    Redis-->>API: nil (đã bị giữ)
    API-->>U2: 409 Conflict (Slot đang được giữ bởi người chơi khác)

    U1->>API: POST /smartcourt/bookings (lock_token, payment_method)
    API->>DB: INSERT bookings (UNIQUE active_slot_key, status=pending)
    API->>Pay: Tạo mã giao dịch duy nhất
    Pay-->>API: Webhook IPN (paid, signature hợp lệ)
    API->>DB: UPDATE bookings SET payment_status='paid', DELETE slot_holds
    API->>Redis: DEL (Lua kiểm tra đúng lockA)
    API-->>U1: Vé điện tử QR (qr_code_token)
```

---

## 3. Sơ đồ Thực thể Liên kết (ERD rút gọn)

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : creates
    USERS ||--o{ WALLET_TRANSACTIONS : owns
    USERS ||--o{ SLOT_HOLDS : holds
    USERS ||--o{ MATCH_PLAYERS : joins
    CLUBS ||--|{ COURTS : contains
    CLUBS ||--o{ BOOKINGS : hosts
    COURTS ||--o{ BOOKINGS : reserved_in
    COURTS ||--o{ SLOT_HOLDS : locked_by
    BOOKINGS ||--o{ PAYMENTS : paid_by
    MATCHES ||--|{ MATCH_PLAYERS : has
    COACHES ||--o{ COACHING_BOOKINGS : teaches
    USERS ||--o{ COACHING_BOOKINGS : books
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ NOTIFICATIONS : receives
```

---

## 4. Kiến trúc Triển khai (Deployment Architecture)

```mermaid
flowchart TD
    Mobile["Expo Mobile App (Android / iOS)"] -->|HTTPS + Bearer JWT| API["PHP RESTful API / SmartCourtApiController"]
    API --> Redis["Redis Lock Service (TTL 300s)"]
    API --> MySQL["MySQL 8.0 (smart_court)"]
    API --> PayGW["VNPay / MoMo Sandbox / VietQR Webhook"]
    LoadTest["k6 Load Test (20-50 VUs)"] -->|Concurrent POST hold| API
```
