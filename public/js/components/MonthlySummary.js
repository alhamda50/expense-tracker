/**
 * Monthly Summary Component
 * 
 * Displays current month's total spending and category breakdown
 * with animated progress bars.
 */

import { formatCurrency } from '../utils/formatCurrency.js';
import { renderEmptyState } from './EmptyState.js';

const CATEGORY_COLORS = {
    'Food': 'var(--cat-food)',
    'Transport': 'var(--cat-transport)',
    'Shopping': 'var(--cat-shopping)',
    'Bills': 'var(--cat-bills)',
    'Entertainment': 'var(--cat-entertainment)',
    'Other': 'var(--cat-other)',
};

const CATEGORY_EMOJIS = {
    'Food': '🍕', 'Transport': '🚗', 'Shopping': '🛍️',
    'Bills': '📄', 'Entertainment': '🎬', 'Other': '📦',
};

let summaryBodyEl = null;
let summaryMonthPickerEl = null;

/**
 * Initialize the monthly summary component.
 * @param {Function} onMonthChange
 */
export function initMonthlySummary(onMonthChange) {
    summaryBodyEl = document.getElementById('summaryBody');
    summaryMonthPickerEl = document.getElementById('summaryMonthPicker');

    if (summaryMonthPickerEl && onMonthChange) {
        summaryMonthPickerEl.addEventListener('change', (e) => {
            if (e.target.value) {
                onMonthChange(e.target.value);
            }
        });
    }
}

/**
 * Render the monthly summary data.
 * @param {Object} summary - { month, total_spent, category_breakdown, expense_count }
 */
export function renderSummary(summary) {
    if (!summaryBodyEl) return;

    if (summaryMonthPickerEl) {
        summaryMonthPickerEl.value = summary.month;
    }

    if (parseFloat(summary.total_spent) === 0 || summary.expense_count === 0) {
        summaryBodyEl.innerHTML = renderEmptyState('summary-empty');
        return;
    }

    const breakdownHtml = summary.category_breakdown.map((item, index) => `
        <div class="breakdown-item" style="animation: slideUp 300ms ease ${index * 80}ms both">
            <div class="breakdown-item__header">
                <span class="breakdown-item__category">
                    <span class="breakdown-item__dot" style="background: ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}"></span>
                    ${CATEGORY_EMOJIS[item.category] || ''} ${item.category}
                </span>
                <span class="breakdown-item__amount">${formatCurrency(item.total)}</span>
            </div>
            <div class="breakdown-item__bar">
                <div class="breakdown-item__fill" 
                     data-percentage="${item.percentage}"
                     style="background: ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other}"></div>
            </div>
            <div class="breakdown-item__info">
                <span>${item.count} expense${item.count !== 1 ? 's' : ''}</span>
                <span>${item.percentage}%</span>
            </div>
        </div>
    `).join('');

    summaryBodyEl.innerHTML = `
        <div class="summary-total">
            <div class="summary-total__label">Total Spent</div>
            <div class="summary-total__amount">${formatCurrency(summary.total_spent)}</div>
            <div class="summary-total__count">${summary.expense_count} expense${summary.expense_count !== 1 ? 's' : ''} this month</div>
        </div>
        <div class="summary-breakdown">
            ${breakdownHtml}
        </div>
    `;

    // Animate bars after render
    requestAnimationFrame(() => {
        setTimeout(() => {
            const fills = summaryBodyEl.querySelectorAll('.breakdown-item__fill');
            fills.forEach(fill => {
                const pct = fill.dataset.percentage;
                fill.style.width = `${pct}%`;
            });
        }, 100);
    });
}

/**
 * Show loading skeleton.
 */
export function showSummaryLoading() {
    if (!summaryBodyEl) return;
    summaryBodyEl.innerHTML = `
        <div class="summary-skeleton">
            <div class="skeleton skeleton--lg"></div>
            <div class="skeleton skeleton--md"></div>
            <div class="skeleton skeleton--md"></div>
            <div class="skeleton skeleton--sm"></div>
        </div>
    `;
}
