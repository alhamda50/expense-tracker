/**
 * Client-Side URL Router
 * 
 * Manages filter state in URL query parameters so that
 * filtered views are shareable and bookmarkable.
 */

/**
 * Get current filters from URL query params.
 * @returns {Object} { category, from, to, q }
 */
export function getFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
        category: params.get('category') || '',
        from: params.get('from') || '',
        to: params.get('to') || '',
        q: params.get('q') || '',
    };
}

/**
 * Update URL query params with current filter state.
 * Uses replaceState to avoid polluting browser history.
 * @param {Object} filters - { category, from, to, q }
 */
export function updateUrlWithFilters(filters) {
    const params = new URLSearchParams();

    if (filters.category) params.set('category', filters.category);
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);
    if (filters.q) params.set('q', filters.q);

    const queryString = params.toString();
    const newUrl = queryString
        ? `${window.location.pathname}?${queryString}`
        : window.location.pathname;

    window.history.replaceState(null, '', newUrl);
}

/**
 * Check if URL has any filter params.
 * @returns {boolean}
 */
export function hasUrlFilters() {
    const filters = getFiltersFromUrl();
    return !!(filters.category || filters.from || filters.to || filters.q);
}
