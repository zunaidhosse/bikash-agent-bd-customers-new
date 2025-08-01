/**
 * Shows a toast notification.
 * @param {string} message The message to display.
 * @param {('success'|'error'|'info')} type The type of toast.
 * @param {number} duration Duration in milliseconds.
 */
export function showToast(message, type = 'info', duration = 4500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    // A unique timer ID for this specific toast
    let timerId = null;

    const removeToast = () => {
        // Add a class to trigger the fade-out animation
        toast.style.animation = 'fadeOut 0.5s forwards';
        // Then remove the element from the DOM after the animation completes
        toast.addEventListener('animationend', () => {
            if (toast.parentNode === container) {
                 container.removeChild(toast);
            }
        });
        clearTimeout(timerId); // Clear the timer
    };

    container.appendChild(toast);

    // Set a timeout to remove the toast
    timerId = setTimeout(removeToast, duration);
}