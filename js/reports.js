(function () {
  "use strict";
  const form = document.getElementById("reports-filter");
  const content = document.getElementById("reports-content");
  const login = document.getElementById("reports-login");
  const message = document.getElementById("reports-message");
  const ordersBody = document.getElementById("reports-orders-body");
  const emptyMessage = document.getElementById("reports-empty");
  const currency = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
  const from = document.getElementById("date-from");
  const to = document.getElementById("date-to");

  function localDate(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }

  function showMessage(text) { message.textContent = text; }

  async function load(api) {
    showMessage("");
    const orders = await api.listOrders(false);
    const filtered = orders.filter((order) => {
      const date = localDate(new Date(order.date));
      return date >= from.value && date <= to.value;
    });
    const sales = filtered.filter((order) => order.orderStatus !== "cancelled");
    document.getElementById("reports-scope").textContent = "Your order and sales totals for the selected date range.";
    document.getElementById("order-count").textContent = filtered.length.toLocaleString("en-PH");
    document.getElementById("sales-total").textContent = currency.format(sales.reduce((sum, order) => sum + order.total, 0));
    document.getElementById("paid-sales-total").textContent = currency.format(sales.filter((order) => order.paymentStatus === "paid").reduce((sum, order) => sum + order.total, 0));
    document.getElementById("report-date-range").textContent = from.value + " to " + to.value;
    ordersBody.replaceChildren();
    filtered.forEach((order) => {
      const row = document.createElement("tr");
      [
        "#" + order.dbOrderId,
        new Date(order.date).toLocaleString("en-PH"),
        order.orderStatus,
        order.paymentStatus + " (" + order.method.toUpperCase() + ")",
        currency.format(order.total)
      ].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      ordersBody.appendChild(row);
    });
    emptyMessage.hidden = filtered.length !== 0;
  }

  const today = new Date();
  from.value = localDate(new Date(today.getFullYear(), today.getMonth(), 1));
  to.value = localDate(today);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (from.value > to.value) {
      showMessage("The start date must be on or before the end date.");
      return;
    }
    try { await load(window.shopFirebase); }
    catch (error) { showMessage(error.message || "Could not load reports."); }
  });
  document.getElementById("export-pdf").addEventListener("click", () => window.print());

  function onReady(callback) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback, { once: true });
    else callback();
  }

  onReady(() => {
    const api = window.shopFirebase;
    if (!api) {
      showMessage("Firebase did not initialize. Check your Firebase project configuration.");
      return;
    }
    api.onAuthStateChanged((user) => {
      login.hidden = Boolean(user);
      content.hidden = !user;
      if (user) load(api).catch((error) => showMessage(error.message || "Could not load reports."));
    });
  });
})();
