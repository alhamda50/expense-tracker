/**
 * API Client
 * 
 * Centralized fetch wrapper for all backend API calls.
 * Every HTTP request goes through this module.
 */

const API_BASE = '/api';

/**
 * Generic fetch wrapper with error handling.
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        ...options,
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            const error = new Error(data.error || 'Request failed');
            error.status = response.status;
            error.data = data;
            throw error;
        }

        return data;
    } catch (error) {
        if (error.status) {
            throw error; // Re-throw API errors
        }
        // Network or parsing error
        const networkError = new Error('Network error. Please check your connection.');
        networkError.status = 0;
        networkError.data = { success: false, error: networkError.message };
        throw networkError;
    }
}

/**
 * Get all expenses with optional filters.
 * @param {Object} filters - { category, from, to, q }
 */
export async function getExpenses(filters = {}, page = 1) {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.from) params.append('from', filters.from);
    if (filters.to) params.append('to', filters.to);
    if (filters.q) params.append('q', filters.q);
    if (page > 1) params.append('page', page);

    const queryString = params.toString();
    const endpoint = `/expenses${queryString ? `?${queryString}` : ''}`;
    return request(endpoint);
}

/**
 * Get a single expense by ID.
 * @param {number} id
 */
export async function getExpense(id) {
    return request(`/expenses/${id}`);
}

/**
 * Create a new expense.
 * @param {Object} expenseData
 */
export async function createExpense(expenseData) {
    return request('/expenses', {
        method: 'POST',
        body: JSON.stringify(expenseData),
    });
}

/**
 * Update an existing expense.
 * @param {number} id
 * @param {Object} expenseData
 */
export async function updateExpense(id, expenseData) {
    return request(`/expenses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(expenseData),
    });
}

/**
 * Delete an expense.
 * @param {number} id
 */
export async function deleteExpense(id) {
    return request(`/expenses/${id}`, {
        method: 'DELETE',
    });
}

/**
 * Get monthly summary.
 * @param {string} month - YYYY-MM format (optional, defaults to current)
 */
export async function getMonthlySummary(month) {
    const params = month ? `?month=${month}` : '';
    return request(`/expenses/summary${params}`);
}
