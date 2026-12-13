(() => {
  const firebaseConfig = {
    apiKey: "AIzaSyClLQ7ikdCVlGplJe8ZmZi55XJp1GOXro",
    authDomain: "strata-e9a39.firebaseapp.com",
    projectId: "strata-e9a39",
    storageBucket: "strata-e9a39.firebasestorage.app",
    messagingSenderId: "1004846780290",
    appId: "1:1004846780290:web:8c70fe6baaaeab536dc99b"
  };

  const accountIcon = document.querySelector(".account-icon");
  if (!accountIcon || !window.firebase) return;

  firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch((error) => console.warn("Strata auth persistence:", error));

  const modal = document.createElement("div");
  modal.className = "account-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="account-backdrop" data-account-close></div>
    <section class="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <button class="account-close" type="button" aria-label="Close account dialog" data-account-close>×</button>
      <div class="account-dialog-header">
        <p class="account-kicker">Your Strata account</p>
        <h2 id="account-title">Sign in to Strata</h2>
        <p class="account-subtitle">Save your details and keep your account ready for future orders.</p>
      </div>
      <div class="account-view account-view--signed-out">
        <button class="auth-provider auth-provider--google" type="button" data-provider="google"><span class="provider-mark">G</span><span>Continue with Google</span></button>
        <div class="auth-provider-row">
          <button class="auth-provider auth-provider--secondary" type="button" data-provider="microsoft"><span class="provider-mark provider-mark--windows">▦</span><span>Microsoft</span></button>
          <button class="auth-provider auth-provider--secondary" type="button" data-provider="apple"><span class="provider-mark provider-mark--apple">●</span><span>Apple</span></button>
        </div>
        <div class="auth-divider"><span>or use email</span></div>
        <form class="account-form" data-email-form>
          <label>Email address<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>
          <label>Password<input name="password" type="password" minlength="6" autocomplete="current-password" required placeholder="At least 6 characters"></label>
          <button class="account-submit" type="submit">Sign in or create account</button>
        </form>
        <button class="account-switch" type="button" data-account-mode>New here? Create an account</button>
      </div>
      <div class="account-view account-view--signed-in" hidden>
        <div class="account-profile-summary"><div class="account-avatar" data-avatar> S </div><div><strong data-user-name>Strata member</strong><span data-user-email></span></div></div>
        <form class="account-form" data-profile-form>
          <label>Nickname<input name="displayName" type="text" maxlength="60" autocomplete="nickname" placeholder="How should we call you?"></label>
          <label>Profile picture URL <span class="account-optional">optional</span><input name="photoURL" type="url" autocomplete="url" placeholder="https://…"></label>
          <button class="account-submit" type="submit">Save profile</button>
        </form>
        <button class="account-signout" type="button" data-signout>Sign out</button>
      </div>
      <p class="account-status" role="status" aria-live="polite"></p>
    </section>`;
  document.body.append(modal);

  const signedOutView = modal.querySelector(".account-view--signed-out");
  const signedInView = modal.querySelector(".account-view--signed-in");
  const status = modal.querySelector(".account-status");
  const title = modal.querySelector("#account-title");
  const emailForm = modal.querySelector("[data-email-form]");
  const profileForm = modal.querySelector("[data-profile-form]");
  let accountMode = "signin";
  let currentUser = null;

  const setStatus = (message = "", isError = false) => {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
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
  };

  const renderUser = (user) => {
    currentUser = user;
    updateAccountIcon(user);
    signedOutView.hidden = Boolean(user);
    signedInView.hidden = !user;
    title.textContent = user ? "Your Strata account" : "Sign in to Strata";
    if (user) {
      modal.querySelector("[data-user-name]").textContent = user.displayName || "Strata member";
      modal.querySelector("[data-user-email]").textContent = user.email || "Anonymous guest";
      modal.querySelector("[data-avatar]").innerHTML = safePhotoURL(user.photoURL) ? `<img src="${safePhotoURL(user.photoURL)}" alt="">` : initials(user);
      profileForm.elements.displayName.value = user.displayName || "";
      profileForm.elements.photoURL.value = user.photoURL || "";
    }
  };

  const openModal = () => {
    modal.hidden = false;
    document.body.classList.add("account-modal-open");
    setStatus();
    modal.querySelector(currentUser ? "[data-profile-form] input" : "[data-email-form] input")?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("account-modal-open");
  };

  const setBusy = (busy) => {
    modal.querySelectorAll("button, input").forEach((control) => { control.disabled = busy; });
  };

  accountIcon.addEventListener("click", (event) => { event.preventDefault(); openModal(); });
  modal.querySelectorAll("[data-account-close]").forEach((element) => element.addEventListener("click", closeModal));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

  modal.querySelector("[data-account-mode]").addEventListener("click", () => {
    accountMode = accountMode === "signin" ? "signup" : "signin";
    emailForm.querySelector("button").textContent = accountMode === "signin" ? "Sign in or create account" : "Create account";
    modal.querySelector("[data-account-mode]").textContent = accountMode === "signin" ? "New here? Create an account" : "Already have an account? Sign in";
    emailForm.elements.password.autocomplete = accountMode === "signin" ? "current-password" : "new-password";
    setStatus();
  });

  emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus("Working…");
    const email = emailForm.elements.email.value.trim();
    const password = emailForm.elements.password.value;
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
      if (!result.user.displayName) {
        title.textContent = "Finish your Strata profile";
      }
      setStatus("Signed in.");
    } catch (error) {
      setStatus(friendlyError(error), true);
    } finally {
      setBusy(false);
    }
  });

  modal.querySelectorAll("[data-provider]").forEach((button) => button.addEventListener("click", async () => {
    const providerName = button.dataset.provider;
    const providers = {
      google: () => new firebase.auth.GoogleAuthProvider(),
      microsoft: () => new firebase.auth.OAuthProvider("microsoft.com"),
      apple: () => new firebase.auth.OAuthProvider("apple.com")
    };
    setBusy(true);
    setStatus(`Opening ${providerName} sign-in…`);
    try {
      await auth.signInWithPopup(providers[providerName]());
      setStatus("Signed in.");
    } catch (error) {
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
      setStatus("Profile saved.");
    } catch (error) {
      setStatus(friendlyError(error), true);
    } finally {
      setBusy(false);
    }
  });

  modal.querySelector("[data-signout]").addEventListener("click", async () => {
    await auth.signOut();
    setStatus("Signed out.");
  });

  auth.onAuthStateChanged(renderUser);
})();
