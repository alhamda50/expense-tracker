/**
 * Client-Side Form Validator
 * 
 * Mirrors server-side validation rules exactly.
 * Returns structured errors in the same format.
 */

import { isFutureDate } from '../utils/dateUtils.js';

const VALID_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];
const TITLE_MIN = 2;
const TITLE_MAX = 100;
const NOTE_MAX = 500;
const DATE_MAX_PAST_YEARS = 5;

/**
 * Validate a single field.
 * @param {string} field - Field name
 * @param {*} value - Field value
 * @returns {{ error: string|null, warning: string|null }}
 */
export function validateField(field, value) {
    switch (field) {
        case 'title':
            return validateTitle(value);
        case 'amount':
            return validateAmount(value);
        case 'category':
            return validateCategory(value);
        case 'expense_date':
            return validateDate(value);
        case 'note':
            return validateNote(value);
        default:
            return { error: null, warning: null };
    }
}

/**
 * Validate all expense fields.
 * @param {Object} data - { title, amount, category, expense_date, note }
 * @returns {{ isValid: boolean, errors: Array, warnings: Array }}
 */
export function validateAll(data) {
    const errors = [];
    const warnings = [];

    const fields = ['title', 'amount', 'category', 'expense_date', 'note'];

    for (const field of fields) {
        const result = validateField(field, data[field]);
        if (result.error) {
            errors.push({ field, message: result.error });
        }
        if (result.warning) {
            warnings.push({ field, message: result.warning });
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
    };
}

function validateTitle(value) {
    const trimmed = (value || '').trim();

    if (!trimmed) {
        return { error: 'Title is required.', warning: null };
    }
    if (trimmed.length < TITLE_MIN) {
        return { error: `Title must be at least ${TITLE_MIN} characters.`, warning: null };
    }
    if (trimmed.length > TITLE_MAX) {
        return { error: `Title must not exceed ${TITLE_MAX} characters.`, warning: null };
    }
    return { error: null, warning: null };
}

function validateAmount(value) {
    if (value === '' || value === null || value === undefined) {
        return { error: 'Amount is required.', warning: null };
    }

    const num = parseFloat(value);

    if (isNaN(num)) {
        return { error: 'Amount must be a valid number.', warning: null };
    }
    if (num <= 0) {
        return { error: 'Amount must be a positive number greater than zero.', warning: null };
    }

    // Check decimal places
    const strValue = String(value);
    const parts = strValue.split('.');
    if (parts[1] && parts[1].length > 2) {
        return { error: 'Amount must have at most 2 decimal places.', warning: null };
    }

    return { error: null, warning: null };
}

function validateCategory(value) {
    if (!value) {
        return { error: 'Category is required.', warning: null };
    }
    if (!VALID_CATEGORIES.includes(value)) {
        return { error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`, warning: null };
    }
    return { error: null, warning: null };
}

function validateDate(value) {
    if (!value) {
        return { error: 'Date is required.', warning: null };
    }

    // Check format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(value)) {
        return { error: 'Invalid date format.', warning: null };
    }

    // Check if valid date
    const date = new Date(value + 'T00:00:00');
    if (isNaN(date.getTime())) {
        return { error: 'Invalid date.', warning: null };
    }

    // Check past limit
    const pastLimit = new Date();
    pastLimit.setFullYear(pastLimit.getFullYear() - DATE_MAX_PAST_YEARS);
    pastLimit.setHours(0, 0, 0, 0);
    if (date < pastLimit) {
        return { error: `Date cannot be more than ${DATE_MAX_PAST_YEARS} years in the past.`, warning: null };
    }

    // Future date warning
    if (isFutureDate(value)) {
        return { error: null, warning: 'This date is in the future.' };
    }

    return { error: null, warning: null };
}

function validateNote(value) {
    if (!value) {
        return { error: null, warning: null };
    }
    if (value.length > NOTE_MAX) {
        return { error: `Note must not exceed ${NOTE_MAX} characters.`, warning: null };
    }
    return { error: null, warning: null };
}

/**
 * Validate date range for filters.
 */
export function validateDateRange(from, to) {
    if (from && to && from > to) {
        return 'Start date must not be after end date.';
    }
    return null;
}
