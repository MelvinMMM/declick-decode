<?php
class Database {
    private static ?PDO $instance = null;
    private static bool $schemaChecked = false;

    private function __construct() {}

    public static function getInstance(): PDO {
        if (self::$instance === null) {
            $databaseUrl = trim((string) (getenv('DATABASE_URL') ?: getenv('DATABASE_PUBLIC_URL') ?: ''));
            if ($databaseUrl !== '') {
                $parts = parse_url($databaseUrl);
                if (is_array($parts) && !empty($parts['host'])) {
                    $host = $parts['host'];
                    $port = (string) ($parts['port'] ?? '5432');
                    $name = ltrim((string) ($parts['path'] ?? 'railway'), '/');
                    $user = urldecode((string) ($parts['user'] ?? 'postgres'));
                    $pass = urldecode((string) ($parts['pass'] ?? ''));
                }
            }

            if (empty($host)) {
                $host = getenv('DB_HOST') ?: getenv('PGHOST') ?: 'db';
                $port = getenv('DB_PORT') ?: getenv('PGPORT') ?: '5432';
                $name = getenv('DB_NAME') ?: getenv('PGDATABASE') ?: 'decliqueur';
                $user = getenv('DB_USER') ?: getenv('PGUSER') ?: 'decliqueur';
                $pass = getenv('DB_PASSWORD') ?: getenv('PGPASSWORD') ?: 'secret';
            }

            $dsn = "pgsql:host=$host;port=$port;dbname=$name";
            self::$instance = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        }

        if (!self::$schemaChecked) {
            self::$schemaChecked = true;
            try {
                $exists = self::$instance->query("SELECT to_regclass('public.users')")->fetchColumn();
                if ($exists === null || $exists === false) {
                    $initSqlPath = __DIR__ . '/../sql/init.sql';
                    if (is_file($initSqlPath)) {
                        $sql = file_get_contents($initSqlPath);
                        if ($sql !== false && trim($sql) !== '') {
                            self::$instance->exec($sql);
                        }
                    }
                } else {
                    self::$instance->exec('ALTER TABLE game_progress ADD COLUMN IF NOT EXISTS reset_at TIMESTAMPTZ DEFAULT NULL');
                }
            } catch (Throwable $e) {
                error_log('Auto schema init error: ' . $e->getMessage());
            }
        }

        return self::$instance;
    }
}
