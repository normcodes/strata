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
  const locations = [{ code: "US", name: "United States" }, { code: "CA", name: "Canada" }, { code: "GB", name: "United Kingdom" }];
  const languages = [{ code: "EN", name: "English" }, { code: "ES", name: "Español" }, { code: "FR", name: "Français" }];
  const cycleChoice = (key, values, labelSelector) => {
    const current = localStorage.getItem(key) || values[0].code;
    const next = values[(values.findIndex((entry) => entry.code === current) + 1) % values.length];
    localStorage.setItem(key, next.code);
    document.querySelectorAll(labelSelector).forEach((label) => { label.textContent = next.code; label.closest("button")?.setAttribute("aria-label", `${key === "strata-location" ? "Location" : "Language"}: ${next.name}`); });
  };
  document.querySelectorAll("[data-location-toggle]").forEach((control) => control.addEventListener("click", () => cycleChoice("strata-location", locations, "[data-location-label]")));
  document.querySelectorAll("[data-language-toggle]").forEach((control) => control.addEventListener("click", () => cycleChoice("strata-language", languages, "[data-language-label]")));
})();
