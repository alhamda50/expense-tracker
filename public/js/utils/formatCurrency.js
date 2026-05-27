/**
 * Currency Formatting Helper
 * Formats numbers as Indian Rupee currency strings.
 */

const CURRENCY_SYMBOL = '₹';

/**
 * Format a number as currency with Indian locale grouping.
 * @param {number|string} amount 
 * @returns {string} e.g., "₹2,450.50"
 */
export function formatCurrency(amount) {
    const num = parseFloat(amount);
    if (isNaN(num)) return `${CURRENCY_SYMBOL}0.00`;

    return `${CURRENCY_SYMBOL}${num.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

/**
 * Format a number as compact currency (for large values).
 * @param {number|string} amount 
 * @returns {string} e.g., "₹2.4K"
 */
export function formatCurrencyCompact(amount) {
    const num = parseFloat(amount);
    if (isNaN(num)) return `${CURRENCY_SYMBOL}0`;

    if (num >= 100000) {
        return `${CURRENCY_SYMBOL}${(num / 100000).toFixed(1)}L`;
    }
    if (num >= 1000) {
        return `${CURRENCY_SYMBOL}${(num / 1000).toFixed(1)}K`;
    }
    return formatCurrency(num);
}
