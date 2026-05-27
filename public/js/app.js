/**
 * App.js — Main Application Entry Point
 * 
 * Initializes all modules, wires them together, and handles
 * the application lifecycle. Single source of truth for app state.
 */

import { getExpenses, createExpense, updateExpense, deleteExpense, getMonthlySummary } from './api.js';
import { initExpenseForm, fillFormForEdit, getEditingId } from './components/ExpenseForm.js';
import { initExpenseList, renderExpenses, showListLoading, showListError } from './components/ExpenseList.js';
import { initFilters, setFilters, getFilters, hasActiveFilters } from './components/ExpenseFilters.js';
import { initMonthlySummary, renderSummary, showSummaryLoading } from './components/MonthlySummary.js';
import { showDeleteConfirm } from './components/Modal.js';
import { showToast } from './components/Toast.js';
import { showLoading, hideLoading } from './components/Spinner.js';
import { getFiltersFromUrl, updateUrlWithFilters } from './router.js';
import { getCurrentMonth, getFormattedToday } from './utils/dateUtils.js';

let currentPage = 1;
let currentSummaryMonth = getCurrentMonth();

// ─── App Initialization ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

async function initApp() {
    // Display today's date in header
    const headerDateEl = document.getElementById('headerDate');
    if (headerDateEl) {
        headerDateEl.textContent = getFormattedToday();
    }

    // Initialize components
    initExpenseForm(handleFormSubmit);
    initExpenseList(handleEdit, handleDelete, handlePageChange);
    initFilters(handleFilterChange);
    initMonthlySummary(handleSummaryMonthChange);

    // Restore filters from URL
    const urlFilters = getFiltersFromUrl();
    if (urlFilters.category || urlFilters.from || urlFilters.to || urlFilters.q) {
        setFilters(urlFilters);
    }

    // Initial data load
    await refreshData();
}

async function refreshData() {
    await Promise.all([
        loadExpenses(),
        loadSummary(),
    ]);
}

// ─── Data Loading ───────────────────────────────────────

async function loadExpenses() {
    showListLoading();

    try {
        const filters = getFilters();
        // Clean empty values
        const cleanFilters = {};
        if (filters.category) cleanFilters.category = filters.category;
        if (filters.from) cleanFilters.from = filters.from;
        if (filters.to) cleanFilters.to = filters.to;
        if (filters.q) cleanFilters.q = filters.q;

        const response = await getExpenses(cleanFilters, currentPage);
        renderExpenses(
            response.data,
            response.meta?.total_count ?? response.data.length,
            hasActiveFilters(),
            response.meta?.filtered_total ?? 0,
            response.meta?.current_page ?? 1,
            response.meta?.total_pages ?? 1
        );
    } catch (error) {
        console.error('Failed to load expenses:', error);
        showListError();
        showToast('error', 'Failed to load expenses', error.message);
    }
}

async function loadSummary() {
    showSummaryLoading();

    try {
        const response = await getMonthlySummary(currentSummaryMonth);
        renderSummary(response.data);
    } catch (error) {
        console.error('Failed to load summary:', error);
        showToast('error', 'Failed to load summary', error.message);
    }
}

// ─── Event Handlers ─────────────────────────────────────

/**
 * Handle form submission (create or update).
 */
async function handleFormSubmit(data, isEdit) {
    showLoading();

    try {
        if (isEdit) {
            const editId = getEditingId();
            const response = await updateExpense(editId, data);
            showToast('success', 'Expense updated', `"${data.title}" has been updated.`);
        } else {
            const response = await createExpense(data);
            showToast('success', 'Expense added', `"${data.title}" has been added.`);
        }

        // Refresh data
        await refreshData();
    } catch (error) {
        // Re-throw so ExpenseForm can handle validation errors
        throw error;
    } finally {
        hideLoading();
    }
}

/**
 * Handle edit button click.
 */
function handleEdit(expense) {
    fillFormForEdit(expense);
}

/**
 * Handle delete button click — shows confirmation modal.
 */
function handleDelete(expense) {
    showDeleteConfirm(expense, async (id) => {
        showLoading();

        try {
            await deleteExpense(id);
            showToast('success', 'Expense deleted', `"${expense.title}" has been removed.`);

            // Refresh data
            await refreshData();
        } catch (error) {
            showToast('error', 'Delete failed', error.message);
        } finally {
            hideLoading();
        }
    });
}

/**
 * Handle filter changes — update URL and reload list.
 */
async function handleFilterChange(filters) {
    updateUrlWithFilters(filters);
    currentPage = 1;
    await loadExpenses();
}

/**
 * Handle page change.
 */
async function handlePageChange(newPage) {
    currentPage = newPage;
    await loadExpenses();
    // Smooth scroll to top of list
    const listTop = document.querySelector('.card__title');
    if (listTop) {
        listTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/**
 * Handle summary navigation (month picker)
 */
async function handleSummaryMonthChange(newMonth) {
    currentSummaryMonth = newMonth;
    await loadSummary();
}
