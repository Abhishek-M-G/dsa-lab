/**
 * Theme Manager
 * Handles dark/light theme switching with localStorage persistence
 */

class ThemeManager {
    constructor() {
        this.theme = this.getStoredTheme() || 'light';
        this.init();
    }

    init() {
        // Apply stored theme
        this.applyTheme(this.theme);

        // Create and add toggle button
        this.createToggleButton();
    }

    getStoredTheme() {
        return localStorage.getItem('theme');
    }

    saveTheme(theme) {
        localStorage.setItem('theme', theme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.theme = theme;
        this.saveTheme(theme);
        this.updateToggleIcon();
    }

    toggleTheme() {
        const newTheme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
    }

    createToggleButton() {
        // Check if button already exists
        if (document.getElementById('themeToggle')) return;

        const button = document.createElement('button');
        button.id = 'themeToggle';
        button.className = 'theme-toggle';
        button.setAttribute('aria-label', 'Toggle theme');
        button.innerHTML = this.theme === 'light' ? '🌙' : '☀️';

        button.addEventListener('click', () => this.toggleTheme());

        document.body.appendChild(button);
    }

    updateToggleIcon() {
        const button = document.getElementById('themeToggle');
        if (button) {
            button.innerHTML = this.theme === 'light' ? '🌙' : '☀️';
        }
    }
}

// Initialize theme manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.themeManager = new ThemeManager();
    });
} else {
    window.themeManager = new ThemeManager();
}
