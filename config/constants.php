<?php
/**
 * Application Constants
 * 
 * Central source of truth for categories, validation limits,
 * and other application-wide constants.
 */

// Valid expense categories — must match DB ENUM exactly
define('VALID_CATEGORIES', [
    'Food',
    'Transport',
    'Shopping',
    'Bills',
    'Entertainment',
    'Other',
]);

// Validation limits
define('TITLE_MIN_LENGTH', 2);
define('TITLE_MAX_LENGTH', 100);
define('NOTE_MAX_LENGTH', 500);
define('AMOUNT_MIN', 0.01);
define('AMOUNT_MAX', 9999999999.99);
define('AMOUNT_DECIMAL_PLACES', 2);
define('DATE_MAX_PAST_YEARS', 5);

// HTTP Status Codes
define('HTTP_OK', 200);
define('HTTP_CREATED', 201);
define('HTTP_BAD_REQUEST', 400);
define('HTTP_NOT_FOUND', 404);
define('HTTP_UNPROCESSABLE', 422);
define('HTTP_SERVER_ERROR', 500);

// Currency
define('CURRENCY_SYMBOL', '₹');
