// =========== MENU ===========
function toggleMenu() {
  document.getElementById("menus").classList.toggle("show");
}

window.onclick = function (e) {
  if (!e.target.closest(".profile-container")) {
    const m = document.getElementById("menus");
    if (m) m.classList.remove("show");
  }
};

// FIX: deleteAccount now accepts event, prevents navigation, shows confirm
function deleteAccount(e) {
  e.preventDefault();
  const confirmDelete = confirm("Are you sure you want to delete your account?");
  if (confirmDelete) {
    alert("Account Deleted");
    window.location.href = "Delete.html";
  }
}

// =========== STATE ===========
let cart = [];
let wishlistItems = [];
let PRODUCT_DATA = [];

// =========== PRODUCT DATA ===========
function buildProductData() {
  PRODUCT_DATA = [];
  document.querySelectorAll(".product-card").forEach((card) => {
    const name = card.querySelector(".productname")?.textContent?.trim() || "";
    const price = parseFloat(card.dataset.price) || 0;
    const category = card.dataset.category || "";
    const img = card.querySelector("img")?.src || "";
    const rating = parseFloat(card.dataset.rating) || 0;
    if (name) {
      PRODUCT_DATA.push({ name, price, category, img, rating, el: card });
    }
  });
}

const POPULAR_SEARCHES = [
  "Saree", "Kurti", "Men Shirt", "Women Top",
  "Watches", "Headphones", "Kids Frock", "Water Bottle", "Electronics",
];

// =========== SEARCH DROPDOWN ===========
function showSearchDrop() {
  const val = document.getElementById("mainSearch")?.value.trim() || "";
  renderSearchDrop(val);
  document.getElementById("searchDropdown")?.classList.add("visible");
}

function handleSearchInput(val) {
  const clearBtn = document.getElementById("searchClearBtn");
  if (clearBtn) clearBtn.style.display = val ? "block" : "none";
  renderSearchDrop(val);
  document.getElementById("searchDropdown")?.classList.add("visible");
  applyFilters();
  if (val) {
    document.getElementById("productSection")?.scrollIntoView({ behavior: "smooth" });
  }
}

function renderSearchDrop(val) {
  const drop = document.getElementById("searchDropdown");
  if (!drop) return;
  val = val.trim().toLowerCase();
  if (!val) {
    drop.innerHTML = `
      <div class="sd-section-label">Popular Searches</div>
      <div class="sd-popular-chips">
        ${POPULAR_SEARCHES.map((s) => `<span class="sd-chip" onclick="selectSearch('${s}')">${s}</span>`).join("")}
      </div>
      <div class="sd-section-label">Browse Categories</div>
      ${["Women Top & Tunics", "Analog watches", "Men T-shirts", "Men shirt", "Bluetooth Headphones", "Electronics", "kids cloth", "Water bottle"]
        .map((cat) => `<div class="sd-item" onclick="filterByCategory('${cat}')"><div class="sd-name">${cat}</div><small>Browse all</small></div>`)
        .join("")}`;
    return;
  }
  const matches = PRODUCT_DATA.filter(
    (p) => p.name.toLowerCase().includes(val) || p.category.toLowerCase().includes(val)
  ).slice(0, 7);
  if (matches.length === 0) {
    drop.innerHTML = `<div class="sd-empty">No results for <b>"${val}"</b></div>`;
    return;
  }
  drop.innerHTML = `
    <div class="sd-section-label">Results for "${val}"</div>
    ${matches.map((p) => `
      <div class="sd-item" onclick="selectSearchProduct('${p.name.replace(/'/g, "\\'")}')">
        <img src="${p.img}" alt="">
        <div><div>${highlight(p.name, val)}</div><small>${p.category} • ${p.rating}</small></div>
        <div>&#8377;${p.price}</div>
      </div>`).join("")}
    <div class="sd-item" onclick="doSearchSubmit()">See all results</div>`;
}

function highlight(text, query) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return text;
  return (
    text.slice(0, i) +
    `<mark>${text.slice(i, i + query.length)}</mark>` +
    text.slice(i + query.length)
  );
}

function selectSearch(term) {
  const inp = document.getElementById("mainSearch");
  if (inp) inp.value = term;
  const clearBtn = document.getElementById("searchClearBtn");
  if (clearBtn) clearBtn.style.display = "block";
  hideSearchDrop();
  applyFilters();
  document.getElementById("productSection")?.scrollIntoView({ behavior: "smooth" });
}

function selectSearchProduct(name) {
  const inp = document.getElementById("mainSearch");
  if (inp) inp.value = name;
  hideSearchDrop();
  applyFilters();
}

function hideSearchDrop() {
  document.getElementById("searchDropdown")?.classList.remove("visible");
}

document.addEventListener("click", (e) => {
  const wrap = document.getElementById("searchBoxWrap");
  if (wrap && !wrap.contains(e.target)) hideSearchDrop();
});

// =========== CART ===========
function addToCart(btn, name, price, img) {
  const existing = cart.find((i) => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, img, qty: 1 });
  }
  updateCartUI();
  showToast(`Added "${name}" to cart`);

  if (btn) {
    btn.textContent = "Added!";
    btn.style.background = "#388e3c";
    setTimeout(() => {
      btn.textContent = "Add to Cart";
      btn.style.background = "";
    }, 1500);
  }
}

// FIX: updateCartUI targets correct elements
function updateCartUI() {
  const count = cart.reduce((a, b) => a + b.qty, 0);

  // Update cart item count label inside modal
  const countEl = document.getElementById("cartItemCount");
  if (countEl) countEl.textContent = count + " item" + (count !== 1 ? "s" : "");

  // FIX: correctly show/hide badge using #cartBadge
  const badge = document.getElementById("cartBadge");
  if (badge) {
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = "flex";
    } else {
      badge.textContent = "";
      badge.style.display = "none";
    }
  }
}

// FIX: single openCart / closeCart targeting #cartModal
function openCart() {
  renderCartModal();
  const modal = document.getElementById("cartModal");
  if (modal) modal.style.display = "flex";
}

function closeCart() {
  const modal = document.getElementById("cartModal");
  if (modal) modal.style.display = "none";
}

function renderCartModal() {
  const body = document.getElementById("cartModalBody");
  const footer = document.getElementById("cartModalFooter");
  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = `
      <div style="text-align:center;padding:40px;color:#888">
        <i class="fa fa-shopping-cart" style="font-size:48px;color:#ddd;display:block;margin-bottom:16px"></i>
        <p>Your cart is empty</p>
      </div>`;
    if (footer) footer.innerHTML = "";
    return;
  }

  body.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="${item.img}" style="width:60px;height:60px;object-fit:cover;border-radius:8px;flex-shrink:0;">
      <div style="flex:1;min-width:0;">
        <div style="font-size:13px;font-weight:600;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</div>
        <div style="font-size:13px;color:#9b59b6;margin-top:4px;">&#8377;${item.price} &times; ${item.qty} = <b>&#8377;${item.price * item.qty}</b></div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
        <button onclick="changeQty(${idx},-1)" style="width:28px;height:28px;border:1px solid #ddd;background:#fff;border-radius:50%;cursor:pointer;font-size:16px;line-height:1;">&#8722;</button>
        <span style="font-weight:600;min-width:16px;text-align:center;">${item.qty}</span>
        <button onclick="changeQty(${idx},1)" style="width:28px;height:28px;border:1px solid #ddd;background:#fff;border-radius:50%;cursor:pointer;font-size:16px;line-height:1;">+</button>
        <button onclick="removeFromCart(${idx})" style="width:28px;height:28px;border:none;background:#ffebee;color:#e53935;border-radius:50%;cursor:pointer;font-size:14px;">&#10005;</button>
      </div>
    </div>`).join("");

  const total = cart.reduce((a, b) => a + b.price * b.qty, 0);
  const count = cart.reduce((a, b) => a + b.qty, 0);

  if (footer) {
    footer.innerHTML = `
      <div style="padding:16px;border-top:1px solid #f0f0f0;">
        <div style="display:flex;justify-content:space-between;margin-bottom:12px;font-size:15px;font-weight:600;">
          <span>Total (${count} item${count !== 1 ? "s" : ""})</span>
          <span style="color:#9b59b6;">&#8377;${total}</span>
        </div>
        <button onclick="placeOrder()" style="width:100%;padding:14px;background:linear-gradient(135deg,#9c27b0,#e91e63);color:#fff;border:none;border-radius:8px;font-size:15px;font-weight:600;cursor:pointer;">
          Place Order
        </button>
      </div>`;
  }
}

function changeQty(idx, delta) {
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartUI();
  renderCartModal();
}

function removeFromCart(idx) {
  cart.splice(idx, 1);
  updateCartUI();
  renderCartModal();
}

function placeOrder() {
  cart = [];
  updateCartUI();
  closeCart();
  showToast("Order placed successfully!");
}

// =========== WISHLIST ===========
function toggleWishlist(icon) {
  const card = icon.closest(".product-card");
  const name = card.querySelector(".productname").textContent;
  const price = parseFloat(card.dataset.price);
  const img = card.querySelector("img").src;
  icon.classList.toggle("active");
  if (icon.classList.contains("active")) {
    icon.textContent = "\u2665";
    wishlistItems.push({ name, price, img });
    showToast("Added to wishlist");
  } else {
    icon.textContent = "\u2661";
    wishlistItems = wishlistItems.filter((w) => w.name !== name);
    showToast("Removed from wishlist");
  }
}

// =========== FILTER ===========
function applyFilters() {
  const search = (document.getElementById("mainSearch")?.value || "").toLowerCase();
  const checkedCats = [...document.querySelectorAll(".cat-filter:checked")].map((cb) => cb.value.toLowerCase());
  const priceVal = document.getElementById("priceFilter")?.value || "";
  const ratingVal = document.getElementById("ratingFilter")?.value || "";
  const genderVal = (document.getElementById("genderFilter")?.value || "").toLowerCase();
  const sizeVal = (document.getElementById("sizeFilter")?.value || "").toLowerCase();
  const fabricVal = (document.getElementById("fabricFilter")?.value || "").toLowerCase();
  const occasionVal = (document.getElementById("occasionFilter")?.value || "").toLowerCase();
  const discountVal = (document.getElementById("discountFilter")?.value || "").replace("%+", "");

  let visible = 0;

  document.querySelectorAll(".product-card").forEach((card) => {
    const name = (card.querySelector(".productname")?.textContent || "").toLowerCase();
    const category = (card.dataset.category || "").toLowerCase();
    const price = parseFloat(card.dataset.price) || 0;
    const rating = parseFloat(card.dataset.rating) || 0;

    const matchSearch = !search || name.includes(search) || category.includes(search);
    const matchCat = checkedCats.length === 0 || checkedCats.includes(category);

    let matchPrice = true;
    if (priceVal) {
      const [min, max] = priceVal.split("-").map(Number);
      matchPrice = price >= min && price <= max;
    }

    let matchRating = true;
    if (ratingVal) matchRating = rating >= parseFloat(ratingVal);

    let matchGender = true;
    if (genderVal && card.dataset.gender) matchGender = card.dataset.gender.toLowerCase() === genderVal;

    let matchSize = true;
    if (sizeVal && card.dataset.size) matchSize = card.dataset.size.toLowerCase().includes(sizeVal);

    let matchFabric = true;
    if (fabricVal && card.dataset.fabric) matchFabric = card.dataset.fabric.toLowerCase().includes(fabricVal);

    let matchOccasion = true;
    if (occasionVal && card.dataset.occasion) matchOccasion = card.dataset.occasion.toLowerCase().includes(occasionVal);

    // FIX: discount filter now works correctly
    let matchDiscount = true;
    if (discountVal && card.dataset.discount) {
      matchDiscount = parseFloat(card.dataset.discount) >= parseFloat(discountVal);
    }

    const show = matchSearch && matchCat && matchPrice && matchRating && matchGender && matchSize && matchFabric && matchOccasion && matchDiscount;
    card.style.display = show ? "" : "none";
    if (show) visible++;
  });

  const noResult = document.getElementById("noResult");
  if (noResult) noResult.style.display = visible === 0 ? "block" : "none";

  // FIX: update product count label
  const label = document.getElementById("productCountLabel");
  if (label) {
    label.textContent = visible === 0
      ? "No products found"
      : `Showing ${visible} product${visible !== 1 ? "s" : ""}`;
  }
}

function clearFilters() {
  document.querySelectorAll(".cat-filter").forEach((cb) => (cb.checked = false));
  ["mainSearch", "priceFilter", "ratingFilter", "genderFilter", "sizeFilter", "fabricFilter", "occasionFilter", "discountFilter"]
    .forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
  const clearBtn = document.getElementById("searchClearBtn");
  if (clearBtn) clearBtn.style.display = "none";
  applyFilters();
  showToast("All filters cleared");
}

// =========== SORT ===========
// FIX: function name matches HTML onchange="sortSelect()"
function sortSelect() {
  const val = document.getElementById("sortSelect")?.value;
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  const cards = [...grid.querySelectorAll(".product-card")];

  cards.sort((a, b) => {
    if (val === "low") return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
    if (val === "high") return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
    if (val === "rating") return parseFloat(b.dataset.rating) - parseFloat(a.dataset.rating);
    // FIX: discount sort now handled
    if (val === "discount") return parseFloat(b.dataset.discount) - parseFloat(a.dataset.discount);
    return 0;
  });

  const noResult = document.getElementById("noResult");
  cards.forEach((c) => grid.insertBefore(c, noResult));
}

// =========== SEARCH UTILS ===========
function clearSearchInput() {
  const inp = document.getElementById("mainSearch");
  if (inp) inp.value = "";
  const clearBtn = document.getElementById("searchClearBtn");
  if (clearBtn) clearBtn.style.display = "none";
  hideSearchDrop();
  applyFilters();
}

function doSearchSubmit() {
  hideSearchDrop();
  applyFilters();
  document.getElementById("productSection")?.scrollIntoView({ behavior: "smooth" });
}

function filterByCategory(cat) {
  document.querySelectorAll(".cat-filter").forEach((cb) => {
    cb.checked = cb.value.toLowerCase() === cat.toLowerCase();
  });
  hideSearchDrop();
  applyFilters();
  document.getElementById("productSection")?.scrollIntoView({ behavior: "smooth" });
}

// =========== TOAST ===========
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

// =========== CLOSE MODAL ON BACKDROP CLICK ===========
document.addEventListener("click", (e) => {
  const modal = document.getElementById("cartModal");
  if (modal && e.target === modal) closeCart();
});

// =========== INIT ===========
document.addEventListener("DOMContentLoaded", function () {
  buildProductData();
  updateCartUI();

  // Wire category checkboxes
  document.querySelectorAll(".cat-filter").forEach((cb) => {
    cb.addEventListener("change", applyFilters);
  });

  // Show all products count on load
  const label = document.getElementById("productCountLabel");
  const total = document.querySelectorAll(".product-card").length;
  if (label) label.textContent = `Showing ${total} products`;
});

// ── QR Popup JS ──
const overlay = document.getElementById('overlay');
const closeBtn = document.getElementById('close-btn');

closeBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
});

overlay.addEventListener('click', (e) => {
  if (e.target === overlay) {
    overlay.classList.add('hidden');
  }
});