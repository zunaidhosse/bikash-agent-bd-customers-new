import { ui } from './ui.js';

// This file handles theme management (light/dark mode).

/**
 * Applies the selected theme to the document and saves it to localStorage.
 * @param {string} theme - The theme to apply ('light' or 'dark').
 */
export function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tk_theme', theme);
    if (ui.themeToggle) {
        ui.themeToggle.checked = theme === 'dark';
    }
}

/**
 * Handles the theme toggle switch change event.
 */
export function handleThemeToggle() {
    const newTheme = ui.themeToggle.checked ? 'dark' : 'light';
    applyTheme(newTheme);
}

/**
 * Initializes the theme based on the value saved in localStorage.
 */
export function initTheme() {
    const savedTheme = localStorage.getItem('tk_theme') || 'light';
    applyTheme(savedTheme);
}