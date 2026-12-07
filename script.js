/* =========================================
   VELOCEMART LAGOS — E-COMMERCE & MERCHANT OS
========================================= */

const VENDOR_WHATSAPP = "2348140987265";
const VALID_OWNER_PINS = ["1234", "1233"];
const STORAGE_KEY = "velocemart_lagos_v1";

const DEFAULT_DATA = {
  products: [
    {
      id: 1,
      name: "Veloce Pro ANC Wireless Earbuds",
      category: "Gadgets & Tech",
      price: 38000,
      stock: 14,
      variant: "Matte Obsidian",
      desc: "Active noise cancellation, 36-hour charging case, and crystal-clear call mics.",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 2,
      name: "Chrono Minimalist Steel Watch",
      category: "Fashion & Watches",
      price: 52000,
      stock: 4,
      variant: "Silver / Midnight Dial",
      desc: "Sapphire-coated glass, 5ATM water resistance, and brushed stainless steel link strap.",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 3,
      name: "20,000mAh Fast-Charge Power Bank",
      category: "Gadgets & Tech",
      price: 29500,
      stock: 19,
      variant: "Space Grey (22.5W PD)",
      desc: "Dual USB-C fast charging for iPhone, Samsung, and tablets with digital LED percentage display.",
      image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 4,
      name: "Executive Leather Travel Backpack",
      category: "Home & Lifestyle",
      price: 44000,
      stock: 7,
      variant: "Espresso Brown (16-inch Laptop)",
      desc: "Water-repellent full-grain vegan leather with padded laptop vault and luggage sleeve.",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"
    }
  ],
  orders: [
    {
      id: "VM-501",
      customer: "Chinedu Eze",
      phone: "0803 771 2094",
      shipping: "Lekki / VI / Ikoyi / Ajah (₦3,500)",
      payment: "WhatsApp Order & Instant Transfer",
      itemsSummary: "Veloce Pro ANC Wireless Earbuds (x1)",
      categoryBreakdown: { "Gadgets & Tech": 38000 },
      total: 41500,
      status: "Delivered",
      time: "Today, 12:20 PM"
    },
    {
      id: "VM-502",
      customer: "Zainab Abdullahi (Abuja)",
      phone: "0814 220 9931",
      shipping: "Nationwide Interstate Express (₦5,500)",
      payment: "Direct Bank Transfer (VeloceMart GTBank)",
      itemsSummary: "Chrono Minimalist Steel Watch (x1)",
      categoryBreakdown: { "Fashion & Watches": 52000 },
      total: 57500,
      status: "Shipped",
      time: "Today, 2:45 PM"
    }
  ]
};

let appState = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_DATA);
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
})();

let cart = [];
let wishlist = [];
let activeCategory = "All";
let searchQuery = "";
let appliedPromo = null;
let isOwnerUnlocked = false;
let uploadedCompressedImage = "";

const formatNaira = n => "₦" + Number(n).toLocaleString("en-NG");

const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    alert("Storage limit reached. Try uploading a smaller image or pasting an image URL.");
  }
};

/* =========================================
   1. RENDER CATALOG & WISHLIST
========================================= */
function renderCatalog() {
  const grid = document.getElementById("productGrid");
  const filtered = appState.products.filter(p => {
    const matchesCat = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery) ||
      p.desc.toLowerCase().includes(searchQuery) ||
      p.variant.toLowerCase().includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color:#71717a">No products match your search or category filter.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const stockClass = p.stock === 0 ? "out" : p.stock <= 5 ? "low" : "";
    const stockLabel = p.stock === 0 ? "Out of Stock" : p.stock <= 5 ? `Only ${p.stock} left` : `${p.stock} in stock`;
    const isSaved = wishlist.includes(p.id);

    return `
      <article class="prod-card">
        <div class="prod-img-wrap">
          <img src="${p.image}" alt="${p.name}" class="prod-img" data-qv="${p.id}" />
          <button type="button" class="wish-btn ${isSaved ? "saved" : ""}" data-wish="${p.id}" title="Save to Wishlist">
            ${isSaved ? "♥" : "♡"}
          </button>
          <span class="stock-pill ${stockClass}">${stockLabel}</span>
        </div>
        <div class="prod-body">
          <span class="prod-cat">${p.category} · ${p.variant}</span>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
          <div class="prod-foot">
            <strong class="prod-price">${formatNaira(p.price)}</strong>
            <button type="button" class="add-btn" data-add="${p.id}" ${p.stock === 0 ? "disabled" : ""}>
              ${p.stock === 0 ? "Sold Out" : "+ Add to Cart"}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderWishlist() {
  document.getElementById("wishCount").textContent = wishlist.length;
  const container = document.getElementById("wishlistContainer");
  if (wishlist.length === 0) {
    container.innerHTML = `<p style="color:#71717a;text-align:center;padding:2rem 0;">No saved items yet. Tap ♡ on any product.</p>`;
    return;
  }

  container.innerHTML = wishlist.map(id => {
    const p = appState.products.find(item => item.id === id);
    if (!p) return "";
    return `
      <div class="cart-row">
        <div>
          <strong>${p.name}</strong>
          <div style="font-size:0.8rem;color:#52525b">${formatNaira(p.price)}</div>
        </div>
        <div style="display:flex;gap:0.4rem">
          <button type="button" class="add-btn" data-add="${p.id}" ${p.stock === 0 ? "disabled" : ""}>Move to Cart</button>
          <button type="button" class="remove-item" data-wish="${p.id}">Remove</button>
        </div>
      </div>
    `;
  }).join("");
}

document.getElementById("categoryTabs").addEventListener("click", e => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.cat;
  renderCatalog();
});

document.getElementById("productSearch").addEventListener("input", e => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderCatalog();
});

/* =========================================
   2. QUICK VIEW, WISHLIST & CART ACTIONS
========================================= */
function addToCart(id) {
  const prod = appState.products.find(p => p.id === id);
  if (!prod || prod.stock <= 0) return;

  const existing = cart.find(c => c.id === id);
  if (existing) {
    if (existing.qty >= prod.stock) {
      alert(`Only ${prod.stock} unit(s) available in stock.`);
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ ...prod, qty: 1 });
  }

  renderCart();
  document.getElementById("wishlistDrawer").hidden = true;
  document.getElementById("quickViewModal").hidden = true;
  document.getElementById("cartDrawer").hidden = false;
}

document.getElementById("productGrid").addEventListener("click", e => {
  const addId = Number(e.target.dataset.add);
  const wishId = Number(e.target.dataset.wish);
  const qvId = Number(e.target.dataset.qv);

  if (addId) addToCart(addId);
  else if (wishId) {
    wishlist = wishlist.includes(wishId) ? wishlist.filter(w => w !== wishId) : [...wishlist, wishId];
    renderCatalog();
    renderWishlist();
  } else if (qvId) {
    const p = appState.products.find(item => item.id === qvId);
    if (!p) return;
    document.getElementById("quickViewContent").innerHTML = `
      <img src="${p.image}" alt="${p.name}" />
      <div style="display:flex;flex-direction:column;gap:0.65rem">
        <span class="pill" style="width:fit-content;margin:0">${p.category}</span>
        <h3>${p.name}</h3>
        <p style="font-size:0.9rem;color:#52525b">${p.desc}</p>
        <div style="font-size:0.84rem"><strong>Variant:</strong> ${p.variant} · <strong>Stock:</strong> ${p.stock} units</div>
        <strong style="font-size:1.35rem">${formatNaira(p.price)}</strong>
        <button type="button" class="btn-primary" id="qvAddBtn" ${p.stock === 0 ? "disabled" : ""}>
          ${p.stock === 0 ? "Out of Stock" : "+ Add to Cart"}
        </button>
      </div>
    `;
    document.getElementById("qvAddBtn").onclick = () => addToCart(p.id);
    document.getElementById("quickViewModal").hidden = false;
  }
});

document.getElementById("wishlistContainer").addEventListener("click", e => {
  const addId = Number(e.target.dataset.add);
  const wishId = Number(e.target.dataset.wish);
  if (addId) addToCart(addId);
  else if (wishId) {
    wishlist = wishlist.filter(w => w !== wishId);
    renderCatalog();
    renderWishlist();
  }
});

document.getElementById("closeQuickViewBtn").onclick = () => (document.getElementById("quickViewModal").hidden = true);
document.getElementById("openWishlistBtn").onclick = () => (document.getElementById("wishlistDrawer").hidden = false);
document.getElementById("closeWishlistBtn").onclick = () => (document.getElementById("wishlistDrawer").hidden = true);

/* =========================================
   3. CART & PROMO CODE ENGINE
========================================= */
function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  document.getElementById("cartCount").textContent = cart.reduce((sum, i) => sum + i.qty, 0);

  if (cart.length === 0) {
    container.innerHTML = `<p style="color:#71717a;text-align:center;padding:2rem 0;">Your cart is empty. Browse the catalog to add items!</p>`;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-row">
        <div>
          <strong>${item.name}</strong>
          <div style="font-size:0.8rem;color:#52525b">${formatNaira(item.price)} · ${item.variant}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-dec="${item.id}">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-inc="${item.id}">+</button>
          <button type="button" class="remove-item" data-rem="${item.id}">Remove</button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  let discount = 0;
  if (appliedPromo === "WELCOME10") discount = Math.round(subtotal * 0.1);
  else if (appliedPromo === "LAGOS2K" && subtotal >= 15000) discount = 2000;

  const discountRow = document.getElementById("discountRow");
  discountRow.hidden = discount === 0;
  document.getElementById("cartDiscount").textContent = "-" + formatNaira(discount);

  const shippingFee = Number(document.getElementById("shippingZoneSelect").value || 0);
  document.getElementById("cartSubtotal").textContent = formatNaira(subtotal);
  document.getElementById("cartShippingFee").textContent = formatNaira(shippingFee);
  document.getElementById("cartGrandTotal").textContent = formatNaira(Math.max(0, subtotal - discount) + shippingFee);
}

document.getElementById("applyPromoBtn").onclick = () => {
  const code = document.getElementById("promoCodeInput").value.trim().toUpperCase();
  const feedback = document.getElementById("promoFeedback");
  if (code === "WELCOME10" || code === "LAGOS2K") {
    appliedPromo = code;
    feedback.textContent = `Promo ${code} applied!`;
  } else {
    appliedPromo = null;
    feedback.textContent = "Invalid promo code. Try WELCOME10 or LAGOS2K.";
  }
  renderCart();
};

document.getElementById("cartItemsContainer").addEventListener("click", e => {
  const inc = Number(e.target.dataset.inc);
  const dec = Number(e.target.dataset.dec);
  const rem = Number(e.target.dataset.rem);

  if (inc) {
    const item = cart.find(c => c.id === inc);
    const stockItem = appState.products.find(p => p.id === inc);
    if (item && stockItem && item.qty < stockItem.stock) item.qty += 1;
  } else if (dec) {
    const item = cart.find(c => c.id === dec);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) cart = cart.filter(c => c.id !== dec);
    }
  } else if (rem) {
    cart = cart.filter(c => c.id !== rem);
  }
  renderCart();
});

document.getElementById("shippingZoneSelect").addEventListener("change", renderCart);
document.getElementById("openCartBtn").onclick = () => (document.getElementById("cartDrawer").hidden = false);
document.getElementById("closeCartBtn").onclick = () => (document.getElementById("cartDrawer").hidden = true);

/* =========================================
   4. CHECKOUT -> DEDUCT STOCK + WHATSAPP
========================================= */
document.getElementById("checkoutForm").addEventListener("submit", e => {
  e.preventDefault();
  if (cart.length === 0) {
    alert("Please add at least one product to your cart first.");
    return;
  }

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const payment = document.getElementById("paymentMethodSelect").value;
  const shipSelect = document.getElementById("shippingZoneSelect");
  const shippingFee = Number(shipSelect.value);
  const shippingLabel = shipSelect.options[shipSelect.selectedIndex].dataset.label;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = appliedPromo === "WELCOME10" ? Math.round(subtotal * 0.1) : appliedPromo === "LAGOS2K" && subtotal >= 15000 ? 2000 : 0;
  const grandTotal = Math.max(0, subtotal - discount) + shippingFee;

  const categoryBreakdown = {};
  cart.forEach(item => {
    categoryBreakdown[item.category] = (categoryBreakdown[item.category] || 0) + item.price * item.qty;
    const prod = appState.products.find(p => p.id === item.id);
    if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
  });

  const itemsSummary = cart.map(i => `${i.name} [${i.variant}] (x${i.qty})`).join(", ");

  appState.orders.unshift({
    id: "VM-" + Math.floor(503 + Math.random() * 490),
    customer: name,
    phone,
    shipping: shippingLabel,
    payment,
    itemsSummary,
    categoryBreakdown,
    total: grandTotal,
    status: "Pending Payment",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();

  const waText =
`Hello VeloceMart Lagos, I would like to complete my order:

Customer: ${name} (${phone})
Items: ${itemsSummary}
Shipping: ${shippingLabel}
Address: ${address}
Payment Method: ${payment}
${appliedPromo ? "Promo Applied: " + appliedPromo + "\n" : ""}Total Payable: ${formatNaira(grandTotal)}`;

  cart = [];
  appliedPromo = null;
  document.getElementById("promoCodeInput").value = "";
  document.getElementById("promoFeedback").textContent = "";
  renderCatalog();
  renderCart();
  e.target.reset();
  document.getElementById("cartDrawer").hidden = true;

  window.open(`https://wa.me/${VENDOR_WHATSAPP}?text=${encodeURIComponent(waText)}`, "_blank", "noopener");
});

    /* =========================================
   5. AUTO-LOCKING MERCHANT OWNER PORTAL
========================================= */
const ownerModal = document.getElementById("ownerModal");
const loginGate = document.getElementById("ownerLoginGate");
const workspace = document.getElementById("ownerWorkspace");

function lockAndCloseOwnerModal() {
  isOwnerUnlocked = false;
  workspace.hidden = true;
  loginGate.hidden = false;
  document.getElementById("pinError").textContent = "";
  document.getElementById("ownerPinInput").value = "";
  ownerModal.hidden = true;
}

document.getElementById("openOwnerModalBtn").onclick = () => {
  isOwnerUnlocked = false;
  loginGate.hidden = false;
  workspace.hidden = true;
  document.getElementById("pinError").textContent = "";
  document.getElementById("ownerPinInput").value = "";
  ownerModal.hidden = false;
};

document.getElementById("closeOwnerBtn").onclick = lockAndCloseOwnerModal;

ownerModal.addEventListener("click", e => {
  if (e.target === ownerModal) {
    lockAndCloseOwnerModal();
  }
});

document.getElementById("ownerPinForm").addEventListener("submit", e => {
  e.preventDefault();
  const entered = document.getElementById("ownerPinInput").value.trim();
  if (VALID_OWNER_PINS.includes(entered)) {
    isOwnerUnlocked = true;
    document.getElementById("pinError").textContent = "";
    e.target.reset();
    loginGate.hidden = true;
    workspace.hidden = false;
    renderOwnerDashboard();
  } else {
    document.getElementById("pinError").textContent = "Wrong PIN";
  }
});

document.getElementById("lockOwnerBtn").onclick = () => {
  isOwnerUnlocked = false;
  workspace.hidden = true;
  loginGate.hidden = false;
  document.getElementById("pinError").textContent = "";
};

document.getElementById("resetStoreBtn").onclick = () => {
  localStorage.removeItem(STORAGE_KEY);
  appState = structuredClone(DEFAULT_DATA);
  renderCatalog();
  renderOwnerDashboard();
};

document.querySelectorAll(".owner-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".owner-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".owner-panel").forEach(p => (p.hidden = true));
    document.getElementById(`panel-${tab.dataset.otab}`).hidden = false;
  });
});

function renderOwnerDashboard() {
  if (!isOwnerUnlocked) return;

  const totalRev = appState.orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = appState.orders.length;
  const avgOrder = totalOrders ? Math.round(totalRev / totalOrders) : 0;
  const lowStockCount = appState.products.filter(p => p.stock <= 5).length;

  document.getElementById("statRevenue").textContent = formatNaira(totalRev);
  document.getElementById("statOrders").textContent = totalOrders;
  document.getElementById("statAvg").textContent = formatNaira(avgOrder);
  document.getElementById("statLowStock").textContent = lowStockCount;

  const catTotals = { "Gadgets & Tech": 0, "Fashion & Watches": 0, "Home & Lifestyle": 0 };
  appState.orders.forEach(o => {
    if (o.categoryBreakdown) {
      Object.entries(o.categoryBreakdown).forEach(([cat, amt]) => {
        catTotals[cat] = (catTotals[cat] || 0) + amt;
      });
    }
  });

  const maxCat = Math.max(...Object.values(catTotals), 1);
  document.getElementById("categoryBars").innerHTML = Object.entries(catTotals).map(([cat, amt]) => `
    <div class="bar-row">
      <div style="display:flex;justify-content:space-between">
        <span>${cat}</span><strong>${formatNaira(amt)}</strong>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${(amt / maxCat) * 100}%"></div></div>
    </div>
  `).join("");

  const statuses = ["Pending Payment", "Processing", "Shipped", "Delivered"];
  document.getElementById("ownerOrdersList").innerHTML = appState.orders.map((o, idx) => `
    <div class="order-row">
      <div>
        <strong>${o.id} · ${o.customer} (${o.phone})</strong>
        <div style="color:#52525b;font-size:0.8rem">${o.itemsSummary}</div>
        <div style="color:#71717a;font-size:0.76rem">${o.shipping} · ${o.payment} · ${o.time}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.3rem">
        <strong>${formatNaira(o.total)}</strong>
        <select class="status-select" data-order-idx="${idx}">
          ${statuses.map(st => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </div>
    </div>
  `).join("");

  document.getElementById("ownerProductList").innerHTML = appState.products.map(p => `
    <div class="manage-row">
      <div style="display:flex;align-items:center;gap:0.75rem">
        <img src="${p.image}" alt="" style="width:48px;height:48px;border-radius:8px;object-fit:cover" />
        <div>
          <strong>${p.name}</strong>
          <div style="font-size:0.8rem;color:#52525b">${p.category} · ${formatNaira(p.price)} · Stock: ${p.stock}</div>
        </div>
      </div>
      <div style="display:flex;gap:0.45rem">
        <button type="button" class="btn-secondary" style="padding:0.35rem 0.7rem;font-size:0.78rem" data-edit-prod="${p.id}">Edit</button>
        <button type="button" class="remove-item" data-del-prod="${p.id}">Delete</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("ownerOrdersList").addEventListener("change", e => {
  const select = e.target.closest(".status-select");
  if (!select) return;
  const idx = Number(select.dataset.orderIdx);
  if (appState.orders[idx]) {
    appState.orders[idx].status = select.value;
    saveState();
  }
});

/* =========================================
   6. ADD / EDIT PRODUCTS & COMPRESS PHOTO
========================================= */
function compressImageFile(file, maxWidth = 680, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.getElementById("prodImageFile").addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  uploadedCompressedImage = await compressImageFile(file);
});

document.getElementById("productForm").addEventListener("submit", e => {
  e.preventDefault();
  const editId = Number(document.getElementById("editProdId").value);
  const name = document.getElementById("prodName").value.trim();
  const category = document.getElementById("prodCategory").value;
  const price = Number(document.getElementById("prodPrice").value);
  const stock = Number(document.getElementById("prodStock").value);
  const variant = document.getElementById("prodVariant").value.trim();
  const desc = document.getElementById("prodDesc").value.trim();
  const urlInput = document.getElementById("prodImageUrl").value.trim();

  const existing = editId ? appState.products.find(p => p.id === editId) : null;
  const finalImage =
    uploadedCompressedImage ||
    urlInput ||
    existing?.image ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

  if (existing) {
    Object.assign(existing, { name, category, price, stock, variant, desc, image: finalImage });
  } else {
    appState.products.unshift({
      id: Date.now(),
      name,
      category,
      price,
      stock,
      variant,
      desc,
      image: finalImage
    });
  }

  uploadedCompressedImage = "";
  document.getElementById("editProdId").value = "";
  document.getElementById("prodFormTitle").textContent = "Add New Product";
  document.getElementById("cancelEditBtn").hidden = true;
  e.target.reset();

  saveState();
  renderCatalog();
  renderOwnerDashboard();
});

document.getElementById("ownerProductList").addEventListener("click", e => {
  const editId = Number(e.target.dataset.editProd);
  const delId = Number(e.target.dataset.delProd);

  if (editId) {
    const prod = appState.products.find(p => p.id === editId);
    if (!prod) return;
    document.getElementById("editProdId").value = prod.id;
    document.getElementById("prodName").value = prod.name;
    document.getElementById("prodCategory").value = prod.category;
    document.getElementById("prodPrice").value = prod.price;
    document.getElementById("prodStock").value = prod.stock;
    document.getElementById("prodVariant").value = prod.variant;
    document.getElementById("prodDesc").value = prod.desc;
    document.getElementById("prodImageUrl").value = prod.image.startsWith("http") ? prod.image : "";
    document.getElementById("prodFormTitle").textContent = `Editing: ${prod.name}`;
    document.getElementById("cancelEditBtn").hidden = false;
  } else if (delId) {
    appState.products = appState.products.filter(p => p.id !== delId);
    saveState();
    renderCatalog();
    renderOwnerDashboard();
  }
});

document.getElementById("cancelEditBtn").onclick = () => {
  document.getElementById("productForm").reset();
  document.getElementById("editProdId").value = "";
  document.getElementById("prodFormTitle").textContent = "Add New Product";
  document.getElementById("cancelEditBtn").hidden = true;
  uploadedCompressedImage = "";
};

// Initialize
renderCatalog();
renderWishlist();
renderCart();