/**
 * Toast Notification Component
 * 
 * Auto-dismissing toast notifications with icons.
 * Types: success, error, info, warning
 */

const ICONS = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️',
};

const AUTO_DISMISS_MS = 4000;

let toastContainer = null;

function getContainer() {
    if (!toastContainer) {
        toastContainer = document.getElementById('toastContainer');
    }
    return toastContainer;
}

/**
 * Show a toast notification.
 * @param {string} type - 'success' | 'error' | 'info' | 'warning'
 * @param {string} title - Toast title
 * @param {string} [message] - Optional details
 */
export function showToast(type, title, message = '') {
    const container = getContainer();
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
        <span class="toast__icon">${ICONS[type] || ICONS.info}</span>
        <div class="toast__content">
            <div class="toast__title">${escapeHtml(title)}</div>
            ${message ? `<div class="toast__message">${escapeHtml(message)}</div>` : ''}
        </div>
        <button class="toast__close" aria-label="Dismiss">&times;</button>
    `;

    // Close button handler
    const closeBtn = toast.querySelector('.toast__close');
    closeBtn.addEventListener('click', () => dismissToast(toast));

    container.appendChild(toast);

    // Auto dismiss
    const timerId = setTimeout(() => dismissToast(toast), AUTO_DISMISS_MS);
    toast._timerId = timerId;
}

function dismissToast(toast) {
    if (toast._dismissed) return;
    toast._dismissed = true;

    clearTimeout(toast._timerId);
    toast.classList.add('hiding');

    toast.addEventListener('animationend', () => {
        toast.remove();
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
