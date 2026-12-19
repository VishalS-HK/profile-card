const preferenceKey = "profile-theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;

function readPreference() {
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Some browsers restrict storage when opening local files.
  }
  return null;
}

function currentTheme() {
  return preference ?? (systemTheme.matches ? "dark" : "light");
}

// Set the initial colors before the browser paints the card.
let preference = readPreference();
root.dataset.theme = currentTheme();

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("theme-toggle");

  function render() {
    const theme = currentTheme();
    root.dataset.theme = theme;
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }

  toggle.addEventListener("click", () => {
    preference = currentTheme() === "dark" ? "light" : "dark";
    render();

    try {
      localStorage.setItem(preferenceKey, preference);
    } catch {
      // Keep the user's choice in memory for this visit.
    }
  });

  systemTheme.addEventListener("change", render);
  render();
  toggle.hidden = false;
});
