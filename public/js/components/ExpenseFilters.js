/**
 * Expense Filters Component
 * 
 * Handles category, date range, and title search filters.
 * All filters work simultaneously (combined AND logic).
 * Search input is debounced at 300ms.
 */

import { debounce } from '../utils/debounce.js';
import { validateDateRange } from '../validators/formValidator.js';

let filterCategoryEl, filterFromEl, filterToEl, filterSearchEl;
let clearFiltersBtn, activeFiltersEl, dateRangeErrorEl;
let onFilterChangeCallback = null;

/**
 * Initialize the filter bar.
 * @param {Function} onFilterChange - Called with filter object when any filter changes
 */
export function initFilters(onFilterChange) {
    onFilterChangeCallback = onFilterChange;

    filterCategoryEl = document.getElementById('filterCategory');
    filterFromEl = document.getElementById('filterFrom');
    filterToEl = document.getElementById('filterTo');
    filterSearchEl = document.getElementById('filterSearch');
    clearFiltersBtn = document.getElementById('clearFiltersBtn');
    activeFiltersEl = document.getElementById('activeFilters');
    dateRangeErrorEl = document.getElementById('error-dateRange');

    // Debounced search input (300ms)
    const debouncedSearch = debounce(() => {
        triggerFilterChange();
    }, 300);

    // Event listeners
    filterCategoryEl.addEventListener('change', triggerFilterChange);
    filterFromEl.addEventListener('change', triggerFilterChange);
    filterToEl.addEventListener('change', triggerFilterChange);
    filterSearchEl.addEventListener('input', debouncedSearch);
    clearFiltersBtn.addEventListener('click', clearFilters);
}

/**
 * Get current filter values.
 * @returns {Object} { category, from, to, q }
 */
export function getFilters() {
    return {
        category: filterCategoryEl?.value || '',
        from: filterFromEl?.value || '',
        to: filterToEl?.value || '',
        q: filterSearchEl?.value?.trim() || '',
    };
}

/**
 * Set filter values (e.g., from URL params).
 * @param {Object} filters - { category, from, to, q }
 */
export function setFilters(filters) {
    if (filters.category && filterCategoryEl) filterCategoryEl.value = filters.category;
    if (filters.from && filterFromEl) filterFromEl.value = filters.from;
    if (filters.to && filterToEl) filterToEl.value = filters.to;
    if (filters.q && filterSearchEl) filterSearchEl.value = filters.q;
    updateActiveFilterTags();
}

/**
 * Check if any filters are active.
 * @returns {boolean}
 */
export function hasActiveFilters() {
    const filters = getFilters();
    return !!(filters.category || filters.from || filters.to || filters.q);
}

/**
 * Trigger filter change — validate and emit.
 */
function triggerFilterChange() {
    const filters = getFilters();

    // Validate date range
    const rangeError = validateDateRange(filters.from, filters.to);
    if (dateRangeErrorEl) {
        dateRangeErrorEl.textContent = rangeError || '';
    }

    if (rangeError) return; // Don't fire callback with invalid range

    updateActiveFilterTags();

    if (onFilterChangeCallback) {
        // Clean empty values
        const cleanFilters = {};
        if (filters.category) cleanFilters.category = filters.category;
        if (filters.from) cleanFilters.from = filters.from;
        if (filters.to) cleanFilters.to = filters.to;
        if (filters.q) cleanFilters.q = filters.q;

        onFilterChangeCallback(cleanFilters);
    }
}

/**
 * Clear all filters.
 */
function clearFilters() {
    if (filterCategoryEl) filterCategoryEl.value = '';
    if (filterFromEl) filterFromEl.value = '';
    if (filterToEl) filterToEl.value = '';
    if (filterSearchEl) filterSearchEl.value = '';
    if (dateRangeErrorEl) dateRangeErrorEl.textContent = '';

    updateActiveFilterTags();
    triggerFilterChange();
}

/**
 * Update the active filter tags display.
 */
function updateActiveFilterTags() {
    if (!activeFiltersEl) return;

    const filters = getFilters();
    const tags = [];

    if (filters.category) {
        tags.push(createFilterTag('Category', filters.category, () => {
            filterCategoryEl.value = '';
            triggerFilterChange();
        }));
    }
    if (filters.from) {
        tags.push(createFilterTag('From', filters.from, () => {
            filterFromEl.value = '';
            triggerFilterChange();
        }));
    }
    if (filters.to) {
        tags.push(createFilterTag('To', filters.to, () => {
            filterToEl.value = '';
            triggerFilterChange();
        }));
    }
    if (filters.q) {
        tags.push(createFilterTag('Search', `"${filters.q}"`, () => {
            filterSearchEl.value = '';
            triggerFilterChange();
        }));
    }

    activeFiltersEl.innerHTML = '';
    tags.forEach(tag => activeFiltersEl.appendChild(tag));
}

/**
 * Create a filter tag element.
 */
function createFilterTag(label, value, onRemove) {
    const tag = document.createElement('span');
    tag.className = 'filter-tag';
    tag.innerHTML = `
        ${label}: <strong>${escapeHtml(value)}</strong>
        <button class="filter-tag__remove" aria-label="Remove ${label} filter">&times;</button>
    `;
    tag.querySelector('.filter-tag__remove').addEventListener('click', onRemove);
    return tag;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
