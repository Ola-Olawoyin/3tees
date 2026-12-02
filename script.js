/* ---------- 3tees Groceries ---------- */
(function () {
  "use strict";

  // ---------- Product data ----------
  const CATEGORY_LABELS = {
    "fruit-veg": "Fruit & Veg",
    "pantry": "Pantry",
    "meat-fish": "Meat & Fish",
    "dairy-bakery": "Dairy & Bakery",
    "drinks": "Drinks",
    "household": "Household & Baby"
  };

  const PRODUCTS = [
    // Fruit & veg
    { id: 1, name: "Ripe Avocados", unit: "Pack of 4", price: 2.49, cat: "fruit-veg", emoji: "🥑", tag: "Fresh" },
    { id: 2, name: "Vine Tomatoes", unit: "500g", price: 1.69, cat: "fruit-veg", emoji: "🍅" },
    { id: 3, name: "Sweet Mangoes", unit: "Each", price: 1.20, was: 1.60, cat: "fruit-veg", emoji: "🥭", tag: "Offer" },
    { id: 4, name: "Carrots", unit: "1kg", price: 0.89, cat: "fruit-veg", emoji: "🥕" },
    { id: 5, name: "Bananas", unit: "Bunch of 5", price: 1.05, cat: "fruit-veg", emoji: "🍌" },
    { id: 6, name: "Baby Spinach", unit: "250g", price: 1.45, cat: "fruit-veg", emoji: "🥬" },
    // Pantry
    { id: 7, name: "Long Grain Rice", unit: "5kg", price: 8.99, cat: "pantry", emoji: "🍚", tag: "Best seller" },
    { id: 8, name: "Spaghetti", unit: "500g", price: 1.10, cat: "pantry", emoji: "🍝" },
    { id: 9, name: "Sunflower Oil", unit: "2L", price: 4.50, was: 5.20, cat: "pantry", emoji: "🌻", tag: "Offer" },
    { id: 10, name: "Chopped Tomatoes", unit: "400g tin", price: 0.65, cat: "pantry", emoji: "🥫" },
    { id: 11, name: "Baked Beans", unit: "4 x 400g", price: 2.80, cat: "pantry", emoji: "🫘" },
    { id: 12, name: "Plain Flour", unit: "1.5kg", price: 1.35, cat: "pantry", emoji: "🌾" },
    // Meat & fish
    { id: 13, name: "Chicken Thighs", unit: "1kg", price: 5.20, cat: "meat-fish", emoji: "🍗", tag: "Butcher" },
    { id: 14, name: "Beef Mince 5%", unit: "500g", price: 4.40, cat: "meat-fish", emoji: "🥩" },
    { id: 15, name: "Salmon Fillets", unit: "Pack of 2", price: 5.99, cat: "meat-fish", emoji: "🐟" },
    { id: 16, name: "King Prawns", unit: "300g", price: 4.75, cat: "meat-fish", emoji: "🍤" },
    // Dairy & bakery
    { id: 17, name: "Whole Milk", unit: "2L", price: 1.55, cat: "dairy-bakery", emoji: "🥛" },
    { id: 18, name: "Free Range Eggs", unit: "Dozen", price: 2.60, cat: "dairy-bakery", emoji: "🥚" },
    { id: 19, name: "Mature Cheddar", unit: "350g", price: 3.30, was: 3.90, cat: "dairy-bakery", emoji: "🧀", tag: "Offer" },
    { id: 20, name: "Sourdough Loaf", unit: "Each", price: 2.40, cat: "dairy-bakery", emoji: "🍞", tag: "Baked today" },
    { id: 21, name: "Butter", unit: "250g", price: 2.15, cat: "dairy-bakery", emoji: "🧈" },
    // Drinks
    { id: 22, name: "Orange Juice", unit: "1L", price: 1.99, cat: "drinks", emoji: "🍊" },
    { id: 23, name: "Sparkling Water", unit: "6 x 500ml", price: 2.10, cat: "drinks", emoji: "💧" },
    { id: 24, name: "Green Tea", unit: "80 bags", price: 3.25, cat: "drinks", emoji: "🍵" },
    { id: 25, name: "Ground Coffee", unit: "227g", price: 3.95, cat: "drinks", emoji: "☕" },
    // Household & baby
    { id: 26, name: "Washing-up Liquid", unit: "500ml", price: 1.25, cat: "household", emoji: "🧼" },
    { id: 27, name: "Kitchen Roll", unit: "Pack of 4", price: 3.50, cat: "household", emoji: "🧻" },
    { id: 28, name: "Baby Wipes", unit: "Pack of 72", price: 1.80, cat: "household", emoji: "👶" },
    { id: 29, name: "Nappies Size 4", unit: "Pack of 40", price: 6.50, was: 7.50, cat: "household", emoji: "🍼", tag: "Offer" }
  ];

  const DELIVERY_FEE = 4.99;
  const HALF_PRICE_THRESHOLD = 60;
  const STORAGE_KEY = "3tees-cart-v1";

  // ---------- State ----------
  const state = {
    cat: "all",
    query: "",
    sort: "featured",
    cart: loadCart()
  };

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = n => "£" + n.toFixed(2);

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); } catch (e) { /* storage unavailable */ }
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ---------- Products ----------
  function visibleProducts() {
    const q = state.query.trim().toLowerCase();
    let list = PRODUCTS.filter(p =>
      (state.cat === "all" || p.cat === state.cat) &&
      (!q || p.name.toLowerCase().includes(q) || CATEGORY_LABELS[p.cat].toLowerCase().includes(q))
    );
    switch (state.sort) {
      case "price-asc": list = list.slice().sort((a, b) => a.price - b.price); break;
      case "price-desc": list = list.slice().sort((a, b) => b.price - a.price); break;
      case "name": list = list.slice().sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return list;
  }

  function renderProducts() {
    const grid = $("#productGrid");
    const list = visibleProducts();
    $("#noResults").hidden = list.length > 0;
    grid.innerHTML = list.map((p, i) => `
      <article class="product" style="animation-delay:${Math.min(i, 12) * 30}ms">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <div class="product-img" aria-hidden="true">${p.emoji}</div>
        <div class="product-body">
          <span class="product-cat">${CATEGORY_LABELS[p.cat]}</span>
          <h4>${p.name}</h4>
          <p class="product-unit">${p.unit}</p>
          <div class="product-foot">
            <span class="price">${money(p.price)}${p.was ? `<s>${money(p.was)}</s>` : ""}</span>
            <button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to basket">Add +</button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function setCategory(cat) {
    state.cat = cat;
    $$("#filters .chip").forEach(c => c.classList.toggle("active", c.dataset.cat === cat));
    renderProducts();
  }

  // ---------- Cart ----------
  function cartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => ({ product: PRODUCTS.find(p => p.id === Number(id)), qty }))
      .filter(e => e.product && e.qty > 0);
  }

  function addToCart(id, delta = 1) {
    const next = (state.cart[id] || 0) + delta;
    if (next <= 0) delete state.cart[id];
    else state.cart[id] = Math.min(next, 99);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const entries = cartEntries();
    const count = entries.reduce((n, e) => n + e.qty, 0);
    const subtotal = entries.reduce((s, e) => s + e.product.price * e.qty, 0);
    let delivery = 0;
    if (subtotal > 0) delivery = subtotal >= HALF_PRICE_THRESHOLD ? DELIVERY_FEE / 2 : DELIVERY_FEE;

    const countEl = $("#cartCount");
    countEl.textContent = count;

    const itemsEl = $("#cartItems");
    if (!entries.length) {
      itemsEl.innerHTML = `<div class="cart-empty"><span>🛒</span><p>Your basket is empty.<br>Add some fresh goodies!</p></div>`;
    } else {
      itemsEl.innerHTML = entries.map(({ product: p, qty }) => `
        <div class="cart-line">
          <div class="thumb" aria-hidden="true">${p.emoji}</div>
          <div>
            <h5>${p.name}</h5>
            <small>${p.unit} · ${money(p.price)}</small>
            <div class="qty">
              <button data-dec="${p.id}" aria-label="Decrease quantity of ${p.name}">−</button>
              <span>${qty}</span>
              <button data-inc="${p.id}" aria-label="Increase quantity of ${p.name}">+</button>
            </div>
          </div>
          <div>
            <div class="line-price">${money(p.price * qty)}</div>
            <button class="remove" data-remove="${p.id}">Remove</button>
          </div>
        </div>
      `).join("");
    }

    $("#cartSubtotal").textContent = money(subtotal);
    $("#cartDelivery").textContent = subtotal === 0 ? "£0.00" : money(delivery);
    $("#cartTotal").textContent = money(subtotal + delivery);

    const hint = $("#cartHint");
    if (subtotal === 0) hint.textContent = "";
    else if (subtotal >= HALF_PRICE_THRESHOLD) hint.textContent = "🎉 You've unlocked half-price delivery!";
    else hint.textContent = `Spend ${money(HALF_PRICE_THRESHOLD - subtotal)} more for half-price delivery.`;
  }

  function openCart() {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#overlay").hidden = true;
    document.body.style.overflow = "";
  }

  // ---------- Navigation ----------
  function closeMenu() {
    $("#mainNav").classList.remove("open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
    $$(".has-dropdown").forEach(d => d.classList.remove("open"));
  }

  // ---------- Opening hours ----------
  const HOURS = { 0: [11, 17], 1: [8, 22], 2: [8, 22], 3: [8, 22], 4: [8, 22], 5: [8, 22], 6: [8, 22] };
  function updateHours() {
    const now = new Date();
    const day = now.getDay();
    $$("#hoursList li").forEach(li => li.classList.toggle("today", Number(li.dataset.day) === day));
    const [open, close] = HOURS[day];
    const h = now.getHours() + now.getMinutes() / 60;
    const status = $("#openStatus");
    const fmt = x => (x % 12 || 12) + (x >= 12 ? " PM" : " AM");
    if (h >= open && h < close) {
      status.textContent = `We're open now, until ${fmt(close)} today.`;
      status.className = "open-status open";
    } else {
      status.textContent = "We're closed right now. See you soon!";
      status.className = "open-status closed";
    }
  }

  // ---------- Testimonials ----------
  function initTestimonials() {
    const quotes = $$("#testimonials .quote");
    const dotsWrap = $("#quoteDots");
    let current = 0, timer;

    quotes.forEach((_, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Show testimonial ${i + 1}`);
      b.addEventListener("click", () => { show(i); restart(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$("button", dotsWrap);

    function show(i) {
      current = i;
      quotes.forEach((q, n) => q.classList.toggle("active", n === i));
      dots.forEach((d, n) => d.classList.toggle("active", n === i));
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => show((current + 1) % quotes.length), 6000);
    }
    show(0);
    restart();
  }

  // ---------- FAQ ----------
  function initFaq() {
    $("#faqList").addEventListener("click", e => {
      const btn = e.target.closest(".faq-q");
      if (!btn) return;
      const item = btn.parentElement;
      const answer = $(".faq-a", item);
      const willOpen = !item.classList.contains("open");
      $$(".faq-item.open").forEach(i => {
        i.classList.remove("open");
        $(".faq-q", i).setAttribute("aria-expanded", "false");
        $(".faq-a", i).style.maxHeight = null;
      });
      if (willOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  }

  // ---------- Newsletter ----------
  function initNewsletter() {
    $("#newsletterForm").addEventListener("submit", e => {
      e.preventDefault();
      const input = $("#newsEmail");
      const msg = $("#newsMsg");
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      if (!ok) {
        msg.textContent = "Please enter a valid email address.";
        input.focus();
        return;
      }
      msg.textContent = "🎉 You're all set! Watch your inbox for fresh deals.";
      input.value = "";
    });
  }

  // ---------- Events ----------
  function bindEvents() {
    // Filters
    $("#filters").addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (chip) setCategory(chip.dataset.cat);
    });

    // Category links anywhere on the page
    document.addEventListener("click", e => {
      const link = e.target.closest("[data-cat]");
      if (link && !link.classList.contains("chip")) {
        setCategory(link.dataset.cat);
        closeMenu();
      }
    });

    $("#searchInput").addEventListener("input", e => { state.query = e.target.value; renderProducts(); });
    $("#sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderProducts(); });

    // Add to cart
    $("#productGrid").addEventListener("click", e => {
      const btn = e.target.closest("[data-add]");
      if (!btn) return;
      const id = Number(btn.dataset.add);
      addToCart(id);
      const p = PRODUCTS.find(x => x.id === id);
      toast(`${p.emoji} ${p.name} added to basket`);
      const c = $("#cartCount");
      c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
    });

    // Cart drawer actions
    $("#cartItems").addEventListener("click", e => {
      const t = e.target;
      if (t.dataset.inc) addToCart(Number(t.dataset.inc), 1);
      else if (t.dataset.dec) addToCart(Number(t.dataset.dec), -1);
      else if (t.dataset.remove) { delete state.cart[t.dataset.remove]; saveCart(); renderCart(); }
    });
    $("#cartToggle").addEventListener("click", openCart);
    $("#cartClose").addEventListener("click", closeCart);
    $("#overlay").addEventListener("click", closeCart);
    $("#clearCart").addEventListener("click", () => { state.cart = {}; saveCart(); renderCart(); });
    $("#checkoutBtn").addEventListener("click", () => {
      if (!cartEntries().length) { toast("Your basket is empty"); return; }
      state.cart = {};
      saveCart();
      renderCart();
      closeCart();
      toast("✅ Thanks! This is a demo, so no order was placed.");
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { closeCart(); closeMenu(); }
    });

    // Mobile menu + dropdown
    $("#menuToggle").addEventListener("click", () => {
      const open = $("#mainNav").classList.toggle("open");
      $("#menuToggle").setAttribute("aria-expanded", String(open));
    });
    $(".dropdown-toggle").addEventListener("click", e => {
      e.stopPropagation();
      const parent = e.currentTarget.parentElement;
      const open = parent.classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", e => {
      if (!e.target.closest(".has-dropdown")) $$(".has-dropdown").forEach(d => d.classList.remove("open"));
      if (e.target.closest("#mainNav a")) closeMenu();
    });
  }

  // ---------- Init ----------
  function init() {
    $("#year").textContent = new Date().getFullYear();
    renderProducts();
    renderCart();
    bindEvents();
    initTestimonials();
    initFaq();
    initNewsletter();
    updateHours();
    setInterval(updateHours, 60000);
  }

  init();
})();
