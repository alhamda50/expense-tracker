<?php
/**
 * Front Controller — Application Entry Point
 * 
 * Handles all incoming requests:
 * 1. Sets CORS headers
 * 2. Loads configuration
 * 3. Routes API requests to ExpenseController
 * 4. Serves static files (HTML/CSS/JS) for non-API requests
 */

// ─── Error Handling ───────────────────────────────────────────
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');
ini_set('error_log', __DIR__ . '/../logs/error.log');

// ─── CORS Headers ─────────────────────────────────────────────
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ─── Load Configuration ──────────────────────────────────────
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../app/Controllers/ExpenseController.php';

// ─── Parse Request ────────────────────────────────────────────
$requestUri = $_SERVER['REQUEST_URI'];
$requestMethod = $_SERVER['REQUEST_METHOD'];

// Remove query string for route matching
$path = parse_url($requestUri, PHP_URL_PATH);

// Remove trailing slash (except root)
$path = rtrim($path, '/') ?: '/';

// ─── API Routing ──────────────────────────────────────────────
if (str_starts_with($path, '/api/')) {
    header('Content-Type: application/json; charset=utf-8');

    try {
        $db = getDbConnection();
        $controller = new ExpenseController($db);
    } catch (\Exception $e) {
        error_log("Router initialization error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error'   => 'Server initialization failed.',
        ]);
        exit;
    }

    // Route: GET /api/expenses/summary
    if ($path === '/api/expenses/summary' && $requestMethod === 'GET') {
        $controller->summary();
    }
    // Route: GET /api/expenses (list with filters)
    elseif ($path === '/api/expenses' && $requestMethod === 'GET') {
        $controller->index();
    }
    // Route: POST /api/expenses (create)
    elseif ($path === '/api/expenses' && $requestMethod === 'POST') {
        $controller->store();
    }
    // Route: GET /api/expenses/{id} (single)
    elseif (preg_match('#^/api/expenses/(\d+)$#', $path, $matches) && $requestMethod === 'GET') {
        $controller->show((int) $matches[1]);
    }
    // Route: PUT /api/expenses/{id} (update)
    elseif (preg_match('#^/api/expenses/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        $controller->update((int) $matches[1]);
    }
    // Route: DELETE /api/expenses/{id} (delete)
    elseif (preg_match('#^/api/expenses/(\d+)$#', $path, $matches) && $requestMethod === 'DELETE') {
        $controller->destroy((int) $matches[1]);
    }
    // 404 for unknown API routes
    else {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error'   => 'API endpoint not found.',
        ]);
    }

    exit;
}

// ─── Static File Serving ──────────────────────────────────────
// For non-API requests, serve the SPA (index.html)
// PHP built-in server handles static files automatically,
// so we only need to catch the root/fallback route

if ($path === '/' || !file_exists(__DIR__ . $path)) {
    // Serve the main HTML file
    $htmlPath = __DIR__ . '/index.html';
    if (file_exists($htmlPath)) {
        header('Content-Type: text/html; charset=utf-8');
        readfile($htmlPath);
    } else {
        http_response_code(404);
        echo 'Application not found.';
    }
    exit;
}

// Let PHP built-in server handle actual static files
return false;
