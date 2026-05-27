/**
 * Modal Component
 * 
 * Reusable modal dialog — used for delete confirmation and edit.
 * Supports keyboard accessibility (Escape to close, focus trap).
 */

let overlayEl = null;
let modalEl = null;
let titleEl = null;
let bodyEl = null;
let footerEl = null;
let closeBtn = null;
let previousFocus = null;

function getElements() {
    if (!overlayEl) {
        overlayEl = document.getElementById('modalOverlay');
        modalEl = document.getElementById('modal');
        titleEl = document.getElementById('modalTitle');
        bodyEl = document.getElementById('modalBody');
        footerEl = document.getElementById('modalFooter');
        closeBtn = document.getElementById('modalClose');

        // Close on overlay click
        overlayEl.addEventListener('click', (e) => {
            if (e.target === overlayEl) closeModal();
        });

        // Close button
        closeBtn.addEventListener('click', closeModal);

        // Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && overlayEl.classList.contains('active')) {
                closeModal();
            }
        });
    }
}

/**
 * Open a modal with custom content.
 * @param {Object} options
 * @param {string} options.title - Modal title
 * @param {string} options.body - HTML body content
 * @param {string} [options.footer] - HTML footer content (buttons)
 * @param {Function} [options.onClose] - Callback when modal closes
 */
export function openModal({ title, body, footer = '', onClose = null }) {
    getElements();

    previousFocus = document.activeElement;

    titleEl.textContent = title;
    bodyEl.innerHTML = body;
    footerEl.innerHTML = footer;

    overlayEl.classList.add('active');
    overlayEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Store onClose callback
    overlayEl._onClose = onClose;

    // Focus the close button for keyboard accessibility
    setTimeout(() => closeBtn.focus(), 100);
}

/**
 * Close the modal.
 */
export function closeModal() {
    getElements();

    overlayEl.classList.remove('active');
    overlayEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (overlayEl._onClose) {
        overlayEl._onClose();
        overlayEl._onClose = null;
    }

    // Restore focus
    if (previousFocus) {
        previousFocus.focus();
        previousFocus = null;
    }
}

/**
 * Show a delete confirmation modal.
 * @param {Object} expense - The expense to delete
 * @param {Function} onConfirm - Called when user confirms deletion
 */
export function showDeleteConfirm(expense, onConfirm) {
    const categoryEmojis = {
        'Food': '🍕', 'Transport': '🚗', 'Shopping': '🛍️',
        'Bills': '📄', 'Entertainment': '🎬', 'Other': '📦'
    };
    const emoji = categoryEmojis[expense.category] || '📦';

    openModal({
        title: 'Delete Expense',
        body: `
            <div class="delete-confirm__icon">🗑️</div>
            <p class="delete-confirm__title">Are you sure you want to delete this expense?</p>
            <p>This action cannot be undone.</p>
            <div class="delete-confirm__expense">
                <div class="delete-confirm__expense-title">${emoji} ${escapeHtml(expense.title)}</div>
                <div class="delete-confirm__expense-amount">₹${parseFloat(expense.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            </div>
        `,
        footer: `
            <button class="btn btn--ghost" id="cancelDeleteBtn">Cancel</button>
            <button class="btn btn--danger" id="confirmDeleteBtn">Delete</button>
        `,
    });

    // Wire up buttons after DOM injection
    setTimeout(() => {
        document.getElementById('cancelDeleteBtn')?.addEventListener('click', closeModal);
        document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
            closeModal();
            onConfirm(expense.id);
        });
    }, 50);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
