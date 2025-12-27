/**
 * OpinionAxis - Theme Manager
 * Dark/Light Theme Toggle with System Preference Detection
 */

const Theme = {
    // Theme state
    current: 'dark',

    // Theme configurations
    themes: {
        dark: {
            name: 'Dark',
            icon: '🌙',
            class: 'theme-dark'
        },
        light: {
            name: 'Light',
            icon: '☀️',
            class: 'theme-light'
        }
    },

    /**
     * Initialize theme system
     */
    init() {
        // Check saved preference
        const saved = localStorage.getItem('opinioniq-theme');

        if (saved && this.themes[saved]) {
            this.current = saved;
        } else {
            // Check system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.current = prefersDark ? 'dark' : 'dark'; // Default to dark for crypto app
        }

        this.apply(this.current);
        this.initToggle();
        this.watchSystemChanges();
    },

    /**
     * Apply theme
     */
    apply(theme) {
        const html = document.documentElement;

        // Remove all theme classes
        Object.values(this.themes).forEach(t => {
            html.classList.remove(t.class);
        });

        // Add new theme class
        html.classList.add(this.themes[theme].class);
        html.setAttribute('data-theme', theme);

        this.current = theme;
        localStorage.setItem('opinioniq-theme', theme);

        // Update toggle button
        this.updateToggleButton();

        // Dispatch event
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
    },

    /**
     * Toggle between themes
     */
    toggle() {
        const newTheme = this.current === 'dark' ? 'light' : 'dark';
        this.apply(newTheme);

        Utils.showToast(`Switched to ${this.themes[newTheme].name} mode`, 'info');
    },

    /**
     * Initialize toggle button
     */
    initToggle() {
        const toggle = document.getElementById('theme-toggle');
        if (toggle) {
            toggle.addEventListener('click', () => this.toggle());
        }
    },

    /**
     * Update toggle button appearance
     */
    updateToggleButton() {
        const toggle = document.getElementById('theme-toggle');
        const icon = toggle?.querySelector('.theme-icon');

        if (icon) {
            icon.innerHTML = this.current === 'dark'
                ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
           </svg>`
                : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
           </svg>`;
        }
    },

    /**
     * Watch for system theme changes
     */
    watchSystemChanges() {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            // Only auto-switch if user hasn't explicitly set preference
            if (!localStorage.getItem('opinioniq-theme')) {
                this.apply(e.matches ? 'dark' : 'light');
            }
        });
    },

    /**
     * Get current theme
     */
    get() {
        return this.current;
    },

    /**
     * Check if dark mode
     */
    isDark() {
        return this.current === 'dark';
    }
};

// Auto-initialize on load
document.addEventListener('DOMContentLoaded', () => {
    Theme.init();
});

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Theme;
}
