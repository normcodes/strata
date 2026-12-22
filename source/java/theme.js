(() => {
  const storageKey = "strata-theme-v1";
  const button = document.querySelector("[data-theme-toggle]");
  const applyTheme = (theme) => {
    const dark = theme === "dark";
    document.body.classList.toggle("theme-dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document.querySelectorAll("[data-theme-toggle]").forEach((control) => {
      control.setAttribute("aria-pressed", String(dark));
      control.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      control.title = dark ? "Switch to light mode" : "Switch to dark mode";
      control.dataset.theme = dark ? "dark" : "light";
    });
  };
  let savedTheme = document.body.dataset.themeDefault || "light";
  try { savedTheme = localStorage.getItem(storageKey) || savedTheme; } catch (error) { /* use the page default */ }
  applyTheme(savedTheme === "dark" ? "dark" : "light");
  document.querySelectorAll("[data-theme-toggle]").forEach((control) => control.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("theme-dark") ? "light" : "dark";
    try { localStorage.setItem(storageKey, nextTheme); } catch (error) { /* keep this session */ }
    applyTheme(nextTheme);
  }));
  const locations = [{ code: "US", name: "United States" }, { code: "CA", name: "Canada" }, { code: "GB", name: "United Kingdom" }];
  const languages = [{ code: "EN", name: "English" }, { code: "ES", name: "Español" }, { code: "FR", name: "Français" }];
  const readChoice = (key, values) => {
    try { return localStorage.getItem(key) || values[0].code; } catch (error) { return values[0].code; }
  };
  const applyChoice = (key, values, labelSelector, controls) => {
    const current = readChoice(key, values);
    const choice = values.find((entry) => entry.code === current) || values[0];
    document.documentElement.dataset[key === "strata-location" ? "location" : "language"] = choice.code;
    controls.forEach((control) => {
      const label = control.querySelector(labelSelector);
      if (label) label.textContent = choice.code;
      control.setAttribute("aria-label", `${key === "strata-location" ? "Location" : "Language"}: ${choice.name}`);
      control.title = choice.name;
    });
  };
  const cycleChoice = (key, values, labelSelector, controls) => {
    const current = readChoice(key, values);
    const next = values[(values.findIndex((entry) => entry.code === current) + 1) % values.length];
    try { localStorage.setItem(key, next.code); } catch (error) { /* keep this session */ }
    applyChoice(key, values, labelSelector, controls);
    const kind = key === "strata-location" ? "location" : "language";
    window.dispatchEvent(new CustomEvent(`strata-${kind}-change`, { detail: next }));
    window.dispatchEvent(new CustomEvent(`strata-${kind}-changed`, { detail: next }));
  };
  const locationControls = [...document.querySelectorAll("[data-location-toggle]")];
  const languageControls = [...document.querySelectorAll("[data-language-toggle]")];
  applyChoice("strata-location", locations, "[data-location-label]", locationControls);
  applyChoice("strata-language", languages, "[data-language-label]", languageControls);
  locationControls.forEach((control) => control.addEventListener("click", () => cycleChoice("strata-location", locations, "[data-location-label]", locationControls)));
  languageControls.forEach((control) => control.addEventListener("click", () => cycleChoice("strata-language", languages, "[data-language-label]", languageControls)));
})();
