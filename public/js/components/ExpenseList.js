/**
 * Expense List Component
 * 
 * Renders expenses as a table (desktop) or cards (mobile).
 * Handles edit and delete action dispatching.
 */

import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate, formatDateShort } from '../utils/dateUtils.js';
import { renderEmptyState } from './EmptyState.js';

const CATEGORY_EMOJIS = {
    'Food': '🍕', 'Transport': '🚗', 'Shopping': '🛍️',
    'Bills': '📄', 'Entertainment': '🎬', 'Other': '📦',
};

let listBodyEl = null;
let expenseCountEl = null;
let onEditCallback = null;
let onDeleteCallback = null;
let onPageChangeCallback = null;
let currentExpenses = [];

/**
 * Initialize the expense list.
 * @param {Function} onEdit - Called with expense object when edit is clicked
 * @param {Function} onDelete - Called with expense object when delete is clicked
 * @param {Function} onPageChange - Called with new page number
 */
export function initExpenseList(onEdit, onDelete, onPageChange) {
    listBodyEl = document.getElementById('expenseListBody');
    expenseCountEl = document.getElementById('expenseCount');
    onEditCallback = onEdit;
    onDeleteCallback = onDelete;
    onPageChangeCallback = onPageChange;

    if (listBodyEl) {
        listBodyEl.addEventListener('click', handleActionClick);
    }
}

/**
 * Render the expense list.
 * @param {Array} expenses - Array of expense objects
 * @param {number} totalCount - Total number of matching expenses
 * @param {boolean} hasFilters - Whether any filters are active
 */
export function renderExpenses(expenses, totalCount, hasFilters = false, filteredTotal = 0, currentPage = 1, totalPages = 1) {
    if (!listBodyEl) return;

    currentExpenses = expenses;
    
    if (totalCount > 0) {
        expenseCountEl.innerHTML = `${totalCount} expense${totalCount !== 1 ? 's' : ''} &middot; Total: ${formatCurrency(filteredTotal)}`;
    } else {
        expenseCountEl.textContent = '0 expenses';
    }

    if (expenses.length === 0) {
        listBodyEl.innerHTML = renderEmptyState(hasFilters ? 'no-results' : 'no-expenses');
        
        const emptyBtn = document.getElementById('emptyStateAddBtn');
        if (emptyBtn) {
            emptyBtn.addEventListener('click', () => {
                document.getElementById('formCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                document.getElementById('title')?.focus();
            });
        }
        return;
    }

    // Render both table (desktop) and cards (mobile)
    listBodyEl.innerHTML = `
        ${renderTable(expenses)}
        ${renderCards(expenses)}
        ${renderPagination(currentPage, totalPages)}
    `;
}

/**
 * Show loading skeleton.
 */
export function showListLoading() {
    if (!listBodyEl) return;
    listBodyEl.innerHTML = `
        <div class="list-skeleton">
            <div class="skeleton-row"><div class="skeleton skeleton--full"></div></div>
            <div class="skeleton-row"><div class="skeleton skeleton--full"></div></div>
            <div class="skeleton-row"><div class="skeleton skeleton--full"></div></div>
        </div>
    `;
}

/**
 * Show error state.
 */
export function showListError() {
    if (!listBodyEl) return;
    listBodyEl.innerHTML = renderEmptyState('error');
}

/**
 * Render the desktop table view.
 */
function renderTable(expenses) {
    const rows = expenses.map((exp, index) => `
        <tr class="expense-row-enter" style="animation-delay: ${index * 30}ms">
            <td class="col-date">${formatDate(exp.expense_date)}</td>
            <td class="col-title">
                <span class="title-text">${escapeHtml(exp.title)}</span>
                ${exp.note ? `<span class="note-text" title="${escapeHtml(exp.note)}">${escapeHtml(exp.note)}</span>` : ''}
            </td>
            <td class="col-category">
                <span class="badge badge--${exp.category.toLowerCase()}">
                    ${CATEGORY_EMOJIS[exp.category] || ''} ${exp.category}
                </span>
            </td>
            <td class="col-amount">${formatCurrency(exp.amount)}</td>
            <td class="col-actions">
                <div class="action-group">
                    <button class="btn btn--icon btn-edit" data-action="edit" data-id="${exp.id}" 
                            aria-label="Edit ${escapeHtml(exp.title)}" title="Edit">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="btn btn--icon btn-delete" data-action="delete" data-id="${exp.id}"
                            aria-label="Delete ${escapeHtml(exp.title)}" title="Delete">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    return `
        <table class="expense-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}

/**
 * Render the mobile card view.
 */
function renderCards(expenses) {
    const cards = expenses.map((exp, index) => `
        <div class="expense-card expense-row-enter" style="animation-delay: ${index * 30}ms">
            <div class="expense-card__top">
                <div class="expense-card__title">${escapeHtml(exp.title)}</div>
                <div class="expense-card__amount">${formatCurrency(exp.amount)}</div>
            </div>
            <div class="expense-card__meta">
                <span class="badge badge--${exp.category.toLowerCase()}">
                    ${CATEGORY_EMOJIS[exp.category] || ''} ${exp.category}
                </span>
                <span class="expense-card__date">${formatDateShort(exp.expense_date)}</span>
            </div>
            ${exp.note ? `<div class="expense-card__note" title="${escapeHtml(exp.note)}">${escapeHtml(exp.note)}</div>` : ''}
            <div class="expense-card__actions">
                <button class="btn btn--icon btn--sm btn-edit" data-action="edit" data-id="${exp.id}"
                        aria-label="Edit" title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="btn btn--icon btn--sm btn-delete" data-action="delete" data-id="${exp.id}"
                        aria-label="Delete" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');

    return `<div class="expense-cards">${cards}</div>`;
}

/**
 * Handle edit/delete actions via event delegation.
 */
function handleActionClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    
    // Pagination action
    if (action === 'page' && onPageChangeCallback) {
        const page = parseInt(btn.dataset.page);
        if (page) onPageChangeCallback(page);
        return;
    }

    const id = parseInt(btn.dataset.id);
    const expense = currentExpenses.find(exp => exp.id === id);

    if (!expense) return;

    if (action === 'edit' && onEditCallback) {
        onEditCallback(expense);
    } else if (action === 'delete' && onDeleteCallback) {
        onDeleteCallback(expense);
    }
}

/**
 * Render pagination controls.
 */
function renderPagination(currentPage, totalPages) {
    if (totalPages <= 1) return '';

    return `
        <div class="pagination">
            <button class="btn btn--ghost btn--sm" data-action="page" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
                Previous
            </button>
            <span class="pagination__info">Page ${currentPage} of ${totalPages}</span>
            <button class="btn btn--ghost btn--sm" data-action="page" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
                Next
            </button>
        </div>
    `;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
