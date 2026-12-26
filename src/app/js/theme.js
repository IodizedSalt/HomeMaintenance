(function () {
    const THEME_KEY = "theme";
    const html = document.documentElement;

    // Apply saved theme, default to dark
    function applyTheme(theme) {
        html.setAttribute("data-bs-theme", theme);
        localStorage.setItem(THEME_KEY, theme);

        updateToggleIcon(theme);
    }

    // Update moon/sun icon
    function updateToggleIcon(theme) {
        const toggle = document.getElementById("theme-toggle");
    
        if (!toggle) return;
    
        toggle.innerHTML = theme === "dark"
            ? '<i class="bi bi-moon"></i>'
            : '<i class="bi bi-sun"></i>';
    
        toggle.setAttribute(
            "aria-label",
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );
    }

    // Initialize theme before page interaction
    const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
    html.setAttribute("data-bs-theme", savedTheme);

    // Initialize toggle when DOM is ready
    document.addEventListener("DOMContentLoaded", function () {
        updateToggleIcon(html.getAttribute("data-bs-theme"));

        const toggle = document.getElementById("theme-toggle");

        if (toggle) {
            toggle.addEventListener("click", function () {
                const currentTheme = html.getAttribute("data-bs-theme");
                const newTheme = currentTheme === "dark" ? "light" : "dark";

                applyTheme(newTheme);
            });
        }
    });
})();