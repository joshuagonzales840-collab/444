(function () {
  "use strict";
  function onReady(callback) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback, { once: true });
    else callback();
  }

  onReady(() => {
    const guestLinks = document.querySelectorAll("[data-session-guest]");
    const signedInLinks = document.querySelectorAll("[data-session-auth]");
    const logoutLinks = document.querySelectorAll("[data-session-logout]");
    const adminLinks = document.querySelectorAll("[data-session-admin]");
    const api = window.shopFirebase;
    if (!api) {
      console.error("Firebase did not initialize; account navigation is unavailable.");
      return;
    }

    api.onAuthStateChanged((user) => {
      guestLinks.forEach((link) => { link.hidden = Boolean(user); });
      signedInLinks.forEach((link) => { link.hidden = !user; });
      logoutLinks.forEach((link) => { link.hidden = !user; });
      adminLinks.forEach((link) => { link.hidden = !api.isAdmin(user); });
    });

    logoutLinks.forEach((link) => {
      link.addEventListener("click", async (event) => {
        event.preventDefault();
        link.setAttribute("aria-disabled", "true");
        try {
          await api.logout();
          window.location.href = "account.html";
        } catch (error) {
          link.removeAttribute("aria-disabled");
          window.alert(error.message || "Could not sign out.");
        }
      });
    });
  });
})();
