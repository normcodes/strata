(() => {
  const navigation = document.querySelector("#primary-navigation");
  if (!navigation) return;

  const touchLayout = window.matchMedia("(max-width: 980px)");
  const dropdownItems = [...navigation.querySelectorAll(".nav-item--dropdown")];
  const closeTimers = new WeakMap();

  const cancelClose = (item) => {
    const timer = closeTimers.get(item);
    if (timer) window.clearTimeout(timer);
    closeTimers.delete(item);
  };

  const closeAfterLeaving = (item) => {
    cancelClose(item);
    closeTimers.set(item, window.setTimeout(() => {
      if (!item.matches(":hover") && !item.contains(document.activeElement)) setDropdownOpen(item, false);
    }, 180));
  };

  const setDropdownOpen = (item, open) => {
    item.classList.toggle("is-open", open);
    item.querySelector(".nav-trigger")?.setAttribute("aria-expanded", String(open));
  };

  const closeDropdowns = (except = null) => {
    dropdownItems.forEach((item) => {
      if (item !== except) {
        cancelClose(item);
        setDropdownOpen(item, false);
      }
    });
  };

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".nav-trigger");

    item.addEventListener("pointerenter", () => {
      cancelClose(item);
      if (!touchLayout.matches) {
        closeDropdowns(item);
        setDropdownOpen(item, true);
      }
    });

    item.addEventListener("pointerleave", () => {
      if (!touchLayout.matches) closeAfterLeaving(item);
    });

    item.addEventListener("focusin", () => {
      if (!touchLayout.matches) {
        closeDropdowns(item);
        setDropdownOpen(item, true);
      }
    });

    item.addEventListener("focusout", (event) => {
      if (!item.contains(event.relatedTarget)) closeAfterLeaving(item);
    });

    trigger.addEventListener("click", () => {
      if (!touchLayout.matches) return;
      const shouldOpen = !item.classList.contains("is-open");
      closeDropdowns(item);
      setDropdownOpen(item, shouldOpen);
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".site-header")) closeDropdowns();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openItem = dropdownItems.find((item) => item.classList.contains("is-open"));
    if (openItem) {
      setDropdownOpen(openItem, false);
      openItem.querySelector(".nav-trigger")?.focus();
    }
  });
})();
