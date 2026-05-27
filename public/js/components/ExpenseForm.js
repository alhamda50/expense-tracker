/**
 * Expense Form Component
 * 
 * Handles add/edit expense form with inline validation on blur + submit.
 * Communicates with parent via callback functions.
 */

import { validateField, validateAll } from '../validators/formValidator.js';
import { getToday } from '../utils/dateUtils.js';
import { showToast } from './Toast.js';

let formEl, titleInput, amountInput, categoryInput, dateInput, noteInput;
let expenseIdInput, submitBtn, cancelBtn, formTitleEl;
let titleCountEl, noteCountEl;
let isEditing = false;
let onSubmitCallback = null;

/**
 * Initialize the expense form.
 * @param {Function} onSubmit - Called with (data, isEdit) when form is submitted
 */
export function initExpenseForm(onSubmit) {
    onSubmitCallback = onSubmit;

    formEl = document.getElementById('expenseForm');
    titleInput = document.getElementById('title');
    amountInput = document.getElementById('amount');
    categoryInput = document.getElementById('category');
    dateInput = document.getElementById('expense_date');
    noteInput = document.getElementById('note');
    expenseIdInput = document.getElementById('expenseId');
    submitBtn = document.getElementById('submitBtn');
    cancelBtn = document.getElementById('cancelEditBtn');
    formTitleEl = document.getElementById('formTitle');
    titleCountEl = document.getElementById('titleCount');
    noteCountEl = document.getElementById('noteCount');

    // Set default date to today
    dateInput.value = getToday();

    // Blur validation for each field
    titleInput.addEventListener('blur', () => validateOnBlur('title', titleInput.value));
    amountInput.addEventListener('blur', () => validateOnBlur('amount', amountInput.value));
    categoryInput.addEventListener('blur', () => validateOnBlur('category', categoryInput.value));
    dateInput.addEventListener('blur', () => validateOnBlur('expense_date', dateInput.value));
    noteInput.addEventListener('blur', () => validateOnBlur('note', noteInput.value));

    // Character counters
    titleInput.addEventListener('input', () => {
        titleCountEl.textContent = titleInput.value.length;
    });
    noteInput.addEventListener('input', () => {
        noteCountEl.textContent = noteInput.value.length;
    });

    // Form submit
    formEl.addEventListener('submit', handleSubmit);

    // Cancel edit
    cancelBtn.addEventListener('click', cancelEdit);
}

/**
 * Validate a field on blur and show inline error.
 */
function validateOnBlur(field, value) {
    const result = validateField(field, value);
    showFieldError(field, result.error);
    showFieldWarning(field, result.warning);
}

/**
 * Show inline error for a field.
 */
function showFieldError(field, message) {
    const errorEl = document.getElementById(`error-${field}`);
    const inputEl = document.querySelector(`[name="${field}"]`) ||
                    document.getElementById(field);

    if (errorEl) {
        errorEl.textContent = message || '';
    }
    if (inputEl) {
        inputEl.classList.toggle('error', !!message);
        if (!message) inputEl.classList.remove('error');
    }
}

/**
 * Show inline warning for a field (non-blocking).
 */
function showFieldWarning(field, message) {
    const warningEl = document.getElementById(`warning-${field}`);
    const inputEl = document.querySelector(`[name="${field}"]`) ||
                    document.getElementById(field);

    if (warningEl) {
        warningEl.textContent = message || '';
    }
    if (inputEl && message) {
        inputEl.classList.add('warning');
    } else if (inputEl) {
        inputEl.classList.remove('warning');
    }
}

/**
 * Handle form submission.
 */
async function handleSubmit(e) {
    e.preventDefault();

    const data = getFormData();
    const { isValid, errors, warnings } = validateAll(data);

    // Show all errors
    clearAllErrors();
    errors.forEach(err => showFieldError(err.field, err.message));
    warnings.forEach(warn => showFieldWarning(warn.field, warn.message));

    if (!isValid) {
        // Focus the first error field
        const firstError = errors[0];
        const firstEl = document.getElementById(firstError.field) || 
                       document.querySelector(`[name="${firstError.field}"]`);
        if (firstEl) firstEl.focus();
        return;
    }

    // Disable form during submission
    setSubmitting(true);

    try {
        if (onSubmitCallback) {
            await onSubmitCallback(data, isEditing);
        }
        
        if (!isEditing) {
            resetForm();
        } else {
            cancelEdit();
        }
    } catch (error) {
        // Handle server validation errors
        if (error.data && error.data.fields) {
            error.data.fields.forEach(err => showFieldError(err.field, err.message));
        } else {
            showToast('error', 'Error', error.message || 'Failed to save expense.');
        }
    } finally {
        setSubmitting(false);
    }
}

/**
 * Get form data as an object.
 */
function getFormData() {
    return {
        title: titleInput.value.trim(),
        amount: amountInput.value,
        category: categoryInput.value,
        expense_date: dateInput.value,
        note: noteInput.value.trim() || null,
    };
}

/**
 * Pre-fill the form for editing.
 * @param {Object} expense - The expense to edit
 */
export function fillFormForEdit(expense) {
    isEditing = true;
    expenseIdInput.value = expense.id;
    titleInput.value = expense.title;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.expense_date;
    noteInput.value = expense.note || '';

    titleCountEl.textContent = (expense.title || '').length;
    noteCountEl.textContent = (expense.note || '').length;

    formTitleEl.innerHTML = '<span class="card__icon">✏️</span> Edit Expense';
    submitBtn.querySelector('.btn__text').textContent = 'Update Expense';
    cancelBtn.style.display = 'block';

    clearAllErrors();

    // Scroll form into view
    document.getElementById('formCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
    titleInput.focus();
}

/**
 * Cancel editing and reset form.
 */
export function cancelEdit() {
    isEditing = false;
    expenseIdInput.value = '';
    formTitleEl.innerHTML = '<span class="card__icon">➕</span> Add Expense';
    submitBtn.querySelector('.btn__text').textContent = 'Add Expense';
    cancelBtn.style.display = 'none';
    resetForm();
}

/**
 * Reset the form fields.
 */
function resetForm() {
    formEl.reset();
    dateInput.value = getToday();
    titleCountEl.textContent = '0';
    noteCountEl.textContent = '0';
    clearAllErrors();
}

/**
 * Clear all inline errors and warnings.
 */
function clearAllErrors() {
    const fields = ['title', 'amount', 'category', 'expense_date', 'note'];
    fields.forEach(field => {
        showFieldError(field, null);
        showFieldWarning(field, null);
    });
}

/**
 * Set form to submitting state.
 */
function setSubmitting(submitting) {
    submitBtn.disabled = submitting;
    submitBtn.classList.toggle('loading', submitting);

    const inputs = formEl.querySelectorAll('input, select, textarea');
    inputs.forEach(input => input.disabled = submitting);
}

/**
 * Get the current editing expense ID (null if adding).
 */
export function getEditingId() {
    return isEditing ? parseInt(expenseIdInput.value) : null;
}
