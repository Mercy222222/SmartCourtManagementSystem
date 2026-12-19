<?php
require_once 'app/config/database.php';
require_once 'app/middleware/Jwt.php';
require_once 'app/middleware/JwtMiddleware.php';
require_once 'app/services/SlotLockService.php';

/**
 * SmartCourtApiController — Dedicated RESTful API for Smart Court Mobile App.
 * Routes via: index.php?url=smartcourt/{action}
 * Connects to smart_court schema (database/smartcourt_schema.sql).
 */
class SmartCourtApiController
{
    private ?PDO $db;
    private SlotLockService $lockService;

    public function __construct()
    {
        $allowedOrigin = getenv('CORS_ALLOWED_ORIGIN') ?: 'http://localhost:8081';
        header("Access-Control-Allow-Origin: {$allowedOrigin}");
        header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
        header("Content-Type: application/json; charset=UTF-8");

        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(204);
            exit();
        }

        $scDbName = getenv('SMARTCOURT_DB_NAME') ?: 'smart_court';
        $database = new Database($scDbName);
        $this->db = $database->getConnection();
        $this->lockService = new SlotLockService($this->db, 300);
    }

    // GET smartcourt/health
    public function health(): void
    {
        $this->respond(200, [
            'success' => true,
            'service' => 'smart-court-api',
            'db_connected' => $this->db !== null,
            'timestamp' => gmdate('c'),
        ]);
    }

    // GET smartcourt/clubs
    public function clubs(): void
    {
        if (!$this->requireDb()) return;
        $stmt = $this->db->query(
            "SELECT c.*, COUNT(ct.id) AS total_courts
             FROM clubs c
             LEFT JOIN courts ct ON ct.club_id = c.id
             GROUP BY c.id
             ORDER BY c.rating DESC"
        );
        $this->respond(200, ['success' => true, 'data' => $stmt->fetchAll()]);
    }

    // GET smartcourt/courts/{clubId}
    public function courts(string $clubId = ''): void
    {
        if (!$this->requireDb()) return;
        if ($clubId === '') {
            $clubId = (string)($_GET['club_id'] ?? '');
        }
        if ($clubId === '') {
            $this->respond(400, ['success' => false, 'message' => 'club_id is required']);
            return;
        }
        $stmt = $this->db->prepare("SELECT * FROM courts WHERE club_id = :club_id ORDER BY id ASC");
        $stmt->execute([':club_id' => $clubId]);
        $this->respond(200, ['success' => true, 'data' => $stmt->fetchAll()]);
    }

    // GET smartcourt/slots?court_id=...&date=YYYY-MM-DD
    public function slots(): void
    {
        if (!$this->requireDb()) return;
        $courtId = (string)($_GET['court_id'] ?? '');
        $date = (string)($_GET['date'] ?? date('Y-m-d'));

        if ($courtId === '') {
            $this->respond(400, ['success' => false, 'message' => 'court_id is required']);
            return;
        }

        $stmtBooked = $this->db->prepare(
            "SELECT DATE_FORMAT(start_time, '%H:%i') AS start_time
             FROM bookings
             WHERE court_id = :c AND booking_date = :d
               AND payment_status IN ('pending','paid','checked_in','completed')"
        );
        $stmtBooked->execute([':c' => $courtId, ':d' => $date]);
        $bookedTimes = array_column($stmtBooked->fetchAll(), 'start_time');

        $stmtHeld = $this->db->prepare(
            "SELECT DATE_FORMAT(start_time, '%H:%i') AS start_time, user_id, UNIX_TIMESTAMP(expires_at)*1000 AS expires_at
             FROM slot_holds
             WHERE court_id = :c AND booking_date = :d AND expires_at > NOW()"
        );
        $stmtHeld->execute([':c' => $courtId, ':d' => $date]);
        $heldMap = [];
        foreach ($stmtHeld->fetchAll() as $row) {
            $heldMap[$row['start_time']] = $row;
        }

        $this->respond(200, [
            'success' => true,
            'data' => [
                'court_id' => $courtId,
                'date' => $date,
                'booked' => $bookedTimes,
                'held' => $heldMap,
            ],
        ]);
    }

    // POST smartcourt/holdSlot — Atomic 5-minute lock (Redis primary, MySQL fallback)
    public function holdSlot(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, ['success' => false, 'message' => 'Method Not Allowed']);
            return;
        }
        $user = JwtMiddleware::authenticate();
        $body = $this->readJson();

        $courtId = trim((string)($body['court_id'] ?? ''));
        $date = trim((string)($body['date'] ?? ''));
        $startTime = trim((string)($body['start_time'] ?? ''));
        $endTime = trim((string)($body['end_time'] ?? ''));

        if ($courtId === '' || $date === '' || $startTime === '' || $endTime === '') {
            $this->respond(400, ['success' => false, 'message' => 'court_id, date, start_time, end_time are required']);
            return;
        }

        $result = $this->lockService->acquireHold($courtId, $date, $startTime, $endTime, (int)$user['id']);
        $statusCode = $result['ok'] ? 200 : ($result['code'] ?? 409);
        $this->respond($statusCode, array_merge(['success' => $result['ok']], $result));
    }

    // POST smartcourt/releaseHold
    public function releaseHold(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, ['success' => false, 'message' => 'Method Not Allowed']);
            return;
        }
        JwtMiddleware::authenticate();
        $body = $this->readJson();
        $slotKey = trim((string)($body['slot_key'] ?? ''));
        $lockToken = trim((string)($body['lock_token'] ?? ''));

        if ($slotKey === '' || $lockToken === '') {
            $this->respond(400, ['success' => false, 'message' => 'slot_key and lock_token are required']);
            return;
        }

        $ok = $this->lockService->releaseHold($slotKey, $lockToken);
        $this->respond(200, ['success' => $ok]);
    }

    // POST smartcourt/createBooking — Server-side price calc + atomic UNIQUE slot guard
    public function createBooking(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, ['success' => false, 'message' => 'Method Not Allowed']);
            return;
        }
        if (!$this->requireDb()) return;
        $user = JwtMiddleware::authenticate();
        $body = $this->readJson();

        $courtId = trim((string)($body['court_id'] ?? ''));
        $clubId = trim((string)($body['club_id'] ?? ''));
        $date = trim((string)($body['date'] ?? ''));
        $startTime = trim((string)($body['start_time'] ?? ''));
        $endTime = trim((string)($body['end_time'] ?? ''));
        $paymentMethod = trim((string)($body['payment_method'] ?? 'wallet'));
        $lockToken = trim((string)($body['lock_token'] ?? ''));
        $sourceChannel = in_array(($body['source_channel'] ?? 'app'), ['app', 'walk_in', 'zalo', 'phone'], true)
            ? $body['source_channel']
            : 'app';

        $allowedMethods = ['wallet', 'momo', 'vnpay', 'bank_transfer', 'cash'];
        if (!in_array($paymentMethod, $allowedMethods, true)) {
            $this->respond(400, ['success' => false, 'message' => 'Invalid payment_method']);
            return;
        }

        $courtStmt = $this->db->prepare("SELECT * FROM courts WHERE id = :id LIMIT 1");
        $courtStmt->execute([':id' => $courtId]);
        $court = $courtStmt->fetch();
        if (!$court || (int)$court['is_maintenance'] === 1) {
            $this->respond(409, ['success' => false, 'message' => 'Sân không tồn tại hoặc đang bảo trì.']);
            return;
        }

        // Compute authoritative price server-side (never trust client price)
        $price = $this->calculateSlotPrice((float)$court['price_per_hour'], $startTime);
        $bookingId = 'BK-' . date('YmdHis') . '-' . strtoupper(substr(bin2hex(random_bytes(2)), 0, 4));
        $qrToken = 'SMARTCOURT_' . hash('sha256', $bookingId . random_bytes(8));
        $slotKey = $this->lockService->buildSlotKey($courtId, $date, $startTime);

        try {
            $this->db->beginTransaction();

            $initialStatus = ($paymentMethod === 'wallet' || $paymentMethod === 'cash') ? 'paid' : 'pending';
            if ($paymentMethod === 'wallet') {
                $balStmt = $this->db->prepare(
                    "UPDATE users SET wallet_balance = wallet_balance - :amt
                     WHERE id = :uid AND wallet_balance >= :amt"
                );
                $balStmt->execute([':amt' => $price, ':uid' => (int)$user['id']]);
                if ($balStmt->rowCount() === 0) {
                    $this->db->rollBack();
                    $this->respond(400, ['success' => false, 'message' => 'Số dư ví không đủ.']);
                    return;
                }
            }

            $ins = $this->db->prepare(
                "INSERT INTO bookings
                 (id, user_id, club_id, court_id, booking_date, start_time, end_time, total_price, payment_method, payment_status, source_channel, qr_code_token)
                 VALUES
                 (:id, :uid, :club, :court, :d, :st, :et, :price, :pm, :ps, :sc, :qr)"
            );
            $ins->execute([
                ':id' => $bookingId,
                ':uid' => (int)$user['id'],
                ':club' => $clubId ?: $court['club_id'],
                ':court' => $courtId,
                ':d' => $date,
                ':st' => $startTime,
                ':et' => $endTime,
                ':price' => $price,
                ':pm' => $paymentMethod,
                ':ps' => $initialStatus,
                ':sc' => $sourceChannel,
                ':qr' => $qrToken,
            ]);

            if ($lockToken !== '') {
                $this->lockService->releaseHold($slotKey, $lockToken);
            }

            $this->db->commit();
            $this->respond(201, [
                'success' => true,
                'data' => [
                    'id' => $bookingId,
                    'total_price' => $price,
                    'payment_status' => $initialStatus,
                    'qr_code_token' => $qrToken,
                ],
            ]);
        } catch (PDOException $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            if ((string)$e->getCode() === '23000') {
                $this->respond(409, ['success' => false, 'message' => 'Khung giờ này đã bị đặt trước đó (chống trùng lịch).']);
                return;
            }
            error_log('[SmartCourtApiController] createBooking error: ' . $e->getMessage());
            $this->respond(500, ['success' => false, 'message' => 'Không thể tạo booking lúc này.']);
        }
    }

    // POST smartcourt/cancelBooking/{id} — Enforces >6h=100%, 2-6h=50%, <2h=0% policy
    public function cancelBooking(string $bookingId = ''): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, ['success' => false, 'message' => 'Method Not Allowed']);
            return;
        }
        if (!$this->requireDb()) return;
        $user = JwtMiddleware::authenticate();

        $stmt = $this->db->prepare("SELECT * FROM bookings WHERE id = :id AND user_id = :uid LIMIT 1");
        $stmt->execute([':id' => $bookingId, ':uid' => (int)$user['id']]);
        $booking = $stmt->fetch();

        if (!$booking || !in_array($booking['payment_status'], ['paid', 'pending'], true)) {
            $this->respond(404, ['success' => false, 'message' => 'Booking không hợp lệ hoặc đã hủy.']);
            return;
        }

        $startTs = strtotime($booking['booking_date'] . ' ' . $booking['start_time']);
        $hoursUntilStart = ($startTs - time()) / 3600;
        $refundRate = ($hoursUntilStart >= 6) ? 1.0 : (($hoursUntilStart >= 2) ? 0.5 : 0.0);
        $refundAmount = ($booking['payment_status'] === 'paid') ? round(((float)$booking['total_price']) * $refundRate) : 0.0;

        $this->db->beginTransaction();
        $upd = $this->db->prepare(
            "UPDATE bookings SET payment_status = :st, refund_amount = :ra, cancelled_at = NOW() WHERE id = :id"
        );
        $upd->execute([
            ':st' => $refundAmount > 0 ? 'refunded' : 'cancelled',
            ':ra' => $refundAmount,
            ':id' => $bookingId,
        ]);

        if ($refundAmount > 0) {
            $bal = $this->db->prepare("UPDATE users SET wallet_balance = wallet_balance + :ra WHERE id = :uid");
            $bal->execute([':ra' => $refundAmount, ':uid' => (int)$user['id']]);
        }
        $this->db->commit();

        $this->respond(200, [
            'success' => true,
            'data' => [
                'booking_id' => $bookingId,
                'refund_rate' => $refundRate,
                'refund_amount' => $refundAmount,
            ],
        ]);
    }

    // POST smartcourt/checkIn — Staff/Owner QR verification (prevents replay)
    public function checkIn(): void
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->respond(405, ['success' => false, 'message' => 'Method Not Allowed']);
            return;
        }
        if (!$this->requireDb()) return;
        $user = JwtMiddleware::authenticate();
        if (!in_array(($user['role'] ?? ''), ['staff', 'owner', 'admin'], true)) {
            $this->respond(403, ['success' => false, 'message' => 'Yêu cầu quyền Nhân viên / Chủ sân.']);
            return;
        }

        $body = $this->readJson();
        $qrToken = trim((string)($body['qr_code_token'] ?? ''));
        if ($qrToken === '') {
            $this->respond(400, ['success' => false, 'message' => 'qr_code_token is required']);
            return;
        }

        $stmt = $this->db->prepare("SELECT * FROM bookings WHERE qr_code_token = :qr LIMIT 1");
        $stmt->execute([':qr' => $qrToken]);
        $booking = $stmt->fetch();

        if (!$booking) {
            $this->respond(404, ['success' => false, 'message' => 'Mã QR không tồn tại.']);
            return;
        }
        if ($booking['payment_status'] === 'checked_in') {
            $this->respond(409, ['success' => false, 'message' => 'Vé này đã được check-in trước đó.']);
            return;
        }
        if ($booking['payment_status'] !== 'paid') {
            $this->respond(409, ['success' => false, 'message' => 'Vé chưa thanh toán hoặc đã bị hủy.']);
            return;
        }

        $upd = $this->db->prepare(
            "UPDATE bookings SET payment_status = 'checked_in', checked_in_at = NOW(), checked_in_by = :by WHERE id = :id"
        );
        $upd->execute([':by' => (int)$user['id'], ':id' => $booking['id']]);

        $this->respond(200, [
            'success' => true,
            'message' => 'Check-in thành công.',
            'data' => ['booking_id' => $booking['id'], 'court_id' => $booking['court_id']],
        ]);
    }

    private function calculateSlotPrice(float $basePricePerHour, string $startTime): float
    {
        $hour = (int)substr($startTime, 0, 2);
        if ($hour < 6 || ($hour >= 9 && $hour < 15)) {
            return round(($basePricePerHour * 0.85) / 10000) * 10000;
        }
        if ($hour >= 17 && $hour < 21) {
            return round(($basePricePerHour * 1.10) / 10000) * 10000;
        }
        return $basePricePerHour;
    }

    private function requireDb(): bool
    {
        if ($this->db === null) {
            $this->respond(503, ['success' => false, 'message' => 'Database connection unavailable']);
            return false;
        }
        return true;
    }

    private function readJson(): array
    {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '', true);
        return is_array($decoded) ? $decoded : $_POST;
    }

    private function respond(int $statusCode, array $payload): void
    {
        http_response_code($statusCode);
        echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    }
}
?>
