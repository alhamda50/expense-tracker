<?php
/**
 * Input Sanitizer
 * 
 * Cleans and normalizes user input before validation and DB storage.
 * All string inputs pass through here before reaching the validator.
 */

class Sanitizer
{
    /**
     * Sanitize a string input: trim whitespace, strip HTML tags.
     */
    public static function string(?string $value): string
    {
        if ($value === null) {
            return '';
        }

        $value = trim($value);
        $value = strip_tags($value);
        $value = htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return $value;
    }

    /**
     * Sanitize an optional string: returns null if empty after cleaning.
     */
    public static function optionalString(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        return self::string($value);
    }

    /**
     * Sanitize a numeric value: returns float or null.
     */
    public static function numeric(mixed $value): ?float
    {
        if ($value === null || $value === '') {
            return null;
        }

        $filtered = filter_var($value, FILTER_VALIDATE_FLOAT);

        return $filtered !== false ? $filtered : null;
    }

    /**
     * Sanitize a date string: validates YYYY-MM-DD format.
     */
    public static function date(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        $value = trim($value);

        // Strict format check
        $dateObj = DateTime::createFromFormat('Y-m-d', $value);
        if ($dateObj && $dateObj->format('Y-m-d') === $value) {
            return $value;
        }

        return null;
    }

    /**
     * Sanitize all fields of an expense input array.
     */
    public static function expenseInput(array $data): array
    {
        return [
            'title'        => self::string($data['title'] ?? null),
            'amount'       => self::numeric($data['amount'] ?? null),
            'category'     => self::string($data['category'] ?? null),
            'expense_date' => self::date($data['expense_date'] ?? null),
            'note'         => self::optionalString($data['note'] ?? null),
        ];
    }
}
