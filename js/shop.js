/**
 * skambkordixShop – products, cart + checkout
 * Uses localStorage for cart persistence.
 */
(function () {
  "use strict";

  const CART_KEY = "Skate_bb_cart";
  const COUPON_KEY = "Skate_bb_coupon";

  let PRODUCTS = [
    {
      id: "sneaker",
      name: "sneaker",
      price: 1,
      category: "signature",
      status: "new",
      image: "img/sneaker.jpg",
      description: "LIG-ON ra 100 percent",
    },
    {
      id: "skateboardSetup",
      name: "skateboardSetup",
      price: 1,
      category: "signature",
      status: "popular",
      image: "img/skateboardSetup.jpg",
      description: "LIG-ON ra 100 percent",
    },
    {
      id: "ST",
      name: "santacruz",
      price: 1,
      category: "signature",
      status: "",
      image: "img/santacruzSetUp.jpg",
      description: "LIG-ON ra 100 percent",
    },
    {
      id: "giannis-freak-6",
      name: "thrasher-short",
      price: 1,
      category: "signature",
      status: "sale",
      image: "img/thrasher-short.jpg",
      description: "LIG-ON ra 100 percent",
    },
    {
      id: "ja-2",
      name: "independentSetUp",
      price: 1,
      category: "elite",
      status: "new",
      image: "img/independentSetUp.jpg",
      description: "A bouncy, locked-in shoe for explosive first steps and sudden direction changes.",
    },
    {
      id: "Converse",
      name: "Converse",
      price: 1,
      category: "elite",
      status: "",
      image: "img/converse.jpg",
      description: "LIG-ON ni badi.",
    },
    {
      id: "DICKIES",
      name: "DICKIES",
      price: 1,
      category: "elite",
      status: "popular",
      image: "img/dickies.jpg",
      description: "From the word Dickies.",
    },
    {
      id: "Thrasher hoodie",
      name: "thrasher-hoodie",
      price: 1,
      category: "elite",
      status: "new",
      image: "img/thrasher-hoodie.jpg",
      description: "Elite-level traction and energy return for sharp cuts and high-tempo play.",
    },
    {
      id: "purple-skull-skateboard",
      name: "Purple Skull Skateboard Setup",
      price: 1,
      category: "signature",
      status: "new",
      image: "img/product-1.jpg",
      description: "Purple skull graphic skateboard setup.",
    },
    {
      id: "thrasher-skateboard-setup",
      name: "Thrasher Skateboard Setup",
      price: 1,
      category: "signature",
      status: "popular",
      image: "img/products/thrasherSetUp.jpg",
      description: "Thrasher graphic skateboard setup.",
    },
    {
      id: "skate-shoes-upload",
      name: "Skate Shoes",
      price: 1,
      category: "elite",
      status: "",
      image: "img/products/bago-89280c87.jpg",
      description: "Skate shoes from the product image folder.",
    },
  ];

  window.SHOP_PRODUCTS = PRODUCTS;

  /* ---------- helpers ---------- */
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(COUPON_KEY);
    updateCartCount();
  }

  function formatPeso(n) {
    return "₱" + Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function cartSubtotal(cart) {
    return cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll(".cart-count").forEach((el) => {
      el.textContent = count;
    });
  }

  function showToast(msg) {
    let t = document.querySelector(".shop-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "shop-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("is-visible");
    setTimeout(() => t.classList.remove("is-visible"), 2500);
  }

  async function saveOrder(order) {
    if (!window.shopFirebase || !window.shopFirebase.currentUser) {
      throw new Error("Please sign in before placing your order.");
    }
    order.dbOrderId = await window.shopFirebase.saveOrder(order);
    order.paymentStatus = order.method === "cod" ? "unpaid" : "pending";
    order.orderStatus = "pending";
  }

  function fillSignedInCustomer() {
    if (!document.getElementById("checkout-form")) return;
    const user = window.shopFirebase && window.shopFirebase.currentUser;
    if (!user) return;
    const name = document.getElementById("order-name");
    const email = document.getElementById("order-email");
    if (name && !name.value) name.value = user.displayName || "";
    if (email && !email.value) {
      email.value = user.email || "";
    }
  }

  /* ---------- cart page ---------- */
  function renderCartPage() {
    const body = document.getElementById("cart-table-body");
    if (!body) return;

    const cart = getCart();
    if (!cart.length) {
      body.innerHTML = `<tr><td colspan="5" class="empty-cart">Your cart is empty. <a href="categories.html">Shop now</a></td></tr>`;
      setTotals(0, 0, 0);
      return;
    }

    body.innerHTML = cart
      .map(
        (item, idx) => `
      <tr data-idx="${idx}">
        <td class="product-col">
          <img src="${item.image || "img/products/product-1.jpg"}" alt="">
          <div class="p-title">
            <h5>${item.name}</h5>
          </div>
        </td>
        <td>${formatPeso(item.price)}</td>
        <td class="quan">
          <input type="number" min="1" max="20" value="${item.qty}" class="cart-qty" data-idx="${idx}">
        </td>
        <td>${formatPeso(item.price * item.qty)}</td>
        <td><a href="#" class="remove-item" data-idx="${idx}">×</a></td>
      </tr>`
      )
      .join("");

    const sub = cartSubtotal(cart);
    const discount = getDiscount(sub);
    setTotals(sub, 0, discount);

    body.querySelectorAll(".cart-qty").forEach((inp) => {
      inp.addEventListener("change", () => {
        const cart = getCart();
        const i = +inp.dataset.idx;
        cart[i].qty = Math.max(1, Math.min(20, +inp.value || 1));
        saveCart(cart);
        renderCartPage();
      });
    });

    body.querySelectorAll(".remove-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const cart = getCart();
        cart.splice(+btn.dataset.idx, 1);
        saveCart(cart);
        renderCartPage();
        showToast("Item removed");
      });
    });
  }

  function getDiscount(sub) {
    const code = (localStorage.getItem(COUPON_KEY) || "").toUpperCase();
    if (code === "HOOPS20") return Math.round(sub * 0.2 * 100) / 100;
    return 0;
  }

  function setTotals(sub, ship, disc) {
    const total = Math.max(0, sub + ship - disc);
    const el = (id, v) => {
      const n = document.getElementById(id);
      if (n) n.textContent = formatPeso(v);
    };
    el("cart-subtotal", sub);
    el("cart-shipping", ship);
    el("cart-discount", disc);
    el("cart-total", total);
  }

  /* ---------- checkout summary ---------- */
  function renderCheckoutSummary() {
    const box = document.getElementById("checkout-summary");
    if (!box) return;

    const cart = getCart();
    if (!cart.length) {
      box.innerHTML = `<p class="empty-cart">Cart is empty</p>`;
      return;
    }

    const sub = cartSubtotal(cart);
    const disc = getDiscount(sub);
    const total = Math.max(0, sub - disc);

    let html = cart
      .map(
        (i) => `
      <div class="cart-item">
        <span class="product-name">${i.name} × ${i.qty}</span>
        <p>${formatPeso(i.price * i.qty)}</p>
      </div>`
      )
      .join("");

    html += `
      <div class="cart-total">
        <span>Total</span>
        <p>${formatPeso(total)}</p>
      </div>`;
    box.innerHTML = html;
  }

  /* ---------- payment UI toggle ---------- */
  function setupPaymentToggle() {
    const gcashRadio = document.getElementById("pay-gcash");
    const codRadio = document.getElementById("pay-cod");
    const gcashNote = document.getElementById("gcash-note");
    const codNote = document.getElementById("cod-note");

    if (!gcashRadio || !codRadio) return;

    function sync() {
      const isGcash = gcashRadio.checked;
      if (gcashNote) gcashNote.hidden = !isGcash;
      if (codNote) codNote.hidden = isGcash;
    }

    gcashRadio.addEventListener("change", sync);
    codRadio.addEventListener("change", sync);
    sync();
  }

  /* ---------- payment status ---------- */
  let orderFinished = false;

  function setPaymentStatus(state, message) {
    const el = document.getElementById("payment-status");
    if (!el) return;
    el.className = "payment-status status-" + state;
    const text = el.querySelector(".status-text");
    if (!text) return;
    if (message) text.textContent = message;
    else if (state === "pending") text.textContent = "Connecting to PayMongo…";
    else if (state === "processing") text.textContent = "Waiting for GCash scan…";
    else if (state === "success") text.textContent = "Payment successful ✓";
    else if (state === "failed") text.textContent = "Payment failed";
  }

  function closeGcashQR() {
    const overlay = document.getElementById("paymongo-overlay");
    if (!overlay) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
  }

  function buildOrderSnapshot(name, email, method, extras) {
    const extra = extras || {};
    const cart = extra.items || getCart();
    const sub = extra.sub != null ? extra.sub : cartSubtotal(cart);
    const discount = extra.discount != null ? extra.discount : getDiscount(sub);
    const total = extra.total != null ? extra.total : Math.max(0, sub - discount);
    return {
      name: name || extra.name || "Customer",
      email: email || extra.email || "",
      phone: extra.phone || (document.getElementById("order-phone") || {}).value?.trim() || "",
      address: extra.address || (document.getElementById("order-address") || {}).value?.trim() || "",
      method: method || extra.method || "gcash",
      items: cart.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
      sub,
      discount,
      total,
      paymentIntentId: extra.paymentIntentId || "",
      clientKey: extra.clientKey || "",
      requestToken: extra.requestToken || window.crypto.randomUUID(),
      date: extra.date || Date.now(),
    };
  }

  function formatOrderDate(ts) {
    return new Date(ts).toLocaleString("en-PH", {
      timeZone: "Asia/Manila",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function paymentLabel(method) {
    return method === "cod" ? "Cash on Delivery" : "GCash via PayMongo (paid)";
  }

  function setReceiptStatus(message) {
    const el = document.querySelector(".order-receipt-status");
    if (el) el.textContent = message || "";
  }

  async function sendOrderReceipt(order) {
    const config = window.orderEmailConfig;
    if (!window.emailjs || !config || !config.publicKey || !config.serviceId || !config.templateId || !config.adminEmail) {
      setReceiptStatus("Your order is saved, but email is not fully configured yet. Check the EmailJS settings in js/email-config.js.");
      return;
    }

    setReceiptStatus("Sending order emails…");
    const orderDetails = [
      `Order: #${order.dbOrderId}`,
      `Date: ${formatOrderDate(order.date)}`,
      `Customer: ${order.name}`,
      `Payment: ${paymentLabel(order.method)}`,
      "",
      "Items:",
      ...order.items.map((item) => `- ${item.name} x ${item.qty}: ${formatPeso(item.price * item.qty)}`),
      "",
      `Subtotal: ${formatPeso(order.sub)}`,
      `Discount: ${formatPeso(order.discount || 0)}`,
      `Total: ${formatPeso(order.total)}`,
    ].join("\n");

    const sameRecipient = order.email.toLowerCase() === config.adminEmail.toLowerCase();
    const messages = sameRecipient
      ? [{ label: "customer confirmation and store notification", email: order.email }]
      : [
          { label: "customer confirmation", email: order.email },
          { label: "store order notification", email: config.adminEmail },
        ];
    const results = await Promise.allSettled(
      messages.map(({ email }) =>
        window.emailjs.send(
          config.serviceId,
          config.templateId,
          {
            to_email: email,
            customer_name: order.name,
            order_id: order.dbOrderId,
            order_details: orderDetails,
          },
          { publicKey: config.publicKey }
        )
      )
    );

    const succeeded = [];
    const failed = [];
    results.forEach((result, index) => {
      const message = messages[index];
      if (result.status === "fulfilled") {
        succeeded.push(`${message.label} sent to ${message.email}`);
      } else {
        console.error(`EmailJS could not send the ${message.label}:`, result.reason);
        failed.push(`${message.label} to ${message.email}`);
      }
    });

    const status = [
      succeeded.length ? `Email sent: ${succeeded.join("; ")}.` : "",
      failed.length ? `Failed to send: ${failed.join("; ")}. Check the EmailJS history and SMTP login.` : "",
    ].filter(Boolean).join(" ");
    setReceiptStatus(`Your order is saved. ${status}`);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function printCompletedReceipt() {
    const order = window.lastCompletedOrder;
    if (!order) return;

    const receiptWindow = window.open("", "_blank", "width=800,height=600");
    if (!receiptWindow) {
      showToast("Allow popups to print your receipt");
      return;
    }

    const itemRows = order.items.map((item) =>
      `<tr>
        <td>${escapeHtml(item.name)}</td>
        <td style="text-align:center">${item.qty}</td>
        <td style="text-align:right">${formatPeso(item.price * item.qty)}</td>
      </tr>`
    ).join("");

    receiptWindow.document.write(`<!doctype html>
      <html>
        <head>
          <title>Receipt - Order #${order.dbOrderId}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #222; max-width: 760px; margin: 32px auto; }
            h1 { margin-bottom: 4px; }
            .meta { margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border-bottom: 1px solid #ddd; padding: 10px 8px; }
            th { text-align: left; }
            .totals { margin-top: 20px; text-align: right; }
            .print-actions { margin-top: 24px; }
            @media print {
              .print-actions { display: none; }
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <h1>Skambordix Skate Shop</h1>
          <p>Official Order Receipt</p>
          <div class="meta">
            <strong>Order #${order.dbOrderId}</strong><br>
            Customer: ${escapeHtml(order.name)}<br>
            Date: ${escapeHtml(formatOrderDate(order.date))}<br>
            Payment: ${escapeHtml(paymentLabel(order.method))}
          </div>
          <table>
            <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Amount</th></tr></thead>
            <tbody>${itemRows}</tbody>
          </table>
          <div class="totals">
            Subtotal: ${formatPeso(order.sub)}<br>
            Discount: ${formatPeso(order.discount || 0)}<br>
            <strong>Total: ${formatPeso(order.total)}</strong>
          </div>
          <div class="print-actions">
            <button type="button" onclick="window.print()">Print receipt</button>
          </div>
        </body>
      </html>`);
    receiptWindow.document.close();
  }

  function setupPrintReceipt() {
    const button = document.getElementById("print-receipt");
    if (button) button.addEventListener("click", printCompletedReceipt);
  }

  async function finishOrder(order) {
    if (orderFinished) return;
    orderFinished = true;
    try {
      await saveOrder(order);
    } catch (error) {
      orderFinished = false;
      const message = error && error.message ? error.message : "Could not save your order.";
      setReceiptStatus(message + " Your cart has been kept; retry without paying again.");
      showToast(message);
      return;
    }

    const name = order.name;
    const method = order.method;
    clearCart();

    const form = document.getElementById("checkout-form");
    const success = document.getElementById("order-success");
    if (form) form.hidden = true;
    if (success) {
      success.hidden = false;
      const copy = success.querySelector(".order-success-copy");
      if (copy) {
        copy.textContent =
          method === "cod"
            ? `Thanks ${name}! Order #${order.dbOrderId} is confirmed. Pay cash on delivery.`
              : `Thanks ${name}! Order #${order.dbOrderId} was recorded. Payment is pending confirmation.`;
      }
      const printButton = document.getElementById("print-receipt");
      if (printButton) {
        printButton.hidden = false;
        printButton.dataset.orderId = String(order.dbOrderId);
      }
    }
    window.lastCompletedOrder = order;
    showToast("Order placed — cart cleared");
    await sendOrderReceipt(order);
  }

  function setupCheckoutForm() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = false;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = (document.getElementById("order-name") || {}).value?.trim() || "";
      const email = (document.getElementById("order-email") || {}).value?.trim() || "";
      const phone = (document.getElementById("order-phone") || {}).value?.trim() || "";
      const address = (document.getElementById("order-address") || {}).value?.trim() || "";
      const method = (document.querySelector('input[name="payment"]:checked') || {}).value || "gcash";
      if (!window.shopFirebase || !window.shopFirebase.currentUser) {
        showToast("Sign in to place an order.");
        window.location.href = "account.html#login";
        return;
      }

      let ok = true;
      form.querySelectorAll(".field-error").forEach((n) => n.remove());
      form.querySelectorAll(".is-invalid").forEach((n) => n.classList.remove("is-invalid"));
      const errorSummary = document.getElementById("checkout-error-summary");
      if (errorSummary) {
        errorSummary.hidden = true;
        errorSummary.textContent = "";
      }

      function fail(id, msg) {
        const input = document.getElementById(id);
        if (!input) return;
        input.classList.add("is-invalid");
        const err = document.createElement("span");
        err.className = "field-error";
        err.textContent = msg;
        input.insertAdjacentElement("afterend", err);
        ok = false;
      }

      if (!name || name.length < 2) fail("order-name", "Enter your full name");
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("order-email", "Enter a valid email");
      if (!phone || phone.length < 7) fail("order-phone", "Enter a valid phone number");
      if (!address || address.length < 5) fail("order-address", "Enter your delivery address");

      const cart = getCart();
      if (!cart.length) {
        showToast("Cart is empty");
        return;
      }

      if (!ok) {
        if (errorSummary) {
          errorSummary.textContent = "Please complete all required fields before placing your order.";
          errorSummary.hidden = false;
        }
        return;
      }

      const sub = cartSubtotal(cart);
      const discount = getDiscount(sub);
      const total = Math.max(0, sub - discount);
      const order = buildOrderSnapshot(name, email, method, {
        items: cart,
        sub,
        discount,
        total,
        phone,
        address,
      });
      orderFinished = false;

      if (method !== "cod") {
        setPaymentStatus("failed", "Online payments are not configured. Please choose Cash on Delivery.");
        showToast("GCash payments are not configured yet.");
        return;
      }
      await finishOrder(order);
    });

    const overlay = document.getElementById("paymongo-overlay");
    if (overlay) {
      overlay.querySelector("[data-cancel-pay]")?.addEventListener("click", closeGcashQR);
    }
  }

  /* ---------- cart page buttons ---------- */
  function setupCartButtons() {
    document.querySelector(".clear-btn")?.addEventListener("click", () => {
      clearCart();
      renderCartPage();
      showToast("Cart cleared");
    });

    document.querySelector(".update-btn")?.addEventListener("click", () => {
      renderCartPage();
      showToast("Cart updated");
    });

    const couponInput = document.getElementById("coupon-code");
    if (couponInput) {
      couponInput.addEventListener("change", () => {
        const code = couponInput.value.trim().toUpperCase();
        if (code === "HOOPS20") {
          localStorage.setItem(COUPON_KEY, code);
          showToast("Coupon HOOPS20 applied (−20%)");
        } else if (code) {
          localStorage.removeItem(COUPON_KEY);
          showToast("Invalid coupon");
        } else {
          localStorage.removeItem(COUPON_KEY);
        }
        renderCartPage();
      });
    }
  }

  /* ---------- public: add to cart (for product pages) ---------- */
  window.addToCart = function (product) {
    const cart = getCart();
    const existing = cart.find((i) => i.id === product.id);
    if (existing) existing.qty += product.qty || 1;
    else cart.push({ ...product, qty: product.qty || 1 });
    saveCart(cart);
    showToast("Added to cart");
  };

  function findProduct(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  function addProductById(id, qty) {
    const product = findProduct(id);
    if (!product) return;
    window.addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: qty || 1,
    });
  }

  function productCardHtml(p) {
    const badge = p.status
      ? `<div class="p-status ${p.status}">${p.status}</div>`
      : "";
    return `
      <div class="col-lg-3 col-sm-6 mix ${p.category}">
        <div class="single-product-item">
          <figure>
            <a href="product-page.html?id=${encodeURIComponent(p.id)}" class="product-image-btn">
              <img src="${p.image}" alt="${p.name}">
            </a>
            ${badge}
          </figure>
          <div class="product-text">
            <a href="product-page.html?id=${encodeURIComponent(p.id)}"><h6>${p.name}</h6></a>
            <p>${formatPeso(p.price)}</p>
            <button type="button" class="add-to-cart-btn" data-add-id="${p.id}">Add to cart</button>
          </div>
        </div>
      </div>`;
  }

  function sortedProducts(list, sort) {
    const items = list.slice();
    if (sort === "price" || sort === "price-asc") items.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") items.sort((a, b) => b.price - a.price);
    else if (sort === "newest") items.reverse();
    return items;
  }

  function bindAddButtons(root) {
    (root || document).querySelectorAll("[data-add-id]").forEach((btn) => {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const qty = Number((document.getElementById("product-qty") || {}).value) || 1;
        addProductById(btn.getAttribute("data-add-id"), qty);
      });
    });
  }

  function renderProductGrid(container, products) {
    if (!container) return;
    if (!products.length) {
      container.innerHTML = `<div class="col-12"><p class="empty-cart">No products found.</p></div>`;
      return;
    }
    container.innerHTML = products.map(productCardHtml).join("");
    bindAddButtons(container);
  }

  function renderShopPage() {
    const list = document.getElementById("shop-product-list");
    if (!list) return;

    const countEl = document.querySelector(".categories-filter .cf-right span");
    const sortEl = document.querySelector(".categories-filter select.sort");

    function paint() {
      const sort = (sortEl && sortEl.value) || "";
      const items = sortedProducts(PRODUCTS, sort);
      renderProductGrid(list, items);
      if (countEl) countEl.textContent = items.length + " Products";
    }

    if (sortEl) {
      sortEl.addEventListener("change", paint);
    }
    paint();
  }

  function renderHomeProducts() {
    const list = document.getElementById("product-list");
    if (!list) return;
    renderProductGrid(list, PRODUCTS);
    if (window.mixitup && !list.dataset.mixitup) {
      window.mixitup(list);
      list.dataset.mixitup = "1";
    }
  }

  function renderRelatedProducts() {
    const list = document.getElementById("related-product-list");
    if (!list) return;
    const params = new URLSearchParams(window.location.search);
    const currentId = params.get("id") || "lebron-xxi";
    const related = PRODUCTS.filter((p) => p.id !== currentId).slice(0, 4);
    renderProductGrid(list, related);
  }

  function renderProductDetail() {
    const page = document.getElementById("product-detail-page");
    if (!page) return;

    const params = new URLSearchParams(window.location.search);
    const product = findProduct(params.get("id") || "lebron-xxi") || PRODUCTS[0];

    const title = page.querySelector(".product-content h2");
    const price = page.querySelector(".pc-meta h5");
    const desc = page.querySelector(".product-content > p");
    const addBtn = page.querySelector("[data-add-id]");
    page.querySelectorAll(".product-img img").forEach((img) => {
      img.src = product.image;
      img.alt = product.name;
    });
    if (title) title.textContent = product.name;
    if (price) price.textContent = formatPeso(product.price);
    if (desc) desc.textContent = product.description;
    if (addBtn) addBtn.setAttribute("data-add-id", product.id);

    const crumb = document.querySelector(".page-breadcrumb .active");
    if (crumb) crumb.textContent = product.name;
  }

  /* ---------- init ---------- */
  async function loadStoreProducts() {
    if (!window.shopFirebase) throw new Error("Firebase did not initialize.");
    const custom = await window.shopFirebase.listProducts();
    if (custom.length) PRODUCTS = [...PRODUCTS, ...custom];
    window.SHOP_PRODUCTS = PRODUCTS;
  }

  function onReady(callback) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback, { once: true });
    else callback();
  }

  onReady(async () => {
    updateCartCount();
    fillSignedInCustomer();
    if (window.shopFirebase && window.shopFirebase.onAuthStateChanged) {
      window.shopFirebase.onAuthStateChanged(fillSignedInCustomer);
    }
    try {
      await loadStoreProducts();
    } catch (error) {
      console.error("Could not load shared products:", error);
      showToast("Could not load shared products. Check Firebase setup.");
    }
    renderShopPage();
    renderHomeProducts();
    renderProductDetail();
    renderRelatedProducts();
    renderCartPage();
    renderCheckoutSummary();
    setupPaymentToggle();
    setupCheckoutForm();
    setupPrintReceipt();
    setupCartButtons();
    bindAddButtons(document);
  });
})();