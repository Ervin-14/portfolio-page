/* Farbschema (hell/dunkel)
 * Wird im <head> geladen, damit das gespeicherte Schema vor dem ersten Zeichnen gilt.
 * Reihenfolge: gespeicherte Wahl → Einstellung des Betriebssystems → hell.
 */
(function () {
  const STORAGE_KEY = "theme";
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null; // z. B. wenn der Speicher blockiert ist
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const toggle = document.querySelector(".theme-toggle");
    if (toggle) {
      const isDark = theme === "dark";
      toggle.setAttribute("aria-pressed", String(isDark));
    }
  }

  applyTheme(storedTheme() || (prefersDark.matches ? "dark" : "light"));

  // Folgt dem Betriebssystem, solange keine eigene Wahl gespeichert ist
  prefersDark.addEventListener("change", (event) => {
    if (!storedTheme()) applyTheme(event.matches ? "dark" : "light");
  });

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".theme-toggle");
    applyTheme(root.dataset.theme);
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* Wahl gilt dann nur für diesen Besuch */
      }
    });
  });
})();
