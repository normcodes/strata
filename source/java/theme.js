(() => {
  const themeStorageKey = "strata-theme-v1";
  const prefersDarkScheme = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const defaultTheme = document.body.dataset.themeDefault || (prefersDarkScheme ? "dark" : "light");
  let theme = defaultTheme;

  try { theme = localStorage.getItem(themeStorageKey) || defaultTheme; } catch (error) { /* use the system preference */ }

  const setTheme = (mode) => {
    theme = mode === "dark" ? "dark" : "light";
    document.body.classList.toggle("theme-dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach((control) => {
      control.dataset.theme = theme;
      control.setAttribute("aria-pressed", String(theme === "dark"));
      control.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      control.title = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      if (control.matches("input")) control.checked = theme === "dark";
    });
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    try { localStorage.setItem(themeStorageKey, nextTheme); } catch (error) { /* keep this session */ }
    setTheme(nextTheme);
  };

  setTheme(theme);
  document.querySelectorAll("[data-theme-toggle]").forEach((control) => control.addEventListener("click", toggleTheme));

  const locations = [{ code: "US", name: "United States" }, { code: "CA", name: "Canada" }, { code: "GB", name: "United Kingdom" }];
  const languages = [{ code: "EN", name: "English", htmlLang: "en" }, { code: "ES", name: "Español", htmlLang: "es" }, { code: "FR", name: "Français", htmlLang: "fr" }];
  const readChoice = (key, values) => {
    try { return localStorage.getItem(key) || values[0].code; } catch (error) { return values[0].code; }
  };
  const applyChoice = (key, values, labelSelector, controls, announce = false) => {
    const current = readChoice(key, values);
    const choice = values.find((entry) => entry.code === current) || values[0];
    const isLanguage = key === "strata-language";
    document.documentElement.dataset[isLanguage ? "language" : "location"] = choice.code;
    if (isLanguage) document.documentElement.lang = choice.htmlLang;
    controls.forEach((control) => {
      const label = control.querySelector(labelSelector);
      if (label) label.textContent = choice.code;
      control.setAttribute("aria-label", `${isLanguage ? "Language" : "Location"}: ${choice.name}`);
      control.title = `${choice.name}${isLanguage ? " — click to change" : " — click to change"}`;
      control.dataset.currentChoice = choice.code;
      if (announce) {
        control.classList.remove("is-changed");
        window.requestAnimationFrame(() => control.classList.add("is-changed"));
        window.setTimeout(() => control.classList.remove("is-changed"), 500);
      }
    });
    return choice;
  };
  const cycleChoice = (key, values, labelSelector, controls) => {
    const current = readChoice(key, values);
    const next = values[(values.findIndex((entry) => entry.code === current) + 1) % values.length];
    try { localStorage.setItem(key, next.code); } catch (error) { /* keep this session */ }
    applyChoice(key, values, labelSelector, controls, true);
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
