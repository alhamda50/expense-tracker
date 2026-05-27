/**
 * Debounce Utility
 * Delays function execution until after wait milliseconds 
 * have elapsed since the last invocation.
 */
export function debounce(func, wait = 300) {
    let timeoutId = null;

    const debounced = (...args) => {
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
            func.apply(null, args);
            timeoutId = null;
        }, wait);
    };

    debounced.cancel = () => {
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }
    };

    return debounced;
}
