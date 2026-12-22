(() => {
  const storageKey = "strata-theme-v1";
  const button = document.querySelector("[data-theme-toggle]");
  if (!button) return;
  const applyTheme = (theme) => {
    const dark = theme === "dark";
    document.body.classList.toggle("theme-dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    button.dataset.theme = dark ? "dark" : "light";
  };
  let savedTheme = document.body.dataset.themeDefault || "light";
  try { savedTheme = localStorage.getItem(storageKey) || "light"; } catch (error) { /* use light mode */ }
  applyTheme(savedTheme === "dark" ? "dark" : "light");
  button.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("theme-dark") ? "light" : "dark";
    try { localStorage.setItem(storageKey, nextTheme); } catch (error) { /* keep this session */ }
    applyTheme(nextTheme);
  });
})();
