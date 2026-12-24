(() => {
  const firebaseConfig = {
    apiKey: "AIzaSyDuKfgINUsqsOaOEVHgXjH0qH8UmufzhC8",
    authDomain: "strata-e9a39.firebaseapp.com",
    projectId: "strata-e9a39",
    storageBucket: "strata-e9a39.firebasestorage.app",
    messagingSenderId: "1004846780290",
    appId: "1:1004846780290:web:904a8ed489d0310d6dc99b"
  };

  const accountIcon = document.querySelector(".account-icon");
  if (!accountIcon || !window.firebase) return;
  const basePath = document.body.dataset.basePath || "./";
  const isAccountPage = document.body.hasAttribute("data-account-page");
  const isAdminPage = document.body.hasAttribute("data-admin-page");
  const adminEmails = new Set(["norman.chen@cccsphilly.org", "yourlocalbacon000@gmail.com", "youraveragerobloxbaconyt@gmail.com"]);
  const payInPersonKey = "strata-pay-in-person-enabled-v1";
  const supabaseUrl = "https://gsqamxjlhafygzqwsplk.supabase.co";
  const supabaseAnonKey = "sb_publishable_AQcAMkTblQszfhqihB7hhw_KOGJTTAW";
  const supabaseClient = window.supabase?.createClient(supabaseUrl, supabaseAnonKey);

  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  auth.useDeviceLanguage();
  auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch((error) => console.warn("Strata auth persistence:", error));

  const modal = document.createElement("div");
  modal.className = "account-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="account-backdrop" data-account-close></div>
    <section class="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <button class="account-close" type="button" aria-label="Close account dialog" data-account-close><i data-lucide="x" aria-hidden="true"></i></button>
      <div class="account-dialog-header">
        <h2 id="account-title">Sign in / Create account</h2>
      </div>
      <div class="account-view account-view--signed-out">
          <form class="account-form" data-email-form novalidate>
          <label>Email address<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>
          <label class="password-field" data-password-field hidden>Password<input name="password" type="password" minlength="6" autocomplete="current-password" placeholder="At least 6 characters"></label>
          <p class="passwordless-hint" data-passwordless-hint hidden>Don't want to use a password? <button class="inline-link" type="button" data-passwordless-mode>See other options</button></p>
          <button class="account-submit" type="submit">Continue with email</button>
        </form>
        <div class="auth-divider"><span>or</span></div>
        <button class="auth-provider auth-provider--google" type="button" data-provider="google" aria-label="Continue with Google"><img class="google-mark" src="${basePath}assets/images/google-g.svg" alt=""><span>Continue with Google</span></button>
        <section class="passwordless-options" data-passwordless-options hidden><strong>Choose passwordless sign-in</strong><button class="auth-option-button" type="button" data-email-code-mode><i data-lucide="mail" aria-hidden="true"></i><span><b>Email code</b><small>Send a verification code</small></span></button><button class="auth-option-button" type="button" data-passkey-mode><i data-lucide="key-round" aria-hidden="true"></i><span><b>Passkey</b><small>Use a device or hardware passkey</small></span></button></section>
        <section class="email-otp-panel" data-email-otp-panel hidden>
          <strong>Sign in with an email code</strong>
          <p>We’ll send a one-time code to your email. Resend unlocks after 59 seconds.</p>
          <label>Email address<input type="email" data-otp-email autocomplete="email" placeholder="you@example.com"></label>
          <button class="account-submit" type="button" data-send-otp>Send code</button>
          <label data-otp-code-row hidden>Verification code<input inputmode="numeric" maxlength="6" pattern="[0-9]{6}" data-otp-code autocomplete="one-time-code" placeholder="6-digit code"></label>
          <div class="otp-actions"><button class="account-submit" type="button" data-verify-otp hidden>Verify code</button><button class="account-switch" type="button" data-resend-otp disabled>Resend code</button></div>
          <form class="set-password-form" data-set-password-form hidden><label>Set a password for later<input type="password" name="password" minlength="6" autocomplete="new-password" placeholder="At least 6 characters" required></label><button class="account-submit" type="submit">Save password</button></form>
        </section>
      </div>
      <div class="account-view account-view--signed-in" hidden>
        <div class="account-profile-summary account-profile-summary--email"><div class="account-avatar" data-avatar> S </div><div><strong data-user-email>you@example.com</strong><span>Signed in</span></div></div>
        <div class="account-portal-tabs" role="tablist" aria-label="Account portal"><button type="button" class="account-portal-tab is-selected" role="tab" aria-selected="true" data-account-tab="coupons"><i data-lucide="ticket-percent" aria-hidden="true"></i><span>Coupons</span></button><button type="button" class="account-portal-tab" role="tab" aria-selected="false" data-account-tab="gift-cards"><i data-lucide="gift" aria-hidden="true"></i><span>Gift cards</span></button><button type="button" class="account-portal-tab" role="tab" aria-selected="false" data-account-tab="orders"><i data-lucide="package-check" aria-hidden="true"></i><span>Orders</span></button></div>
        <section class="account-portal-panel" data-account-panel="coupons"><strong>Coupons</strong><p>Your available Strata discounts will appear here.</p><button type="button" class="account-portal-action">Add a coupon</button></section>
        <section class="account-portal-panel" data-account-panel="gift-cards" hidden><strong>Gift cards</strong><p>Save and use Strata gift cards from your account.</p><button type="button" class="account-portal-action">Add a gift card</button></section>
        <section class="account-portal-panel" data-account-panel="orders" hidden><strong>Orders</strong><p>Your order history will appear here after Strata orders are enabled.</p></section>
        <section class="account-settings-panel" data-account-settings hidden><strong>Settings</strong><p>Update your profile details or sign out from this device.</p></section>
        <form class="account-form" data-profile-form hidden>
          <label>Nickname<input name="displayName" type="text" maxlength="60" autocomplete="nickname" placeholder="How should we call you?"></label>
          <label>Profile picture URL <span class="account-optional">optional</span><input name="photoURL" type="url" autocomplete="url" placeholder="https://…"></label>
          <button class="account-submit" type="submit">Save profile</button>
        </form>
        <div class="account-portal-actions"><button class="account-settings-button" type="button" data-account-settings-toggle>Settings</button><button class="account-signout" type="button" data-signout>Log out</button></div>
      </div>
      <p class="account-status" role="status" aria-live="polite"></p>
    </section>`;
  document.body.append(modal);

  const adminIcon = document.createElement("button");
  adminIcon.className = "admin-icon";
  adminIcon.type = "button";
  adminIcon.hidden = true;
  adminIcon.setAttribute("aria-label", "Open Strata admin controls");
  adminIcon.title = "Management";
  adminIcon.innerHTML = `<i data-lucide="shield-check" aria-hidden="true"></i>`;
  document.querySelector(".header-actions")?.prepend(adminIcon);
  window.lucide?.createIcons();

  const adminModal = document.createElement("div");
  adminModal.className = `admin-modal${isAdminPage ? " admin-page-modal" : ""}`;
  adminModal.hidden = true;
  adminModal.innerHTML = `<div class="admin-backdrop" data-admin-close></div><section class="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-title"><button class="account-close" type="button" aria-label="Close admin controls" data-admin-close><i data-lucide="x" aria-hidden="true"></i></button><div class="admin-header"><div><p class="account-kicker">Management</p><h2 id="admin-title">Management</h2><p class="admin-description">A clear, focused workspace for customers, orders, inventory, and production.</p></div><span class="admin-live-dot">Live</span></div><div class="admin-tabs" role="tablist" aria-label="Admin sections"><button class="admin-tab is-selected" type="button" role="tab" aria-selected="true" data-admin-tab="users"><i data-lucide="users" aria-hidden="true"></i><span>Users</span></button><button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="orders"><i data-lucide="shopping-bag" aria-hidden="true"></i><span>Orders</span></button><button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="inside-orders"><i data-lucide="package-plus" aria-hidden="true"></i><span>Inside orders</span></button><button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="inventory"><i data-lucide="boxes" aria-hidden="true"></i><span>Inventory</span></button></div><section class="admin-panel" data-admin-panel="users"><div class="admin-panel-heading"><div><strong>Customers</strong><small>Account status and access</small></div><button type="button" class="admin-refresh" data-admin-refresh><i data-lucide="refresh-cw" aria-hidden="true"></i> Refresh</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Email</th><th>Status</th><th>Joined</th></tr></thead><tbody data-admin-users><tr><td colspan="3">Loading users…</td></tr></tbody></table></div><div class="admin-account-controls"><h3>Update account access</h3><div class="admin-form-grid"><label>Email address<input type="email" data-admin-account-email placeholder="customer@example.com"></label><label>Ban days<input type="number" min="1" step="1" data-admin-ban-days value="7"></label></div><label>Reason<textarea data-admin-account-reason placeholder="Why is this account being restricted?"></textarea><div class="admin-action-row"><button type="button" data-account-action="active">Unban</button><button type="button" data-account-action="banned">Ban</button><button type="button" data-account-action="terminated">Terminate</button><button type="button" data-account-action="active" data-account-label="unterminate">Unterminate</button></div></div></section><section class="admin-panel" data-admin-panel="orders" hidden><div class="admin-panel-heading"><div><strong>Orders</strong><small>Filter payment state and fulfillment</small></div><label class="admin-filter"><input type="checkbox" data-paid-filter> Paid in person only</label></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th></tr></thead><tbody data-admin-orders><tr><td colspan="5">Loading orders…</td></tr></tbody></table></div></section><section class="admin-panel" data-admin-panel="inside-orders" hidden><div class="admin-panel-heading"><div><strong>Inside orders</strong><small>Manually record local or production jobs</small></div></div><form class="admin-inside-form" data-inside-order-form><div class="admin-form-grid"><label>Customer<input name="customer" required placeholder="Name or email"></label><label>Color<input name="color" required placeholder="Matte black"></label><label>Item<input name="item" required placeholder="Part name"></label><label>Quantity<input name="quantity" type="number" min="1" value="1" required></label></div><div class="admin-form-grid"><label>Payment<select name="payment"><option value="paid-in-person">Paid in person</option><option value="unpaid">Not paid</option></select></label><label>Notes<input name="notes" placeholder="Size, finish, delivery notes"></label></div><button class="admin-primary-button" type="submit"><i data-lucide="plus" aria-hidden="true"></i> Add inside order</button></form><div class="inside-order-list" data-admin-inside-orders><p class="admin-empty">No inside orders recorded yet.</p></div></section><section class="admin-panel" data-admin-panel="inventory" hidden><div class="admin-panel-heading"><div><strong>Inventory and filaments</strong><small>Set stock, ETAs, and default two-week restocks</small></div></div><form class="admin-inventory-form" data-admin-inventory-form><h3>Product stock</h3><div class="admin-form-grid"><label>Product slug<input name="product_slug" required placeholder="product-slug"></label><label>Stock quantity<input name="stock" type="number" min="0" step="1" value="0" required></label><label>Out-of-stock ETA<input name="eta" type="date"></label><label>Restock interval (days)<input name="restock_interval_days" type="number" min="1" step="1" value="14" required></label></div><button class="admin-primary-button" type="submit"><i data-lucide="save" aria-hidden="true"></i> Save product inventory</button></form><form class="admin-filament-form" data-admin-filament-form><h3>Filament restock</h3><div class="admin-form-grid"><label>Filament color<select name="color" data-admin-filament-color required></select></label><label>Status<select name="status"><option value="inStock">In stock</option><option value="outOfStock">Out of stock</option></select></label><label>Restock ETA<input name="restock_eta" type="date"></label><label>Restock interval (days)<input name="restock_interval_days" type="number" min="1" step="1" value="14" required></label></div><button class="admin-primary-button" type="submit"><i data-lucide="save" aria-hidden="true"></i> Save filament settings</button></form><div class="admin-inventory-summary" data-admin-inventory-summary><p class="admin-empty">Load inventory to see current values.</p></div></section><section class="admin-settings-strip"><div class="admin-payment-mode"><div><strong>Checkout payment methods</strong><small>Click the control to cycle through the three available modes.</small></div><button class="admin-payment-cycle" type="button" data-payment-cycle aria-live="polite" aria-label="Cycle checkout payment methods"><span data-payment-cycle-label>Only card</span><small data-payment-cycle-count>1 / 3</small><i data-lucide="repeat-2" aria-hidden="true"></i></button></div></section><p class="admin-status" data-admin-status role="status"></p></section>`;
  document.body.append(adminModal);
  window.lucide?.createIcons();
  const paymentModeCycle = adminModal.querySelector("[data-payment-cycle]");
  const paymentModeLabel = adminModal.querySelector("[data-payment-cycle-label]");
  const paymentModeCount = adminModal.querySelector("[data-payment-cycle-count]");
  const paymentModes = ["card", "both", "person"];
  const paymentLabels = { card: "Only card", both: "Card + pay in person", person: "Only pay in person" };
  const adminStatus = adminModal.querySelector("[data-admin-status]");
  const adminAccountEmail = adminModal.querySelector("[data-admin-account-email]");
  const adminBanDays = adminModal.querySelector("[data-admin-ban-days]");
  const adminAccountReason = adminModal.querySelector("[data-admin-account-reason]");
  const adminUsers = adminModal.querySelector("[data-admin-users]");
  const adminOrders = adminModal.querySelector("[data-admin-orders]");
  const adminInsideOrders = adminModal.querySelector("[data-admin-inside-orders]");
  const paidFilter = adminModal.querySelector("[data-paid-filter]");
  const inventoryForm = adminModal.querySelector("[data-admin-inventory-form]");
  const filamentForm = adminModal.querySelector("[data-admin-filament-form]");
  const filamentColor = adminModal.querySelector("[data-admin-filament-color]");
  const inventorySummary = adminModal.querySelector("[data-admin-inventory-summary]");
  const insideOrderForm = adminModal.querySelector("[data-inside-order-form]");
  const insideStorageKey = "strata-inside-orders-v1";
  const paymentModeKey = "strata-payment-mode-v1";
  const validPaymentModes = new Set(paymentModes);
  const readPaymentMode = () => { const stored = localStorage.getItem(paymentModeKey); if (validPaymentModes.has(stored)) return stored; return localStorage.getItem(payInPersonKey) === "true" ? "both" : "card"; };
  const savePaymentMode = (mode) => { const next = validPaymentModes.has(mode) ? mode : "card"; localStorage.setItem(paymentModeKey, next); localStorage.setItem(payInPersonKey, String(next !== "card")); return next; };
  const broadcastPayInPersonSetting = (mode = readPaymentMode()) => window.dispatchEvent(new CustomEvent("strata-pay-in-person-setting", { detail: { mode } }));
  const refreshPayInPersonSetting = async () => {
    if (!supabaseClient) return;
    const { data, error } = await supabaseClient.from("store_settings").select("value").eq("key", "pay_in_person_enabled").limit(1).maybeSingle();
    if (!error && data?.value && typeof data.value.enabled === "boolean") { const mode = savePaymentMode(data.value.enabled ? "both" : "card"); broadcastPayInPersonSetting(mode); renderAdminSetting(); }
  };
  window.strataSupabaseClient = supabaseClient;
  window.strataRefreshPayInPersonSetting = refreshPayInPersonSetting;
  const renderAdminSetting = () => { const mode = readPaymentMode(); const index = paymentModes.indexOf(mode); paymentModeLabel.textContent = paymentLabels[mode]; paymentModeCount.textContent = `${index + 1} / ${paymentModes.length}`; paymentModeCycle.dataset.mode = mode; paymentModeCycle.setAttribute("aria-label", `Payment mode: ${paymentLabels[mode]}. Activate to choose the next mode.`); };
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[char]));
  const readInsideOrders = () => { try { return JSON.parse(localStorage.getItem(insideStorageKey) || "[]"); } catch (error) { return []; } };
  const renderInsideOrders = () => { const orders = readInsideOrders(); adminInsideOrders.innerHTML = orders.length ? orders.map((order) => `<article class="inside-order-card"><div><strong>${escapeHtml(order.item)}</strong><small>${escapeHtml(order.customer)} · ${escapeHtml(order.quantity)} × ${escapeHtml(order.color)}</small></div><span class="admin-payment-pill ${order.payment === "paid-in-person" ? "is-paid" : ""}">${order.payment === "paid-in-person" ? "Paid in person" : "Not paid"}</span><button type="button" data-remove-inside-order="${order.id}" aria-label="Remove ${escapeHtml(order.item)}"><i data-lucide="trash-2" aria-hidden="true"></i></button></article>`).join("") : '<p class="admin-empty">No inside orders recorded yet.</p>'; window.lucide?.createIcons(); };
  const renderRows = (target, rows, columns, empty) => { target.innerHTML = rows.length ? rows.map((row) => `<tr>${columns.map((column) => `<td>${escapeHtml(typeof column === "function" ? column(row) : row[column])}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${columns.length}">${empty}</td></tr>`; };
  const loadInventoryData = async () => {
    if (!supabaseClient) { inventorySummary.innerHTML = '<p class="admin-empty">Supabase is unavailable.</p>'; return; }
    const [{ data: inventory }, { data: filaments }] = await Promise.all([
      supabaseClient.from("product_inventory").select("product_slug, stock, out_of_stock_eta, restock_interval_days").order("product_slug", { ascending: true }).limit(100),
      supabaseClient.from("filaments").select("color, hex, status, restock_eta, restock_interval_days").order("id", { ascending: true }).limit(100)
    ]);
    filamentColor.replaceChildren(...(filaments || []).map((filament) => { const option = new Option(filament.color, filament.color); option.dataset.status = filament.status || "inStock"; return option; }));
    inventorySummary.innerHTML = [...(inventory || []), ...(filaments || []).map((filament) => ({ product_slug: `Filament: ${filament.color}`, stock: filament.status === "inStock" ? "In stock" : "Out of stock", out_of_stock_eta: filament.restock_eta, restock_interval_days: filament.restock_interval_days }))].map((row) => `<div class="admin-inventory-row"><strong>${escapeHtml(row.product_slug)}</strong><span>${escapeHtml(row.stock)} · ETA ${row.out_of_stock_eta ? new Date(`${row.out_of_stock_eta}T12:00:00`).toLocaleDateString() : "—"} · every ${escapeHtml(row.restock_interval_days || 14)} days</span></div>`).join("") || '<p class="admin-empty">No inventory records yet.</p>';
  };
  const loadAdminData = async () => {
    renderInsideOrders();
    if (!supabaseClient) { renderRows(adminUsers, [], [], "Supabase is unavailable"); renderRows(adminOrders, [], [], "Supabase is unavailable"); return; }
    const [{ data: users, error: usersError }, { data: orders, error: ordersError }] = await Promise.all([
      supabaseClient.from("account_status").select("email, status, created_at").order("created_at", { ascending: false }).limit(100),
      supabaseClient.from("orders").select("id, customer_email, item_summary, payment_method, status").order("created_at", { ascending: false }).limit(100)
    ]);
    renderRows(adminUsers, usersError ? [] : (users || []), ["email", (row) => row.status || "active", (row) => row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"], usersError ? "Users table is not available yet" : "No users found");
    const filtered = (ordersError ? [] : (orders || [])).filter((row) => !paidFilter.checked || row.payment_method === "paid-in-person");
    renderRows(adminOrders, filtered, [(row) => row.id || "—", "customer_email", "item_summary", (row) => row.payment_method === "paid-in-person" ? "Paid in person" : (row.payment_method || "Unpaid"), (row) => row.status || "New"], ordersError ? "Orders table is not available yet" : "No matching orders");
  };
  const closeAdmin = () => { adminModal.hidden = true; };
  adminIcon.addEventListener("click", () => { if (!isAdminPage) { window.location.assign(`${basePath}admin/`); return; } renderAdminSetting(); loadAdminData(); adminModal.hidden = false; paymentModeCycle?.focus(); });
  adminModal.querySelectorAll("[data-admin-close]").forEach((element) => element.addEventListener("click", closeAdmin));
  adminModal.querySelectorAll("[data-admin-tab]").forEach((tab) => tab.addEventListener("click", () => { adminModal.querySelectorAll("[data-admin-tab]").forEach((other) => { const active = other === tab; other.classList.toggle("is-selected", active); other.setAttribute("aria-selected", String(active)); }); adminModal.querySelectorAll("[data-admin-panel]").forEach((panel) => { panel.hidden = panel.dataset.adminPanel !== tab.dataset.adminTab; }); if (tab.dataset.adminTab === "inventory") loadInventoryData(); }));
  adminModal.querySelector("[data-admin-refresh]")?.addEventListener("click", loadAdminData);
  inventoryForm.addEventListener("submit", async (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(inventoryForm)); const { error } = await supabaseClient.rpc("set_inventory_item", { p_product_slug: data.product_slug.trim(), p_stock: Number(data.stock), p_eta: data.eta || null, p_restock_interval_days: Number(data.restock_interval_days) || 14, p_admin_email: currentUser?.email || "" }); adminStatus.textContent = error ? `Could not save inventory: ${error.message}` : "Product inventory saved."; if (!error) loadInventoryData(); });
  filamentForm.addEventListener("submit", async (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(filamentForm)); const { error } = await supabaseClient.rpc("set_filament_item", { p_color: data.color, p_status: data.status, p_restock_eta: data.restock_eta || null, p_restock_interval_days: Number(data.restock_interval_days) || 14, p_admin_email: currentUser?.email || "" }); adminStatus.textContent = error ? `Could not save filament: ${error.message}` : "Filament settings saved."; if (!error) loadInventoryData(); });
  paidFilter.addEventListener("change", loadAdminData);
  paymentModeCycle?.addEventListener("click", () => { const currentIndex = paymentModes.indexOf(readPaymentMode()); const mode = savePaymentMode(paymentModes[(currentIndex + 1) % paymentModes.length]); renderAdminSetting(); broadcastPayInPersonSetting(mode); supabaseClient?.rpc("set_pay_in_person_enabled", { p_enabled: mode !== "card", p_admin_email: currentUser?.email || "" }).then(({ error }) => { if (error) adminStatus.textContent = `Could not save the setting: ${error.message}`; }); });
  insideOrderForm.addEventListener("submit", (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(insideOrderForm)); const orders = readInsideOrders(); orders.unshift({ ...data, id: crypto.randomUUID?.() || String(Date.now()) }); localStorage.setItem(insideStorageKey, JSON.stringify(orders)); insideOrderForm.reset(); insideOrderForm.elements.quantity.value = "1"; renderInsideOrders(); adminStatus.textContent = "Inside order added."; });
  adminModal.addEventListener("click", (event) => { const remove = event.target.closest("[data-remove-inside-order]"); if (!remove) return; localStorage.setItem(insideStorageKey, JSON.stringify(readInsideOrders().filter((order) => order.id !== remove.dataset.removeInsideOrder))); renderInsideOrders(); });
  adminModal.querySelectorAll("[data-account-action]").forEach((button) => button.addEventListener("click", async () => {
    const email = adminAccountEmail.value.trim().toLowerCase(); const reason = adminAccountReason.value.trim(); const accountStatus = button.dataset.accountAction; const banDays = Number(adminBanDays.value);
    if (!email || (accountStatus !== "active" && !reason)) { adminStatus.textContent = accountStatus === "active" ? "Enter the account email first." : "Enter an email address and a reason first."; return; }
    if (accountStatus === "banned" && (!Number.isFinite(banDays) || banDays < 1)) { adminStatus.textContent = "Enter a ban duration of at least one day."; return; }
    if (!supabaseClient) { adminStatus.textContent = "Supabase is unavailable in this browser."; return; }
    button.disabled = true; const banExpiresAt = accountStatus === "banned" ? new Date(Date.now() + banDays * 86400000).toISOString() : null; const { error } = await supabaseClient.rpc("set_account_status", { p_firebase_uid: `email:${email}`, p_email: email, p_status: accountStatus, p_reason: reason, p_admin_email: currentUser?.email || "", p_ban_expires_at: banExpiresAt }); button.disabled = false; adminStatus.textContent = error ? `Could not update account: ${error.message}` : "Account access updated."; loadAdminData();
  }));
  window.setInterval(refreshPayInPersonSetting, 5000);
  refreshPayInPersonSetting();

  const signedOutView = modal.querySelector(".account-view--signed-out");
  const signedInView = modal.querySelector(".account-view--signed-in");
  const status = modal.querySelector(".account-status");
  const title = modal.querySelector("#account-title");
  const emailForm = modal.querySelector("[data-email-form]");
  const passwordField = modal.querySelector("[data-password-field]");
  const passwordlessHint = modal.querySelector("[data-passwordless-hint]");
  const passwordlessOptions = modal.querySelector("[data-passwordless-options]");
  const emailCodeMode = modal.querySelector("[data-email-code-mode]");
  const passkeyMode = modal.querySelector("[data-passkey-mode]");
  const otpPanel = modal.querySelector("[data-email-otp-panel]");
  const otpEmail = modal.querySelector("[data-otp-email]");
  const otpCode = modal.querySelector("[data-otp-code]");
  const otpCodeRow = modal.querySelector("[data-otp-code-row]");
  const sendOtpButton = modal.querySelector("[data-send-otp]");
  const verifyOtpButton = modal.querySelector("[data-verify-otp]");
  const resendOtpButton = modal.querySelector("[data-resend-otp]");
  const passwordlessButton = modal.querySelector("[data-passwordless-mode]");
  const setPasswordForm = modal.querySelector("[data-set-password-form]");
  const otpStateKey = "strata-email-otp-state-v1";
  let otpTimer;
  const profileForm = modal.querySelector("[data-profile-form]");
  const editProfileButton = modal.querySelector("[data-edit-profile]");
  const portalTabs = [...modal.querySelectorAll("[data-account-tab]")];
  const portalPanels = [...modal.querySelectorAll("[data-account-panel]")];
  const settingsToggle = modal.querySelector("[data-account-settings-toggle]");
  const settingsPanel = modal.querySelector("[data-account-settings]");
  let accountMode = "signin";
  let currentUser = null;
  const accountPageSignedOut = document.querySelector("[data-account-page-signed-out]");
  const accountPageSignedIn = document.querySelector("[data-account-page-signed-in]");
  const accountPageEmail = document.querySelector("[data-account-page-email]");
  const accountPageAvatar = document.querySelector("[data-account-page-avatar]");
  const accountPageTitle = document.querySelector("[data-account-page-title]");
  const accountPageIntro = document.querySelector("[data-account-page-intro]");
  const accountPageSignInButtons = [...document.querySelectorAll("[data-account-page-signin]")];
  const pageProfileForm = document.querySelector("[data-page-profile-form]");
  const pageVerifyEmail = document.querySelector("[data-page-verify-email]");
  const pageResetPassword = document.querySelector("[data-page-reset-password]");
  const pageAddPasskey = document.querySelector("[data-page-add-passkey]");
  const pageEmailStatus = document.querySelector("[data-page-email-status]");
  const pagePasskeyStatus = document.querySelector("[data-page-passkey-status]");
  const syncAccountPage = (user) => {
    if (!isAccountPage) return;
    accountPageSignedOut.hidden = Boolean(user);
    accountPageSignedIn.hidden = !user;
    accountPageTitle.textContent = user ? "Account" : "Sign in to continue";
    accountPageIntro.textContent = user ? "Manage your orders, saved details, and account preferences." : "Access your orders, saved details, coupons, and profile settings.";
    accountPageSignInButtons.forEach((control) => { control.hidden = Boolean(user); });
    if (user) {
      accountPageEmail.textContent = user.email || "Anonymous guest";
      accountPageAvatar.innerHTML = safePhotoURL(user.photoURL) ? `<img src="${safePhotoURL(user.photoURL)}" alt="">` : initials(user);
      if (pageProfileForm) pageProfileForm.elements.displayName.value = user.displayName || "";
      if (pageEmailStatus) pageEmailStatus.textContent = user.isOtpUser ? "Verified with email code" : user.emailVerified ? "Verified" : "Not verified";
    }
  };
  const routeToAccount = () => { if (!isAccountPage) window.location.assign(`${basePath}account/`); else closeModal(); };
  const completeInteractiveSignIn = (user) => { renderUser(user); routeToAccount(); };

  const setStatus = (message = "", isError = false) => {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  };
  const sendVerificationEmail = async () => {
    if (!currentUser || currentUser.isOtpUser) { setStatus("This email was verified with an email code.", true); return; }
    try { await currentUser.sendEmailVerification(); setStatus("Verification email sent."); } catch (error) { setStatus(friendlyError(error), true); }
  };
  const sendPasswordResetEmail = async () => {
    if (!currentUser?.email || currentUser.isOtpUser) { setStatus("Password reset is unavailable for this sign-in method.", true); return; }
    try { await auth.sendPasswordResetEmail(currentUser.email); setStatus(`Password reset email sent to ${currentUser.email}.`); } catch (error) { setStatus(friendlyError(error), true); }
  };
  const addPasskey = async () => {
    if (!currentUser?.email || currentUser.isOtpUser) { if (pagePasskeyStatus) pagePasskeyStatus.textContent = "Passkeys require a Firebase email or Google account."; return; }
    if (!window.PublicKeyCredential || !navigator.credentials?.create) { if (pagePasskeyStatus) pagePasskeyStatus.textContent = "Passkeys are not supported in this browser."; return; }
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));
      const credential = await navigator.credentials.create({ publicKey: { challenge, rp: { name: "Account", id: window.location.hostname }, user: { id: userId, name: currentUser.email, displayName: currentUser.displayName || currentUser.email }, pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" }, timeout: 60000, attestation: "none" } });
      localStorage.setItem("strata-passkey-added", "true");
      if (pagePasskeyStatus) pagePasskeyStatus.textContent = credential ? "Passkey added to this browser." : "Passkey setup was cancelled.";
    } catch (error) { if (pagePasskeyStatus) pagePasskeyStatus.textContent = error.name === "NotAllowedError" ? "Passkey setup was cancelled." : "Passkey setup could not finish."; }
  };
  pageProfileForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser || currentUser.isOtpUser) { setStatus("Profile names are unavailable for this sign-in method.", true); return; }
    try { await currentUser.updateProfile({ displayName: pageProfileForm.elements.displayName.value.trim() || null }); renderUser(auth.currentUser); setStatus("Name saved."); } catch (error) { setStatus(friendlyError(error), true); }
  });
  pageVerifyEmail?.addEventListener("click", sendVerificationEmail);
  pageResetPassword?.addEventListener("click", sendPasswordResetEmail);
  pageAddPasskey?.addEventListener("click", addPasskey);
  const readOtpState = () => { try { return JSON.parse(localStorage.getItem(otpStateKey) || "{}"); } catch (error) { return {}; } };
  const writeOtpState = (state) => localStorage.setItem(otpStateKey, JSON.stringify(state));
  const renderOtpCooldown = () => {
    const state = readOtpState();
    if (state.email) otpEmail.value = state.email;
    if (state.code) otpCode.value = state.code;
    const seconds = Math.ceil(Math.max(0, Number(state.resendAt || 0) - Date.now()) / 1000);
    const activeCode = Number(state.expiresAt || 0) > Date.now();
    resendOtpButton.disabled = seconds > 0;
    resendOtpButton.textContent = seconds > 0 ? `Resend code in ${seconds}s` : activeCode ? "Resend code" : "Send new code";
    if (seconds > 0) { window.clearTimeout(otpTimer); otpTimer = window.setTimeout(renderOtpCooldown, 1000); }
  };
  const showOtpPanel = (show) => { otpPanel.hidden = !show; emailForm.hidden = show; passwordlessOptions.hidden = true; if (show) { renderOtpCooldown(); otpEmail.focus(); } };
  const sendOtp = async (forceResend = false) => {
    const email = otpEmail.value.trim().toLowerCase();
    if (!email || !email.includes("@")) { setStatus("Enter a valid email address first.", true); return; }
    const state = readOtpState();
    if (!forceResend && state.email === email && Number(state.expiresAt || 0) > Date.now()) { otpCodeRow.hidden = false; verifyOtpButton.hidden = false; renderOtpCooldown(); setStatus("Your existing code is still active. Check your email or enter the saved code."); otpCode.focus(); return; }
    if (forceResend && Math.max(0, Number(state.resendAt || 0) - Date.now()) > 0) { renderOtpCooldown(); return; }
    if (!supabaseClient) { setStatus("Email codes are unavailable because the email service is not configured.", true); return; }
    sendOtpButton.disabled = true; setStatus("Sending your verification code…");
    const { error } = await supabaseClient.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) { sendOtpButton.disabled = false; setStatus(error.message, true); return; }
    writeOtpState({ email, code: otpCode.value.trim(), resendAt: Date.now() + 59000, expiresAt: Date.now() + 300000 });
    otpCodeRow.hidden = false; verifyOtpButton.hidden = false; sendOtpButton.disabled = false; renderOtpCooldown(); otpCode.focus(); setStatus(`Code sent to ${email}. It stays active for 5 minutes unless you resend.`);
  };

  const friendlyError = (error) => {
    const messages = {
      "auth/popup-closed-by-user": "The sign-in window was closed before it finished.",
      "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for Strata and try again.",
      "auth/invalid-email": "Enter a valid email address.",
      "auth/weak-password": "Use a password with at least 6 characters.",
      "auth/wrong-password": "That password was not accepted. Try again or create the account.",
      "auth/user-not-found": "No account was found. Submit again to create one.",
      "auth/email-already-in-use": "That email already has an account. Try signing in instead.",
      "auth/operation-not-allowed": "This sign-in provider is not enabled in Firebase yet.",
      "auth/api-key-not-valid": "The Firebase Web API key is invalid. Copy the current key from Firebase Project settings → General → Your apps → Web app config.",
      "auth/invalid-api-key": "The Firebase Web API key is invalid. Copy the current key from Firebase Project settings → General → Your apps → Web app config.",
      "auth/unauthorized-domain": `This website domain is not authorized in Firebase. Add ${window.location.hostname} under Authentication → Settings → Authorized domains.`,
      "auth/web-storage-unsupported": "This browser blocked the storage Firebase needs for sign-in. Try a normal browser window instead of a private window.",
      "auth/network-request-failed": "Firebase could not reach Google. Check your connection and try again.",
      "auth/internal-error": "Google sign-in could not finish. Try again, or allow pop-ups for Strata.",
      "auth/operation-not-supported-in-this-environment": "This browser cannot open Google sign-in here. Allow pop-ups for Strata and try again.",
      "auth/too-many-requests": "Too many verification attempts. Wait a few minutes before requesting another email.",
      "auth/account-exists-with-different-credential": "An account already exists with another sign-in method. Use that method first."
    };
    return messages[error.code] || error.message || "Something went wrong. Please try again.";
  };

  const initials = (user) => (user.displayName || user.email || "S").trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const safePhotoURL = (value) => {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href.replaceAll("&", "&amp;").replaceAll('"', "&quot;") : "";
    } catch (error) {
      return "";
    }
  };
  const avatarMarkup = (user) => {
    const photoURL = safePhotoURL(user?.photoURL || "");
    return photoURL ? `<img src="${photoURL}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5.5 20c.8-3.4 3.1-5.2 6.5-5.2s5.7 1.8 6.5 5.2"/></svg>`;
  };

  const updateAccountIcon = (user) => {
    accountIcon.classList.toggle("is-signed-in", Boolean(user));
    accountIcon.setAttribute("aria-label", user ? `Account, ${user.displayName || user.email || "signed in"}` : "Account");
    accountIcon.innerHTML = avatarMarkup(user);
    const isAdmin = Boolean(user?.email && adminEmails.has(user.email.toLowerCase()));
    adminIcon.hidden = !isAdmin;
    if (!isAdmin) closeAdmin();
  };

  const renderUser = (user) => {
    currentUser = user;
    updateAccountIcon(user);
    syncAccountPage(user);
    signedOutView.hidden = Boolean(user);
    signedInView.hidden = !user;
    if (!user) { emailForm.hidden = false; passwordlessOptions.hidden = true; otpPanel.hidden = true; passwordField.hidden = true; passwordlessHint.hidden = true; }
    title.textContent = user ? "Account manager" : "Sign in / Create account";
    if (user) {
      profileForm.hidden = true;
      if (settingsPanel) settingsPanel.hidden = true;
      portalPanels.forEach((panel) => { panel.hidden = panel.dataset.accountPanel !== "coupons"; });
      portalTabs.forEach((tab) => { const active = tab.dataset.accountTab === "coupons"; tab.classList.toggle("is-selected", active); tab.setAttribute("aria-selected", String(active)); });
      modal.querySelector("[data-user-email]").textContent = user.email || "Anonymous guest";
      modal.querySelector("[data-avatar]").innerHTML = safePhotoURL(user.photoURL) ? `<img src="${safePhotoURL(user.photoURL)}" alt="">` : initials(user);
      if (editProfileButton) editProfileButton.hidden = Boolean(user.isOtpUser);
      profileForm.elements.displayName.value = user.displayName || "";
      profileForm.elements.photoURL.value = user.photoURL || "";
    }
  };

  const openModal = () => {
    modal.hidden = false;
    document.body.classList.add("account-modal-open");
    setStatus();
    modal.querySelector(currentUser ? "[data-edit-profile]" : "[data-email-form] input")?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("account-modal-open");
  };

  const setBusy = (busy) => {
    modal.querySelectorAll("button, input").forEach((control) => { control.disabled = busy; });
  };

  const showPortalPanel = (name) => {
    portalTabs.forEach((tab) => {
      const active = tab.dataset.accountTab === name;
      tab.classList.toggle("is-selected", active);
      tab.setAttribute("aria-selected", String(active));
    });
    portalPanels.forEach((panel) => { panel.hidden = panel.dataset.accountPanel !== name; });
    if (settingsPanel) settingsPanel.hidden = true;
  };

  accountIcon.addEventListener("click", (event) => { event.preventDefault(); if (isAccountPage && currentUser) return; if (!isAccountPage && currentUser) { routeToAccount(); return; } openModal(); });
  accountPageSignInButtons.forEach((control) => control.addEventListener("click", openModal));
  document.querySelectorAll("[data-account-page-edit]").forEach((control) => control.addEventListener("click", () => { openModal(); editProfileButton?.click(); }));
  document.querySelectorAll("[data-account-page-signout]").forEach((control) => control.addEventListener("click", () => modal.querySelector("[data-signout]")?.click()));
  document.querySelectorAll("[data-account-page-tab]").forEach((tab) => tab.addEventListener("click", () => {
    document.querySelectorAll("[data-account-page-tab]").forEach((other) => other.classList.toggle("is-selected", other === tab));
    document.querySelectorAll("[data-account-page-panel]").forEach((panel) => { panel.hidden = panel.dataset.accountPagePanel !== tab.dataset.accountPageTab; });
  }));
  modal.querySelectorAll("[data-account-close]").forEach((element) => element.addEventListener("click", closeModal));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

  const showPasswordlessOptions = () => { const email = emailForm.elements.email.value.trim(); if (!email || !email.includes("@")) { setStatus("Enter your email first.", true); emailForm.elements.email.focus(); return; } emailForm.hidden = true; passwordlessOptions.hidden = false; otpPanel.hidden = true; setStatus(); };
  passwordlessButton.addEventListener("click", showPasswordlessOptions);
  emailCodeMode.addEventListener("click", () => { otpEmail.value = emailForm.elements.email.value.trim(); showOtpPanel(true); sendOtp(false); });
  passkeyMode.addEventListener("click", async () => { if (!window.PublicKeyCredential) { setStatus("Passkeys are not supported in this browser.", true); return; } setStatus("Passkey sign-in needs a registered Strata passkey. Complete passkey setup in Settings first.", true); });
  sendOtpButton.addEventListener("click", () => sendOtp(false));
  resendOtpButton.addEventListener("click", () => sendOtp(true));
  otpCode.addEventListener("input", () => { const state = readOtpState(); writeOtpState({ ...state, email: otpEmail.value.trim().toLowerCase(), code: otpCode.value.replace(/\D/g, "").slice(0, 6) }); });
  verifyOtpButton.addEventListener("click", async () => {
    const email = otpEmail.value.trim().toLowerCase(); const token = otpCode.value.trim();
    if (!supabaseClient || !email || !/^\d{6}$/.test(token)) { setStatus("Enter the 6-digit code from your email.", true); return; }
    verifyOtpButton.disabled = true; setStatus("Verifying code…");
    const { error } = await supabaseClient.auth.verifyOtp({ email, token, type: "email" });
    verifyOtpButton.disabled = false;
    if (error) { setStatus(error.message, true); return; }
    localStorage.removeItem(otpStateKey); const otpUser = { email, displayName: "", photoURL: "", isOtpUser: true }; if (!(await enforceAccountStatus(otpUser))) return; completeInteractiveSignIn(otpUser); setStatus("Email verified. You are signed in passwordlessly."); setPasswordForm.hidden = false; setPasswordForm.elements.password.focus();
  });
  setPasswordForm.addEventListener("submit", async (event) => { event.preventDefault(); const password = setPasswordForm.elements.password.value; if (!supabaseClient || password.length < 6) { setStatus("Use at least 6 characters for your password.", true); return; } const { error } = await supabaseClient.auth.updateUser({ password }); if (error) { setStatus(error.message, true); return; } setPasswordForm.hidden = true; setStatus("Password saved. You can use it for later email sign-ins."); });
  const resetEmailEntry = () => { passwordlessOptions.hidden = true; emailForm.hidden = false; };

  editProfileButton?.addEventListener("click", () => {
    if (settingsPanel) settingsPanel.hidden = true;
    if (profileForm) profileForm.hidden = false;
    profileForm?.elements.displayName.focus();
  });
  portalTabs.forEach((tab) => tab.addEventListener("click", () => {
    if (profileForm) profileForm.hidden = true;
    showPortalPanel(tab.dataset.accountTab);
  }));
  settingsToggle?.addEventListener("click", () => {
    if (profileForm) profileForm.hidden = true;
    portalPanels.forEach((panel) => { panel.hidden = true; });
    portalTabs.forEach((tab) => { tab.classList.remove("is-selected"); tab.setAttribute("aria-selected", "false"); });
    if (settingsPanel) settingsPanel.hidden = !settingsPanel.hidden;
  });

  const revealEmailOptions = (focusPassword = false) => { const hasEmail = emailForm.elements.email.value.trim().includes("@"); if (!hasEmail) return false; passwordField.hidden = false; passwordlessHint.hidden = false; emailForm.elements.password.required = true; if (focusPassword) emailForm.elements.password.focus(); return true; };
  emailForm.elements.email.addEventListener("input", () => { passwordField.hidden = true; passwordlessHint.hidden = true; emailForm.elements.password.required = false; });
  emailForm.elements.email.addEventListener("blur", () => { revealEmailOptions(false); });
  emailForm.elements.email.addEventListener("change", () => { revealEmailOptions(false); });
  emailForm.elements.email.addEventListener("keydown", (event) => { if (event.key !== "Enter") return; event.preventDefault(); if (!revealEmailOptions(true)) setStatus("Enter a valid email address first.", true); });
  emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus("Working…");
    const email = emailForm.elements.email.value.trim();
    const password = emailForm.elements.password.value.trim();
    if (!email || !email.includes("@")) { setBusy(false); setStatus("Enter a valid email address.", true); return; }
    if (password.length < 6) { setBusy(false); setStatus("Use at least 6 characters for your password.", true); revealEmailOptions(true); return; }
    try {
      let result;
      if (accountMode === "signup") {
        result = await auth.createUserWithEmailAndPassword(email, password);
      } else {
        try {
          result = await auth.signInWithEmailAndPassword(email, password);
        } catch (error) {
          if (error.code !== "auth/user-not-found") throw error;
          result = await auth.createUserWithEmailAndPassword(email, password);
        }
      }
      if (!result.user.emailVerified) {
        await result.user.sendEmailVerification();
        await auth.signOut();
        setStatus("Verification email sent. Open the link in that email, then return here and sign in again.");
        return;
      }
      if (!result.user.displayName) {
        title.textContent = "Finish your profile";
      }
      completeInteractiveSignIn(result.user);
      setStatus("Signed in.");
    } catch (error) {
      setStatus(friendlyError(error), true);
    } finally {
      setBusy(false);
    }
  });

  let authBootstrapPending = true;
  auth.getRedirectResult().then(async (result) => {
    if (result?.user) { completeInteractiveSignIn(result.user); setStatus("Signed in with Google."); }
  }).catch((error) => {
    console.error("Strata Firebase redirect sign-in:", error);
    openModal();
    setStatus(friendlyError(error), true);
  }).finally(() => { authBootstrapPending = false; });

  modal.querySelectorAll("[data-provider]").forEach((button) => button.addEventListener("click", async () => {
    const providerName = button.dataset.provider;
    const providers = { google: () => { const provider = new firebase.auth.GoogleAuthProvider(); provider.setCustomParameters({ prompt: "select_account" }); return provider; } };
    setBusy(true);
    setStatus(`Opening ${providerName} sign-in…`);
    try {
      const provider = providers[providerName]();
      try {
        const result = await auth.signInWithPopup(provider);
        completeInteractiveSignIn(result.user);
        setStatus("Signed in with Google.");
      } catch (error) {
        if (!["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(error.code)) throw error;
        await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        await auth.signInWithRedirect(provider);
      }
    } catch (error) {
      console.error("Strata Firebase redirect sign-in:", error);
      setStatus(friendlyError(error), true);
    } finally {
      setBusy(false);
    }
  }));

  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) return;
    setBusy(true);
    setStatus("Saving profile…");
    try {
      await currentUser.updateProfile({
        displayName: profileForm.elements.displayName.value.trim() || null,
        photoURL: profileForm.elements.photoURL.value.trim() || null
      });
      renderUser(auth.currentUser);
      profileForm.hidden = true;
      setStatus("Profile saved.");
    } catch (error) {
      setStatus(friendlyError(error), true);
    } finally {
      setBusy(false);
    }
  });

  modal.querySelector("[data-signout]").addEventListener("click", async () => {
    if (currentUser?.isOtpUser) await supabaseClient?.auth.signOut();
    else await auth.signOut();
    renderUser(null);
    setStatus("Signed out.");
  });

  const enforceAccountStatus = async (user) => {
    if (!user || !supabaseClient) return true;
    const email = (user.email || "").trim().toLowerCase();
    if (!email) return true;
    const { data, error } = await supabaseClient.from("account_status").select("status, reason, ban_expires_at").eq("email", email).limit(1).maybeSingle();
    const banExpired = data?.status === "banned" && data.ban_expires_at && new Date(data.ban_expires_at).getTime() <= Date.now();
    if (error || !data || data.status === "active" || banExpired) return true;
    const label = data.status === "terminated" ? "permanently terminated" : `temporarily banned until ${new Date(data.ban_expires_at).toLocaleString()}`;
    await auth.signOut();
    openModal();
    setStatus(`This account is ${label}. Reason: ${data.reason || "No reason was provided."}`, true);
    return false;
  };
  auth.onAuthStateChanged(async (user) => {
    if (!user && authBootstrapPending) return;
    if (user && !(await enforceAccountStatus(user))) return;
    renderUser(user);
    if (isAdminPage && user?.email && adminEmails.has(user.email.toLowerCase())) { renderAdminSetting(); loadAdminData(); adminModal.hidden = false; }
  });
})();
