<?php
class Database {
    private string $host;
    private string $db_name;
    private string $username;
    private string $password;
    public ?PDO $conn = null;

    public function __construct(?string $dbNameOverride = null)
    {
        $this->host = getenv('DB_HOST') ?: '127.0.0.1';
        $this->db_name = $dbNameOverride ?: (getenv('DB_NAME') ?: 'my_store');
        $this->username = getenv('DB_USER') ?: 'root';
        $this->password = getenv('DB_PASS') !== false ? (string)getenv('DB_PASS') : '';
    }

    public function getConnection(): ?PDO
    {
        $this->conn = null;

        try {
            $dsn = "mysql:host={$this->host};dbname={$this->db_name};charset=utf8mb4";
            $this->conn = new PDO($dsn, $this->username, $this->password, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
        } catch (PDOException $exception) {
            // Log details server-side instead of leaking DB errors to clients
            error_log('[Database] Connection error: ' . $exception->getMessage());
            $this->conn = null;
        }

        return $this->conn;
    }
}
?>
