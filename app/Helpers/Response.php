<?php
/**
 * Response Helper
 * 
 * Builds consistent JSON response envelopes for all API endpoints.
 * Every response follows the same structure for predictable client parsing.
 */

class Response
{
    /**
     * Send a success response.
     */
    public static function success(
        mixed $data,
        int $statusCode = 200,
        array $meta = []
    ): void {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');

        $response = [
            'success' => true,
            'data'    => $data,
        ];

        if (!empty($meta)) {
            $response['meta'] = $meta;
        }

        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit;
    }

    /**
     * Send an error response.
     */
    public static function error(
        string $message,
        int $statusCode = 400,
        array $fields = []
    ): void {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');

        $response = [
            'success' => false,
            'error'   => $message,
        ];

        if (!empty($fields)) {
            $response['fields'] = $fields;
        }

        echo json_encode($response, JSON_UNESCAPED_UNICODE);
        exit;
    }

    /**
     * Send a validation error response (422).
     */
    public static function validationError(array $fields): void
    {
        self::error('Validation failed', HTTP_UNPROCESSABLE, $fields);
    }

    /**
     * Send a not found response (404).
     */
    public static function notFound(string $message = 'Resource not found'): void
    {
        self::error($message, HTTP_NOT_FOUND);
    }

    /**
     * Send a server error response (500).
     */
    public static function serverError(string $message = 'Internal server error'): void
    {
        self::error($message, HTTP_SERVER_ERROR);
    }
}
