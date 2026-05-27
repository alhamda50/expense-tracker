/**
 * Date Utilities
 * Formatting and comparison helpers for dates.
 */

/**
 * Format a date string (YYYY-MM-DD) to a human-readable format.
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {string} e.g., "May 27, 2026"
 */
export function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

/**
 * Format a date string to short format.
 * @param {string} dateStr 
 * @returns {string} e.g., "May 27"
 */
export function formatDateShort(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
    });
}

/**
 * Get today's date in YYYY-MM-DD format.
 * @returns {string}
 */
export function getToday() {
    const now = new Date();
    return now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0');
}

/**
 * Get current month in YYYY-MM format.
 * @returns {string}
 */
export function getCurrentMonth() {
    const now = new Date();
    return now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0');
}

/**
 * Get a human-readable month-year string.
 * @param {string} yearMonth - YYYY-MM format
 * @returns {string} e.g., "May 2026"
 */
export function formatMonth(yearMonth) {
    if (!yearMonth) return '';
    const [year, month] = yearMonth.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Get a long-format date string for display.
 * @returns {string} e.g., "Tuesday, May 27, 2026"
 */
export function getFormattedToday() {
    return new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/**
 * Check if a date is in the future.
 * @param {string} dateStr 
 * @returns {boolean}
 */
export function isFutureDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date > today;
}

/**
 * Check if from date is after to date.
 * @param {string} from 
 * @param {string} to 
 * @returns {boolean}
 */
export function isInvalidRange(from, to) {
    if (!from || !to) return false;
    return from > to;
}
