/**
 * Empty State Component
 * Renders friendly empty state messages with CTA buttons.
 */

/**
 * Render an empty state message.
 * @param {string} type - 'no-expenses' | 'no-results' | 'error'
 * @returns {string} HTML string
 */
export function renderEmptyState(type) {
    const states = {
        'no-expenses': {
            icon: '💰',
            title: 'No expenses yet',
            message: 'Start tracking your spending by adding your first expense above.',
            action: '<button class="btn btn--primary" id="emptyStateAddBtn">Add Expense</button>',
        },
        'no-results': {
            icon: '🔍',
            title: 'No matching expenses',
            message: 'Try adjusting your filters or search query to find what you\'re looking for.',
        },
        'error': {
            icon: '⚠️',
            title: 'Something went wrong',
            message: 'We couldn\'t load your expenses. Please try refreshing the page.',
        },
        'summary-empty': {
            icon: '📊',
            title: 'No spending this month',
            message: 'Add expenses to see your monthly summary.',
        },
    };

    const state = states[type] || states['no-expenses'];

    return `
        <div class="empty-state">
            <div class="empty-state__icon">${state.icon}</div>
            <h3 class="empty-state__title">${state.title}</h3>
            <p class="empty-state__message">${state.message}</p>
            ${state.action ? `<div class="empty-state__action">${state.action}</div>` : ''}
        </div>
    `;
}
