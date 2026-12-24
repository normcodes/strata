(() => {
  const start = () => {
    const storageKeys = ["theme", "strata-theme-v1"];
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const readStored = () => {
      try { return storageKeys.map((key) => localStorage.getItem(key)).find(Boolean); } catch (error) { return null; }
    };
    const saveTheme = (mode) => { try { storageKeys.forEach((key) => localStorage.setItem(key, mode)); } catch (error) {} };
    let theme = readStored() === "dark" || readStored() === "light" ? readStored() : (document.body.dataset.themeDefault || (prefersDark ? "dark" : "light"));
    const refreshIcons = () => window.lucide?.createIcons?.();
    const setTheme = (mode, persist = true) => {
      theme = mode === "dark" ? "dark" : "light";
      if (persist) saveTheme(theme);
      document.body.classList.toggle("theme-dark", theme === "dark");
      document.body.classList.toggle("dark-theme", theme === "dark");
      document.documentElement.classList.toggle("dark-theme", theme === "dark");
      document.documentElement.style.colorScheme = theme;
      document.documentElement.dataset.theme = theme;
      document.querySelectorAll("[data-theme-toggle]").forEach((control) => {
        control.dataset.theme = theme;
        control.setAttribute("aria-pressed", String(theme === "dark"));
        control.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
        control.title = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
        const iconHost = control.querySelector("[data-theme-icon]");
        if (iconHost) iconHost.innerHTML = `<i data-lucide="${theme === "dark" ? "sun" : "moon"}" aria-hidden="true"></i>`;
      });
      refreshIcons();
    };
    const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
    setTheme(theme, false);

    const locations = [{ code: "US", name: "United States" }, { code: "CA", name: "Canada" }, { code: "GB", name: "United Kingdom" }];
    const languages = [{ code: "EN", name: "English", htmlLang: "en" }, { code: "ES", name: "Español", htmlLang: "es" }, { code: "FR", name: "Français", htmlLang: "fr" }];
    const readChoice = (key, values) => { try { return localStorage.getItem(key) || values[0].code; } catch (error) { return values[0].code; } };
    const applyChoice = (key, values, labelSelector, controls) => {
      const isLanguage = key === "strata-language";
      const choice = values.find((entry) => entry.code === readChoice(key, values)) || values[0];
      document.documentElement.dataset[isLanguage ? "language" : "location"] = choice.code;
      if (isLanguage) document.documentElement.lang = choice.htmlLang;
      controls.forEach((control) => {
        const label = control.querySelector(labelSelector);
        if (label) label.textContent = choice.code;
        control.dataset.currentChoice = choice.code;
        control.setAttribute("aria-label", `${isLanguage ? "Language" : "Location"}: ${choice.name}`);
        control.title = `${choice.name} — click to change`;
      });
    };
    const cycleChoice = (key, values, labelSelector, controls) => {
      const current = readChoice(key, values);
      const next = values[(values.findIndex((entry) => entry.code === current) + 1) % values.length];
      try { localStorage.setItem(key, next.code); } catch (error) {}
      applyChoice(key, values, labelSelector, controls);
      const kind = key === "strata-location" ? "location" : "language";
      window.dispatchEvent(new CustomEvent(`strata-${kind}-change`, { detail: next }));
    };
    const locationControls = [...document.querySelectorAll("[data-location-toggle]")];
    const languageControls = [...document.querySelectorAll("[data-language-toggle]")];
    applyChoice("strata-location", locations, "[data-location-label]", locationControls);
    applyChoice("strata-language", languages, "[data-language-label]", languageControls);
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-theme-toggle]")) { event.preventDefault(); toggleTheme(); return; }
      if (event.target.closest("[data-location-toggle]")) { event.preventDefault(); cycleChoice("strata-location", locations, "[data-location-label]", locationControls); return; }
      if (event.target.closest("[data-language-toggle]")) { event.preventDefault(); cycleChoice("strata-language", languages, "[data-language-label]", languageControls); }
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true }); else start();
})();
