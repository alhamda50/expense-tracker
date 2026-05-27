/**
 * Spinner Component
 * Shows/hides the loading overlay during async operations.
 */

let overlayEl = null;
let activeCount = 0;

function getOverlay() {
    if (!overlayEl) {
        overlayEl = document.getElementById('loadingOverlay');
    }
    return overlayEl;
}

/**
 * Show the loading overlay.
 */
export function showLoading() {
    activeCount++;
    const overlay = getOverlay();
    if (overlay) {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
    }
}

/**
 * Hide the loading overlay.
 */
export function hideLoading() {
    activeCount = Math.max(0, activeCount - 1);
    if (activeCount === 0) {
        const overlay = getOverlay();
        if (overlay) {
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
        }
    }
}
