(() => {
  const storageKey = "strata-cart-v1";
  const payInPersonKey = "strata-pay-in-person-enabled-v1";
  const receiptKey = "strata-transaction-receipt-v1";
  const basePath = document.body.dataset.basePath || "./";
  const taxRate = 0.08;
  const readCart = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  };
  const writeCart = (cart) => localStorage.setItem(storageKey, JSON.stringify(cart));
  const formatPrice = (value) => Number.isFinite(Number(value)) ? `$${Number(value).toFixed(2)}` : "Price pending";
  const regionNames = { US: "United States", CA: "Canada", GB: "United Kingdom" };
  const currentRegion = () => document.documentElement.dataset.location || localStorage.getItem("strata-location") || "US";
  const cartTotal = () => cart.reduce((total, item) => total + (Number(item.price) || 0) * item.quantity, 0);
  const sizeWeight = { small: 1, medium: 1, large: 4 };
  const shippingPrice = { small: 1.99, medium: 5.99, large: 7.99 };
  const getPackages = () => {
    const units = [];
    cart.forEach((item) => {
      const weight = sizeWeight[item.size] || sizeWeight.medium;
      for (let index = 0; index < item.quantity; index += 1) units.push({ weight, size: item.size || "medium" });
    });
    units.sort((a, b) => b.weight - a.weight);
    const packages = [];
    units.forEach((unit) => {
      const openPackage = packages.find((entry) => entry.weight + unit.weight <= 4);
      if (openPackage) {
        openPackage.weight += unit.weight;
        openPackage.items.push(unit);
      } else packages.push({ weight: unit.weight, items: [unit] });
    });
    return packages.map((entry) => {
      const smallCount = entry.items.filter((item) => item.size === "small").length;
      const mediumCount = entry.items.filter((item) => item.size === "medium").length;
      const hasLarge = entry.items.some((item) => item.size === "large");
      const size = hasLarge || entry.weight >= 4 || smallCount >= 4 || mediumCount >= 4 ? "large" : smallCount >= 2 || mediumCount >= 1 ? "medium" : "small";
      return { ...entry, size };
    });
  };
  const getShippingFee = (deliveryMethod) => {
    if (deliveryMethod !== "shipping" || !cart.length || cartTotal() >= 50) return 0;
    return getPackages().reduce((total, packageInfo) => total + shippingPrice[packageInfo.size], 0);
  };
  const escapeText = (value) => String(value || "");
  let cart = readCart();

  const updateCount = () => {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach((counter) => {
      counter.textContent = String(count);
      counter.closest("[aria-label]")?.setAttribute("aria-label", `Cart, ${count} items`);
    });
  };

  const modal = document.createElement("div");
  modal.className = "cart-modal";
  modal.hidden = true;
  modal.innerHTML = `<div class="cart-backdrop" data-cart-close></div><aside class="cart-dialog" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div class="cart-dialog-header"><div><p class="cart-kicker">Your selection</p><h2 id="cart-title">Shopping cart</h2></div><button class="cart-close" type="button" aria-label="Close cart" data-cart-close><i data-lucide="x" aria-hidden="true"></i></button></div><div class="cart-lines" data-cart-lines></div><div class="cart-dialog-footer"><p class="cart-note" data-cart-region-note>Shipping to ${regionNames[currentRegion()] || regionNames.US}.</p><a class="cart-checkout" href="${basePath}checkout/">Review checkout</a></div></aside>`;
  document.body.append(modal);
  window.lucide?.createIcons();
  const lines = modal.querySelector("[data-cart-lines]");
  const regionNote = modal.querySelector("[data-cart-region-note]");
  const updateRegionNote = () => { if (regionNote) regionNote.textContent = `Shipping to ${regionNames[currentRegion()] || regionNames.US}. Choose a finish and delivery method at checkout.`; };
  window.addEventListener("strata-location-change", updateRegionNote);

  const createLine = (item) => {
    const line = document.createElement("article");
    line.className = "cart-line";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = "";
    const body = document.createElement("div");
    body.className = "cart-line-body";
    const name = document.createElement("strong");
    name.textContent = escapeText(item.name);
    const description = document.createElement("span");
    description.textContent = "Printed object · price pending";
    const controls = document.createElement("div");
    controls.className = "cart-line-controls";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Remove one ${item.name}`);
    minus.addEventListener("click", () => changeQuantity(item.id, -1));
    const quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Add one ${item.name}`);
    plus.addEventListener("click", () => changeQuantity(item.id, 1));
    controls.append(minus, quantity, plus);
    body.append(name, description, controls);
    const price = document.createElement("strong");
    price.className = "cart-line-price";
    price.textContent = formatPrice(item.price);
    line.append(image, body, price);
    return line;
  };

  const renderCart = () => {
    lines.replaceChildren();
    if (!cart.length) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "Your cart is empty. Add a printed object from the Shop to see it here.";
      lines.append(empty);
    } else {
      cart.forEach((item) => lines.append(createLine(item)));
    }
    updateCount();
  };

  const changeQuantity = (id, amount) => {
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;
    item.quantity += amount;
    cart = cart.filter((entry) => entry.quantity > 0);
    writeCart(cart);
    renderCart();
  };

  const openCart = () => {
    renderCart();
    modal.hidden = false;
    document.body.classList.add("cart-modal-open");
  };
  const closeCart = () => {
    modal.hidden = true;
    document.body.classList.remove("cart-modal-open");
  };
  modal.querySelectorAll("[data-cart-close]").forEach((element) => element.addEventListener("click", closeCart));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !modal.hidden) closeCart(); });
  document.querySelectorAll(".cart-link").forEach((link) => link.addEventListener("click", (event) => { event.preventDefault(); openCart(); }));

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".cart-button");
    if (!button) return;
    const card = button.closest(".item-card");
    if (!card) return;
    const name = card.querySelector("h3")?.textContent || "Printed item";
    const image = card.querySelector("img")?.src || "./assets/images/part-placeholder.svg";
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.quantity += Number(card.dataset.quantity) || 1;
      if (!existing.price) existing.price = Number(card.dataset.price) || null;
    }
    else cart.push({ id, name, image, size: card.dataset.size || "medium", price: Number(card.dataset.price) || null, color: card.querySelector(".filament-choice.is-selected")?.getAttribute("aria-label")?.split(" — ")[0] || "Default", finish: card.dataset.finish || "Standard", quantity: Number(card.dataset.quantity) || 1 });
    writeCart(cart);
    updateCount();
    button.classList.add("is-added");
    button.textContent = "Added";
    window.setTimeout(() => { button.classList.remove("is-added"); button.textContent = "Add to cart"; }, 1400);
  });

  const checkoutItems = document.querySelector("[data-checkout-items]");
  if (checkoutItems) {
    const checkoutTotal = document.querySelector("[data-checkout-total]");
    const checkoutCount = document.querySelector("[data-checkout-count]");
    const payButton = document.querySelector("[data-placeholder-pay]");
    const payButtonLabel = document.querySelector("[data-pay-button-label]");
    const payButtonPrice = document.querySelector("[data-pay-button-price]");
    const deliveryOptions = [...document.querySelectorAll("[data-delivery-method]")];
    const shippingFeeLabels = [...document.querySelectorAll("[data-shipping-fee]")];
    const shippingSummary = document.querySelector("[data-shipping-summary]");
    let selectedDelivery = deliveryOptions.find((option) => option.checked)?.value || "shipping";
    const updateDeliveryCards = () => {
      deliveryOptions.forEach((option) => option.closest(".delivery-option")?.classList.toggle("is-selected", option.checked));
    };
    const renderCheckout = () => {
      checkoutItems.replaceChildren();
      if (!cart.length) {
        const empty = document.createElement("p");
        empty.className = "checkout-empty";
        empty.textContent = "Your cart is empty. Return to the Shop to add a printed object.";
        checkoutItems.append(empty);
      } else {
        cart.forEach((item) => {
          const row = document.createElement("article");
          row.className = "checkout-line";
          const image = document.createElement("img");
          image.src = item.image;
          image.alt = "";
          const name = document.createElement("strong");
          name.textContent = item.name;
          const quantity = document.createElement("span");
          quantity.textContent = `Quantity ${item.quantity}`;
          const price = document.createElement("b");
          price.textContent = formatPrice(item.price);
          row.append(image, name, quantity, price);
          checkoutItems.append(row);
        });
      }
      const packages = getPackages();
      const shippingFee = getShippingFee(selectedDelivery);
      const subtotal = cartTotal();
      const tax = subtotal * taxRate;
      const totalText = cart.length ? formatPrice(subtotal + shippingFee + tax) : "Total pending";
      if (checkoutTotal) checkoutTotal.textContent = totalText;
      document.querySelector("[data-checkout-subtotal]")?.replaceChildren(formatPrice(subtotal));
      document.querySelector("[data-checkout-shipping]")?.replaceChildren(formatPrice(shippingFee));
      document.querySelector("[data-checkout-tax]")?.replaceChildren(formatPrice(tax));
      if (checkoutCount) checkoutCount.textContent = `${cart.reduce((total, item) => total + item.quantity, 0)} item${cart.reduce((total, item) => total + item.quantity, 0) === 1 ? "" : "s"}`;
      if (payButtonPrice) payButtonPrice.textContent = totalText;
      shippingFeeLabels.forEach((label) => { label.textContent = shippingFee ? formatPrice(shippingFee) : cartTotal() >= 50 ? "Free over $50" : "Free"; });
      if (shippingSummary) {
        const destination = regionNames[currentRegion()] || regionNames.US;
        if (!cart.length) shippingSummary.textContent = `Add an item to calculate shipping to ${destination}.`;
        else if (selectedDelivery !== "shipping") shippingSummary.textContent = `Deliver in person selected for ${destination} — shipping is free.`;
        else if (cartTotal() >= 50) shippingSummary.textContent = `Shipping to ${destination} is free on orders over $50. ${packages.length} order${packages.length === 1 ? "" : "s"} planned.`;
        else shippingSummary.textContent = `${formatPrice(shippingFee)} shipping to ${destination} · ${packages.length} order${packages.length === 1 ? "" : "s"} planned${packages.length > 1 ? " because the items need separate packages" : ""}.`;
      }
      updateDeliveryCards();
    };
    renderCheckout();
    const receipt = document.querySelector("[data-transaction-receipt]");
    const receiptOrderNumber = document.querySelector("[data-receipt-order-number]");
    const receiptExpiry = document.querySelector("[data-receipt-expiry]");
    const formatReceiptDate = (value) => new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    const renderReceipt = (value) => {
      if (!value || value.expiresAt <= Date.now()) {
        if (value) localStorage.removeItem(receiptKey);
        receipt?.setAttribute("hidden", "");
        return;
      }
      if (receiptOrderNumber) receiptOrderNumber.textContent = value.orderNumber;
      if (receiptExpiry) receiptExpiry.textContent = `This receipt summary is removed on ${formatReceiptDate(value.expiresAt)}. Payment details are not stored.`;
      receipt?.removeAttribute("hidden");
    };
    let storedReceipt = null;
    try { storedReceipt = JSON.parse(localStorage.getItem(receiptKey) || "null"); } catch (error) { localStorage.removeItem(receiptKey); }
    renderReceipt(storedReceipt);
    payButton?.addEventListener("click", () => {
      const createdAt = Date.now();
      const value = { orderNumber: `STR-${new Date(createdAt).toISOString().slice(0, 10).replaceAll("-", "")}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, paymentMethod: selectedPayment, createdAt, expiresAt: createdAt + 7 * 86400000 };
      localStorage.setItem(receiptKey, JSON.stringify(value));
      renderReceipt(value);
      if (payButtonLabel) payButtonLabel.textContent = selectedPayment === "person" ? "Order created" : "Paid";
      payButton.classList.add("is-paid");
      payButton.disabled = true;
    });

    const paymentTabs = [...document.querySelectorAll("[data-payment-tab]")];
    const paymentPanels = [...document.querySelectorAll("[data-payment-panel]")];
    const cardFields = document.querySelector("[data-card-fields]");
    const paymentSummary = document.querySelector("[data-payment-summary]");
    const payPersonOption = document.querySelector("[data-pay-in-person]");
    const payPersonNote = document.querySelector("[data-pay-person-note]");
    let selectedPayment = "card";
    const readPaymentMode = () => { const mode = localStorage.getItem("strata-payment-mode-v1"); return ["person", "both", "card"].includes(mode) ? mode : localStorage.getItem(payInPersonKey) === "true" ? "both" : "card"; };
    const applyPayInPersonSetting = () => {
      const mode = readPaymentMode();
      const enabled = mode !== "card";
      if (payPersonOption) {
        payPersonOption.hidden = !enabled;
        payPersonOption.disabled = !enabled;
      }
      if (!enabled && selectedPayment === "person") setPaymentMethod("card");
      if (mode === "person" && selectedPayment !== "person") setPaymentMethod("person");
    };
    const setPaymentMethod = (method = selectedPayment) => {
      selectedPayment = method;
      paymentTabs.forEach((tab) => {
        const active = tab.dataset.paymentTab === selectedPayment;
        tab.classList.toggle("is-selected", active);
        tab.setAttribute("aria-selected", String(active));
      });
      paymentPanels.forEach((panel) => { panel.hidden = panel.dataset.paymentPanel !== selectedPayment; });
      if (cardFields) cardFields.hidden = selectedPayment !== "card";
      if (payPersonNote) payPersonNote.hidden = selectedPayment !== "person";
      if (paymentSummary) paymentSummary.textContent = selectedPayment === "person" ? "Pay in person" : selectedPayment === "paypal" ? "PayPal" : "Credit / debit card";
    };
    paymentTabs.forEach((tab) => tab.addEventListener("click", () => {
      if (!tab.disabled && !tab.hidden) setPaymentMethod(tab.dataset.paymentTab);
    }));
    setPaymentMethod();
    applyPayInPersonSetting();
    window.addEventListener("strata-pay-in-person-setting", applyPayInPersonSetting);
    deliveryOptions.forEach((option) => option.addEventListener("change", () => {
      selectedDelivery = option.value;
      renderCheckout();
    }));
    window.addEventListener("strata-location-change", renderCheckout);
  }

  updateCount();
})();
