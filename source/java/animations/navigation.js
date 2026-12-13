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

    trigger.addEventListener("click", (event) => {
      if (trigger.matches("a[href$='shop.html']")) event.preventDefault();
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
    Promise.all([loadJson(itemsGrid.dataset.itemsSettings), loadJson("./config/filaments.json?v=filament-controls-1")])
      .then(([settings, filamentSettings]) => {
        const items = Array.isArray(settings.items) ? settings.items : [];
        const filaments = Array.isArray(filamentSettings.filaments) ? filamentSettings.filaments : [];
        let cartCount = 0;
        const updateCartCount = () => {
          document.querySelectorAll("[data-cart-count]").forEach((counter) => {
            counter.textContent = String(cartCount);
            counter.closest("[aria-label]")?.setAttribute("aria-label", `Cart, ${cartCount} items`);
          });
        };
        itemsGrid.replaceChildren(...items.map((item) => {
          const card = document.createElement("article");
          card.className = "item-card";
          const itemImages = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
          const hasGallery = itemImages.length > 1;
          card.innerHTML = `<div class="item-image${hasGallery ? " item-image--carousel" : ""}"><div class="item-image-track"></div>${hasGallery ? '<button class="item-arrow item-arrow--prev" type="button" aria-label="Previous item image">←</button><button class="item-arrow item-arrow--next" type="button" aria-label="Next item image">→</button><div class="item-image-dots" role="tablist" aria-label="Item images"></div>' : ""}</div><div class="item-details"><h3></h3><p></p><div class="filament-picker"><span class="filament-picker-label">Choose a color</span><div class="filament-choices" role="radiogroup" aria-label="Available colors"></div></div><div class="item-buy"><button class="cart-button" type="button">Add to cart</button></div></div>`;
          const imageTrack = card.querySelector(".item-image-track");
          itemImages.forEach((imageName, imageIndex) => {
            const image = document.createElement("img");
            image.src = `./assets/images/${encodeURIComponent(imageName)}`;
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
          card.querySelector("p").textContent = item.description || "Made to order by Strata.";
          const choices = card.querySelector(".filament-choices");
          const firstAvailable = filaments.findIndex((filament) => filament.status === "inStock");
          filaments.forEach((filament, filamentIndex) => {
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
          card.querySelector(".cart-button").addEventListener("click", (event) => {
            const button = event.currentTarget;
            cartCount += 1;
            updateCartCount();
            button.classList.add("is-added");
            button.textContent = "Added";
            window.setTimeout(() => {
              button.classList.remove("is-added");
              button.textContent = "Add to cart";
            }, 1400);
          });
          return card;
        }));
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
    await Promise.all(entries.map((entry) => new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = async () => {
        try {
          if (image.decode) await image.decode();
        } catch (error) {
          // The image is already loaded; continue if a browser rejects decode().
        }
        resolve();
      };
      image.onerror = reject;
      image.src = `./assets/images/${encodeURIComponent(entry.image)}`;
    })));
    for (let index = entries.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [entries[index], entries[randomIndex]] = [entries[randomIndex], entries[index]];
    }
    const track = carousel.querySelector(".hero-track");
    const dotsContainer = carousel.querySelector(".hero-dots");
    carousel.classList.add("is-loading");

    entries.forEach((entry, index) => {
      const slide = document.createElement("article");
      slide.className = `hero-slide${index === 0 ? " is-active" : ""}`;
      slide.dataset.slide = String(index);
      slide.setAttribute("aria-hidden", String(index !== 0));
      const heading = document.createElement(index === 0 ? "h1" : "h2");
      heading.textContent = entry.header;
      slide.innerHTML = `<img src="./assets/images/${encodeURIComponent(entry.image)}" alt=""><div class="hero-shade"></div><div class="hero-content"><p class="hero-eyebrow">The Strata system</p><div class="hero-heading"></div><p class="hero-description"></p><a class="hero-cta" href="#shop">Shop printed objects</a></div>`;
      const image = slide.querySelector("img");
      image.alt = entry.alt || entry.header;
      image.title = entry.alt || entry.header;
      slide.classList.add("is-loading");
      image.addEventListener("load", () => {
        slide.classList.remove("is-loading");
        if (index === 0) {
          carousel.classList.remove("is-loading");
          firstImageReady = true;
          if (activeSlide === 0) armTimer();
        }
      }, { once: true });
      slide.querySelector(".hero-heading").replaceWith(heading);
      slide.querySelector(".hero-description").textContent = entry.desc;
      track.append(slide);

      const dot = document.createElement("button");
      dot.className = `hero-dot${index === 0 ? " is-active" : ""}`;
      dot.type = "button";
      dot.role = "tab";
      dot.ariaLabel = `Show featured image ${index + 1}`;
      dot.ariaSelected = String(index === 0);
      dot.dataset.slideTo = String(index);
      dot.innerHTML = "<span></span>";
      dotsContainer.append(dot);
    });

    const firstSlide = track.querySelector(".hero-slide");
    const loopSlide = firstSlide.cloneNode(true);
    loopSlide.classList.remove("is-active");
    loopSlide.setAttribute("aria-hidden", "true");
    track.append(loopSlide);

    const slides = [...track.querySelectorAll(".hero-slide")];
    const dots = [...dotsContainer.querySelectorAll(".hero-dot")];
    const previousButton = carousel.querySelector(".hero-arrow--prev");
    const nextButton = carousel.querySelector(".hero-arrow--next");
    const slideCount = entries.length;
    const slideDuration = 5000;
    let activeSlide = 0;
    let timer;
    let transitionTimer;
    let firstImageReady = false;

    const armTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => showSlide(activeSlide + 1, 1), slideDuration);
    };

    const restartDotProgress = (dot) => {
      const progress = dot.querySelector("span");
      if (!progress) return;
      progress.style.animation = "none";
      void progress.offsetWidth;
      progress.style.animation = "";
    };

    const showSlide = (nextIndex, direction = 1, initial = false) => {
      const wrapsForward = direction > 0 && activeSlide === slideCount - 1 && nextIndex >= slideCount;
      const target = wrapsForward ? slideCount : (nextIndex + slideCount) % slideCount;
      if (target === activeSlide && !initial) return;
      const current = slides[activeSlide];
      const next = slides[target];
      window.clearTimeout(transitionTimer);

      if (initial) {
        next.classList.add("is-active");
      } else {
        next.classList.add(direction > 0 ? "is-entering-right" : "is-entering-left");
        next.offsetWidth;
        current.classList.remove("is-active", "is-leaving-left", "is-leaving-right");
        current.classList.add(direction > 0 ? "is-leaving-left" : "is-leaving-right");
        next.classList.remove("is-entering-right", "is-entering-left");
        next.classList.add("is-active");
        transitionTimer = window.setTimeout(() => {
          current.classList.remove("is-leaving-left", "is-leaving-right");
          current.setAttribute("aria-hidden", "true");
        }, 950);
      }
      activeSlide = target;
      next.setAttribute("aria-hidden", "false");
      dots.forEach((dot, index) => {
        const active = index === (wrapsForward ? 0 : activeSlide);
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
        if (active) restartDotProgress(dot);
      });
      if (firstImageReady) armTimer();

      if (wrapsForward) {
        transitionTimer = window.setTimeout(() => {
          next.classList.remove("is-active", "is-leaving-left", "is-leaving-right", "is-entering-right", "is-entering-left");
          next.setAttribute("aria-hidden", "true");
          firstSlide.style.transition = "none";
          firstSlide.classList.add("is-active");
          firstSlide.setAttribute("aria-hidden", "false");
          void firstSlide.offsetWidth;
          firstSlide.style.transition = "";
          activeSlide = 0;
        }, 950);
      }
    };

    previousButton?.addEventListener("click", () => showSlide(activeSlide - 1, -1));
    nextButton?.addEventListener("click", () => showSlide(activeSlide + 1, 1));
    dots.forEach((dot) => dot.addEventListener("click", () => {
      const target = Number(dot.dataset.slideTo);
      showSlide(target, target >= activeSlide ? 1 : -1);
    }));
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") showSlide(activeSlide - 1, -1);
      if (event.key === "ArrowRight") showSlide(activeSlide + 1, 1);
    });
    showSlide(0, 1, true);
    const firstImage = slides[0]?.querySelector("img");
    if (firstImage?.complete && firstImage.naturalWidth > 0) {
      slides[0].classList.remove("is-loading");
      carousel.classList.remove("is-loading");
      firstImageReady = true;
      armTimer();
    }
  };

  loadCarousel().catch((error) => console.error("Strata carousel:", error));
})();
