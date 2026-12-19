<?php
/**
 * SlotLockService — Atomic 5-minute slot hold locking for Smart Court.
 * Primary: Redis SET key token NX EX 300 + Lua compare-and-delete.
 * Fallback: MySQL slot_holds table using transactional row check + PRIMARY KEY guard.
 */
class SlotLockService
{
    private ?PDO $db;
    private ?Redis $redis = null;
    private int $ttlSeconds;

    public function __construct(?PDO $db, int $ttlSeconds = 300)
    {
        $this->db = $db;
        $this->ttlSeconds = $ttlSeconds;
        $this->initRedis();
    }

    private function initRedis(): void
    {
        if (!class_exists('Redis')) {
            return;
        }
        $host = getenv('REDIS_HOST') ?: '127.0.0.1';
        $port = (int)(getenv('REDIS_PORT') ?: 6379);
        $pass = getenv('REDIS_PASS') ?: '';

        try {
            $client = new Redis();
            if (@$client->connect($host, $port, 1.5)) {
                if ($pass !== '') {
                    $client->auth($pass);
                }
                $this->redis = $client;
            }
        } catch (Throwable $e) {
            error_log('[SlotLockService] Redis unavailable, using MySQL fallback: ' . $e->getMessage());
            $this->redis = null;
        }
    }

    public function buildSlotKey(string $courtId, string $date, string $startTime): string
    {
        $compactTime = str_replace(':', '', substr($startTime, 0, 5));
        return "{$courtId}_{$date}_{$compactTime}";
    }

    public function acquireHold(
        string $courtId,
        string $date,
        string $startTime,
        string $endTime,
        int $userId
    ): array {
        $slotKey = $this->buildSlotKey($courtId, $date, $startTime);
        $lockToken = $this->generateUuid();
        $expiresAt = time() + $this->ttlSeconds;
        $redisKey = "slot_hold:{$slotKey}";

        // 1. Ensure slot is not already booked in MySQL
        if ($this->db && $this->isSlotBooked($courtId, $date, $startTime)) {
            return [
                'ok' => false,
                'code' => 409,
                'reason' => 'booked',
                'message' => 'Khung giờ này đã được đặt trước đó.',
            ];
        }

        // 2. Try atomic Redis SET NX EX lock first
        if ($this->redis !== null) {
            $value = json_encode(['user_id' => $userId, 'token' => $lockToken]);
            $acquired = $this->redis->set($redisKey, $value, ['nx', 'ex' => $this->ttlSeconds]);
            if (!$acquired) {
                $existing = json_decode((string)$this->redis->get($redisKey), true);
                if (is_array($existing) && (int)($existing['user_id'] ?? 0) === $userId) {
                    $this->redis->expire($redisKey, $this->ttlSeconds);
                    return [
                        'ok' => true,
                        'engine' => 'redis',
                        'slot_key' => $slotKey,
                        'lock_token' => $existing['token'],
                        'expires_at' => $expiresAt * 1000,
                    ];
                }
                return [
                    'ok' => false,
                    'code' => 409,
                    'reason' => 'held',
                    'message' => 'Khung giờ đang được người chơi khác giữ chỗ.',
                ];
            }

            $this->upsertDbHoldMirror($slotKey, $courtId, $date, $startTime, $endTime, $userId, $lockToken, $expiresAt);
            return [
                'ok' => true,
                'engine' => 'redis',
                'slot_key' => $slotKey,
                'lock_token' => $lockToken,
                'expires_at' => $expiresAt * 1000,
            ];
        }

        // 3. Fallback: atomic MySQL transaction on slot_holds PRIMARY KEY
        if (!$this->db) {
            return [
                'ok' => false,
                'code' => 503,
                'reason' => 'unavailable',
                'message' => 'Hệ thống khóa slot hiện chưa sẵn sàng.',
            ];
        }

        try {
            $this->db->beginTransaction();

            // Clean up expired lock for this key if present
            $del = $this->db->prepare("DELETE FROM slot_holds WHERE slot_key = :k AND expires_at <= NOW()");
            $del->execute([':k' => $slotKey]);

            $ins = $this->db->prepare(
                "INSERT INTO slot_holds (slot_key, court_id, booking_date, start_time, end_time, user_id, lock_token, expires_at)
                 VALUES (:k, :c, :d, :st, :et, :u, :t, DATE_ADD(NOW(), INTERVAL :ttl SECOND))"
            );
            $ins->execute([
                ':k' => $slotKey,
                ':c' => $courtId,
                ':d' => $date,
                ':st' => $startTime,
                ':et' => $endTime,
                ':u' => $userId,
                ':t' => $lockToken,
                ':ttl' => $this->ttlSeconds,
            ]);

            $this->db->commit();
            return [
                'ok' => true,
                'engine' => 'mysql',
                'slot_key' => $slotKey,
                'lock_token' => $lockToken,
                'expires_at' => $expiresAt * 1000,
            ];
        } catch (PDOException $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            if ((string)$e->getCode() === '23000') {
                return [
                    'ok' => false,
                    'code' => 409,
                    'reason' => 'held',
                    'message' => 'Khung giờ đang được người chơi khác giữ chỗ.',
                ];
            }
            error_log('[SlotLockService] DB hold error: ' . $e->getMessage());
            return [
                'ok' => false,
                'code' => 500,
                'reason' => 'error',
                'message' => 'Không thể giữ chỗ lúc này.',
            ];
        }
    }

    public function releaseHold(string $slotKey, string $lockToken): bool
    {
        $released = false;
        $redisKey = "slot_hold:{$slotKey}";

        if ($this->redis !== null) {
            $lua = <<<'LUA'
local val = redis.call("GET", KEYS[1])
if not val then return 0 end
if string.find(val, ARGV[1], 1, true) then
    return redis.call("DEL", KEYS[1])
end
return 0
LUA;
            $res = $this->redis->eval($lua, [$redisKey, $lockToken], 1);
            $released = ($res === 1);
        }

        if ($this->db) {
            $stmt = $this->db->prepare("DELETE FROM slot_holds WHERE slot_key = :k AND lock_token = :t");
            $stmt->execute([':k' => $slotKey, ':t' => $lockToken]);
            $released = $released || $stmt->rowCount() > 0;
        }

        return $released;
    }

    public function isSlotBooked(string $courtId, string $date, string $startTime): bool
    {
        if (!$this->db) {
            return false;
        }
        $slotKey = $this->buildSlotKey($courtId, $date, $startTime);
        $stmt = $this->db->prepare("SELECT id FROM bookings WHERE active_slot_key = :k LIMIT 1");
        $stmt->execute([':k' => $slotKey]);
        return (bool)$stmt->fetchColumn();
    }

    private function upsertDbHoldMirror(
        string $slotKey,
        string $courtId,
        string $date,
        string $startTime,
        string $endTime,
        int $userId,
        string $lockToken,
        int $expiresAt
    ): void {
        if (!$this->db) {
            return;
        }
        try {
            $stmt = $this->db->prepare(
                "REPLACE INTO slot_holds (slot_key, court_id, booking_date, start_time, end_time, user_id, lock_token, expires_at)
                 VALUES (:k, :c, :d, :st, :et, :u, :t, FROM_UNIXTIME(:exp))"
            );
            $stmt->execute([
                ':k' => $slotKey,
                ':c' => $courtId,
                ':d' => $date,
                ':st' => $startTime,
                ':et' => $endTime,
                ':u' => $userId,
                ':t' => $lockToken,
                ':exp' => $expiresAt,
            ]);
        } catch (Throwable $e) {
            error_log('[SlotLockService] Mirror write warning: ' . $e->getMessage());
        }
    }

    private function generateUuid(): string
    {
        $bytes = random_bytes(16);
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
    }
}
?>
