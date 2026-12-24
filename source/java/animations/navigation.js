(() => {
  window.lucide?.createIcons();
  const basePath = document.body.dataset.basePath || "./";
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

    trigger.addEventListener("pointerenter", () => {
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

    trigger.addEventListener("click", (event) => {
      if (trigger.matches("a[href$='shop/']")) event.preventDefault();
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

  const itemsGrid = document.querySelector("[data-items-grid]");
  if (itemsGrid) {
    const loadJson = (path) => fetch(path).then((response) => {
      if (!response.ok) throw new Error(`Unable to load ${path}`);
      return response.json();
    });
    const loadFilaments = async () => {
      const fallback = loadJson(`${basePath}config/filaments.json?v=filament-fallback-4`).then((settings) => settings.filaments || []);
      for (let attempt = 0; attempt < 20; attempt += 1) {
        if (window.strataSupabaseClient) {
          const { data, error } = await window.strataSupabaseClient.from("filaments").select("color, hex, status, material, surcharge, restock_eta, restock_interval_days").order("id", { ascending: true }).limit(100);
          if (!error && data?.length) return data;
        }
        await new Promise((resolve) => window.setTimeout(resolve, 100));
      }
      return fallback;
    };
    Promise.all([loadJson(itemsGrid.dataset.itemsSettings), loadFilaments()])
      .then(([settings, filaments]) => {
        const items = Array.isArray(settings.items) ? settings.items : [];
        itemsGrid.replaceChildren(...items.map((item) => {
          const card = document.createElement("article");
          card.className = "item-card";
          card.dataset.price = String(item.price ?? "");
          card.dataset.size = item.size || "medium";
          const itemImages = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
          const hasGallery = itemImages.length > 1;
          card.innerHTML = `<div class="item-image${hasGallery ? " item-image--carousel" : ""}"><div class="item-image-track"></div>${hasGallery ? '<button class="item-arrow item-arrow--prev" type="button" aria-label="Previous item image"><i data-lucide="chevron-left" aria-hidden="true"></i></button><button class="item-arrow item-arrow--next" type="button" aria-label="Next item image"><i data-lucide="chevron-right" aria-hidden="true"></i></button><div class="item-image-dots" role="tablist" aria-label="Item images"></div>' : ""}</div><div class="item-details"><h3></h3><p></p><div class="item-buy"><button class="configure-button" type="button" aria-expanded="false">Choose options</button></div><div class="product-options-menu" hidden><div class="filament-picker"><span class="filament-picker-label">Color</span><div class="filament-choices" role="radiogroup" aria-label="Available colors"></div></div><label class="option-field">Finish<select data-finish><option>Standard</option><option>Silk</option><option>Matte</option></select></label><label class="option-field">Quantity<input data-quantity type="number" min="1" value="1"></label><button class="cart-button" type="button">Add to cart</button></div></div>`;
          const imageTrack = card.querySelector(".item-image-track");
          itemImages.forEach((imageName, imageIndex) => {
            const image = document.createElement("img");
            image.src = `${basePath}assets/images/${encodeURIComponent(imageName)}`;
            image.alt = item.text || "Printed item";
            image.title = item.text || "Printed item";
            image.className = imageIndex === 0 ? "is-active" : "";
            imageTrack.append(image);
          });
          if (hasGallery) {
            const gallery = card.querySelector(".item-image--carousel");
            const galleryImages = [...gallery.querySelectorAll(".item-image-track img")];
            const galleryDots = gallery.querySelector(".item-image-dots");
            let galleryIndex = 0;
            const showGalleryImage = (nextIndex, direction = 1) => {
              const target = (nextIndex + galleryImages.length) % galleryImages.length;
              if (target === galleryIndex) return;
              const current = galleryImages[galleryIndex];
              const next = galleryImages[target];
              next.classList.add(direction > 0 ? "is-entering-right" : "is-entering-left");
              next.offsetWidth;
              current.classList.add(direction > 0 ? "is-leaving-left" : "is-leaving-right");
              next.classList.remove("is-entering-right", "is-entering-left");
              next.classList.add("is-active");
              window.setTimeout(() => current.classList.remove("is-active", "is-leaving-left", "is-leaving-right"), 650);
              galleryIndex = target;
              galleryDots.querySelectorAll("button").forEach((dot, index) => dot.classList.toggle("is-active", index === galleryIndex));
            };
            itemImages.forEach((_, imageIndex) => {
              const dot = document.createElement("button");
              dot.type = "button";
              dot.className = imageIndex === 0 ? "is-active" : "";
              dot.ariaLabel = `Show item image ${imageIndex + 1}`;
              dot.addEventListener("click", () => showGalleryImage(imageIndex, imageIndex >= galleryIndex ? 1 : -1));
              galleryDots.append(dot);
            });
            gallery.querySelector(".item-arrow--prev").addEventListener("click", () => showGalleryImage(galleryIndex - 1, -1));
            gallery.querySelector(".item-arrow--next").addEventListener("click", () => showGalleryImage(galleryIndex + 1, 1));
            window.setInterval(() => showGalleryImage(galleryIndex + 1, 1), 5000);
          }
          card.querySelector("h3").textContent = item.text || "Printed item";
          card.querySelector("p").textContent = [item.description || "Made to order by Strata.", item.quantityLabel].filter(Boolean).join(" · ");
          const choices = card.querySelector(".filament-choices");
          const firstAvailable = filaments.findIndex((filament) => filament.status === "inStock");
          filaments.slice(0, 4).forEach((filament, filamentIndex) => {
            const choice = document.createElement("button");
            const inStock = filament.status === "inStock";
            const selected = inStock && filamentIndex === firstAvailable;
            choice.className = `filament-choice${selected ? " is-selected" : ""}${inStock ? "" : " is-out-of-stock"}`;
            choice.type = "button";
            choice.setAttribute("role", "radio");
            choice.setAttribute("aria-label", `${filament.color} — ${filament.status}`);
            choice.setAttribute("aria-checked", String(selected));
            choice.title = `${filament.color} — ${filament.status}`;
            choice.style.setProperty("--filament-hex", filament.hex || "#87948b");
            if (!inStock) choice.disabled = true;
            choice.addEventListener("click", () => {
              choices.querySelectorAll(".filament-choice").forEach((option) => {
                option.classList.remove("is-selected");
                option.setAttribute("aria-checked", "false");
              });
              choice.classList.add("is-selected");
              choice.setAttribute("aria-checked", "true");
            });
            choices.append(choice);
          });
          if (filaments.length > 4) { const more = document.createElement("a"); more.className = "filament-more"; more.href = `${basePath}product/?item=${encodeURIComponent(item.text || "printed-item")}`; more.textContent = `+${filaments.length - 4}`; more.setAttribute("aria-label", `Open product page with ${filaments.length - 4} more filament options`); choices.append(more); }
          const configureButton = card.querySelector(".configure-button");
          const optionsMenu = card.querySelector(".product-options-menu");
          configureButton.textContent = item.buttonText || "Choose options";
          configureButton.addEventListener("click", () => { window.location.href = `${basePath}product/?item=${encodeURIComponent(item.text || "printed-item")}`; });
          optionsMenu.querySelector("[data-quantity]")?.addEventListener("input", (event) => { card.dataset.quantity = String(Math.max(1, Number(event.target.value) || 1)); });
          optionsMenu.querySelector("[data-finish]")?.addEventListener("change", (event) => { card.dataset.finish = event.target.value; });
          return card;
        }));
        window.lucide?.createIcons();
      })
      .catch((error) => console.error("Strata item catalog:", error));
  }

  const carousel = document.querySelector(".hero-carousel");
  if (!carousel) return;

  const loadCarousel = async () => {
    const response = await fetch(carousel.dataset.settings);
    if (!response.ok) throw new Error(`Unable to load ${carousel.dataset.settings}`);
    const settings = await response.json();
    const entries = Array.isArray(settings.hero) ? [...settings.hero] : [];
    if (!entries.length) return;
    carousel.classList.add("is-loading");
    await Promise.all(entries.map((entry) => new Promise((resolve, reject) => {
      if (entry.video) {
        const video = document.createElement("video");
        video.preload = "auto";
        video.onloadeddata = () => resolve();
        video.onerror = reject;
        video.src = `${basePath}assets/videos/${encodeURIComponent(entry.video)}`;
        return;
      }
      const image = new Image();
      image.decoding = "async";
      image.loading = "eager";
      image.fetchPriority = "high";
      image.onload = async () => { try { if (image.decode) await image.decode(); } catch (error) {} resolve(); };
      image.onerror = reject;
      image.src = `${basePath}assets/images/${encodeURIComponent(entry.image)}`;
    })));
    for (let index = entries.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [entries[index], entries[randomIndex]] = [entries[randomIndex], entries[index]];
    }

    const track = carousel.querySelector(".hero-track");
    const dotsContainer = carousel.querySelector(".hero-dots");
    const dots = entries.map((entry, index) => {
      const dot = document.createElement("button");
      dot.className = `hero-dot${index === 0 ? " is-active" : ""}`;
      dot.type = "button";
      dot.role = "tab";
      dot.ariaLabel = `Show featured image ${index + 1}`;
      dot.ariaSelected = String(index === 0);
      dot.dataset.slideTo = String(index);
      dot.innerHTML = "<span></span>";
      dotsContainer.append(dot);
      return dot;
    });

    const makeSlide = (entry, headingTag = "h2") => {
      const slide = document.createElement("article");
      slide.className = "hero-slide";
      slide.dataset.image = entry.image;
      slide.setAttribute("aria-hidden", "true");
      const media = entry.video ? `<video src="${basePath}assets/videos/${encodeURIComponent(entry.video)}" autoplay muted loop playsinline preload="auto" aria-label="${entry.alt || entry.header}"></video>` : `<img src="${basePath}assets/images/${encodeURIComponent(entry.image)}" alt="">`;
      slide.innerHTML = `${media}<div class="hero-shade"></div><div class="hero-content"><p class="hero-eyebrow">The Strata system</p><div class="hero-heading"></div><p class="hero-description"></p><a class="hero-cta" href="${entry.buttonHref || `${basePath}shop/`}" aria-label="${entry.buttonAltText || entry.buttonText || "Shop now"}" title="${entry.buttonAltText || entry.buttonText || "Shop now"}">${entry.buttonText || "Shop now"}</a></div>`;
      const heading = document.createElement(headingTag);
      heading.textContent = entry.header;
      const image = slide.querySelector("img");
      if (image) { image.loading = "eager"; image.alt = entry.alt || entry.header; image.title = entry.alt || entry.header; }
      slide.querySelector(".hero-heading").replaceWith(heading);
      slide.querySelector(".hero-description").textContent = entry.desc;
      return slide;
    };

    let currentEntry = entries[0];
    let remaining = entries.slice(1);
    let history = [currentEntry];
    let currentSlide = makeSlide(currentEntry, "h1");
    currentSlide.classList.add("is-active");
    currentSlide.setAttribute("aria-hidden", "false");
    track.append(currentSlide);
    carousel.classList.remove("is-loading");

    const restartDotProgress = (dot) => {
      const progress = dot?.querySelector("span");
      if (!progress) return;
      progress.style.animation = "none";
      void progress.offsetWidth;
      progress.style.animation = "";
    };
    const updateDots = () => {
      const activeIndex = entries.indexOf(currentEntry);
      dots.forEach((dot, index) => {
        const active = index === activeIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
        if (active) restartDotProgress(dot);
      });
    };
    const shuffle = (values) => values.sort(() => Math.random() - 0.5);
    const refillQueue = () => {
      remaining = shuffle(entries.filter((entry) => entry !== currentEntry));
    };
    let transitionTimer;
    let timer;
    let transitioning = false;
    const armTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => moveForward(), 5000);
    };
    const moveTo = (nextEntry, direction = 1) => {
      if (transitioning || !nextEntry || nextEntry === currentEntry) return;
      transitioning = true;
      window.clearTimeout(transitionTimer);
      window.clearTimeout(timer);
      const nextSlide = makeSlide(nextEntry);
      nextSlide.classList.add(direction > 0 ? "is-entering-right" : "is-entering-left");
      track.append(nextSlide);
      nextSlide.offsetWidth;
      currentSlide.classList.remove("is-active");
      currentSlide.classList.add(direction > 0 ? "is-leaving-left" : "is-leaving-right");
      nextSlide.classList.remove("is-entering-right", "is-entering-left");
      nextSlide.classList.add("is-active");
      nextSlide.setAttribute("aria-hidden", "false");
      currentSlide.setAttribute("aria-hidden", "true");
      currentEntry = nextEntry;
      currentSlide = nextSlide;
      history.push(nextEntry);
      updateDots();
      transitionTimer = window.setTimeout(() => {
        track.querySelectorAll(".hero-slide").forEach((slide) => { if (slide !== currentSlide) slide.remove(); });
        transitioning = false;
        armTimer();
      }, 950);
    };
    const moveForward = () => {
      if (transitioning) return;
      if (!remaining.length) refillQueue();
      const nextEntry = remaining.shift();
      moveTo(nextEntry, 1);
    };
    const movePrevious = () => {
      if (transitioning) return;
      if (history.length < 2) return;
      history.pop();
      const previousEntry = history[history.length - 1];
      remaining = [currentEntry, ...remaining.filter((entry) => entry !== currentEntry)];
      moveTo(previousEntry, -1);
    };
    const showEntry = (index) => {
      const target = entries[index];
      if (!target || target === currentEntry) return;
      remaining = remaining.filter((entry) => entry !== target);
      moveTo(target, index >= entries.indexOf(currentEntry) ? 1 : -1);
    };
    carousel.querySelector(".hero-arrow--prev")?.addEventListener("click", movePrevious);
    carousel.querySelector(".hero-arrow--next")?.addEventListener("click", moveForward);
    dots.forEach((dot) => dot.addEventListener("click", () => showEntry(Number(dot.dataset.slideTo))));
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") movePrevious();
      if (event.key === "ArrowRight") moveForward();
    });
    updateDots();
    armTimer();
  };

  loadCarousel().catch((error) => console.error("Strata carousel:", error));
})();
