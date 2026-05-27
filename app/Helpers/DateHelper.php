<?php
/**
 * Date Helper
 * 
 * Utility functions for date parsing, validation, range checking,
 * and formatting throughout the application.
 */

class DateHelper
{
    /**
     * Check if a date string is valid (YYYY-MM-DD format).
     */
    public static function isValid(?string $date): bool
    {
        if (empty($date)) {
            return false;
        }

        $dateObj = DateTime::createFromFormat('Y-m-d', $date);
        return $dateObj && $dateObj->format('Y-m-d') === $date;
    }

    /**
     * Check if a date is in the future.
     */
    public static function isFuture(string $date): bool
    {
        $today = new DateTime('today');
        $dateObj = new DateTime($date);
        return $dateObj > $today;
    }

    /**
     * Check if a date is within the allowed past range (5 years).
     */
    public static function isWithinPastLimit(string $date): bool
    {
        $limit = new DateTime();
        $limit->modify('-' . DATE_MAX_PAST_YEARS . ' years');
        $dateObj = new DateTime($date);
        return $dateObj >= $limit;
    }

    /**
     * Validate a date range: "from" must not be after "to".
     */
    public static function isValidRange(?string $from, ?string $to): bool
    {
        if (empty($from) || empty($to)) {
            return true; // Partial range is valid
        }

        return $from <= $to;
    }

    /**
     * Get the first and last day of a given month (YYYY-MM format).
     */
    public static function getMonthRange(string $yearMonth): array
    {
        $dateObj = DateTime::createFromFormat('Y-m', $yearMonth);

        if (!$dateObj) {
            // Default to current month
            $dateObj = new DateTime('first day of this month');
        }

        $firstDay = $dateObj->format('Y-m-01');
        $lastDay = $dateObj->format('Y-m-t');

        return ['from' => $firstDay, 'to' => $lastDay];
    }

    /**
     * Get current month in YYYY-MM format.
     */
    public static function getCurrentMonth(): string
    {
        return date('Y-m');
    }

    /**
     * Get today's date in YYYY-MM-DD format.
     */
    public static function today(): string
    {
        return date('Y-m-d');
    }
}
