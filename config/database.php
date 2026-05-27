<?php
/**
 * Database Connection Factory
 * 
 * Creates and returns a singleton PDO instance configured
 * from environment variables. Uses InnoDB with UTF-8.
 */

require_once __DIR__ . '/environment.php';

function getDbConnection(): PDO
{
    static $pdo = null;

    if ($pdo !== null) {
        return $pdo;
    }

    // Load environment if not already loaded
    $envPath = dirname(__DIR__) . '/.env';
    if (empty($_ENV['DB_HOST'])) {
        loadEnvironment($envPath);
    }

    $host = env('DB_HOST', 'localhost');
    $port = env('DB_PORT', '3306');
    $name = env('DB_NAME', 'expense_tracker');
    $user = env('DB_USER', 'root');
    $pass = env('DB_PASS', '');

    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";

    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
        ]);
    } catch (PDOException $e) {
        // Log error but don't expose credentials
        error_log("Database connection failed: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error'   => 'Database connection failed. Please check your configuration.'
        ]);
        exit;
    }

    return $pdo;
}
