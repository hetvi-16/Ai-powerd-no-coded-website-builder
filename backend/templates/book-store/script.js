// ---------- MOCK DATA ----------
const BOOKS = [
  {
    id: 1,
    title: "The Midnight Library",
    author: "Matt Haig",
    price: 12.99,
    rating: 4.6,
    category: "Fiction",
    tag: "Best Seller",
    cover: "https://images.pexels.com/photos/46274/pexels-photo-46274.jpeg",
    description: "A novel about all the choices that go into a life well lived and a library between life and death."
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    price: 14.5,
    rating: 4.9,
    category: "Self-Help",
    tag: "Trending",
    cover: "https://images.pexels.com/photos/415071/pexels-photo-415071.jpeg",
    description: "An easy and proven way to build good habits and break bad ones using tiny changes that lead to remarkable results."
  },
  {
    id: 3,
    title: "Clean Code",
    author: "Robert C. Martin",
    price: 26.0,
    rating: 4.8,
    category: "Technology",
    tag: "Editor’s Pick",
    cover: "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg",
    description: "A handbook of agile software craftsmanship with principles and best practices for writing clean, maintainable code."
  },
  {
    id: 4,
    title: "Deep Work",
    author: "Cal Newport",
    price: 18.75,
    rating: 4.7,
    category: "Business",
    tag: "New Arrival",
    cover: "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg",
    description: "Rules for focused success in a distracted world and how to cultivate the ability to concentrate without distraction."
  },
  {
    id: 5,
    title: "Sapiens",
    author: "Yuval Noah Harari",
    price: 19.99,
    rating: 4.8,
    category: "Non-Fiction",
    tag: "Best Seller",
    cover: "https://images.pexels.com/photos/46274/pexels-photo-46274.jpeg",
    description: "A brief history of humankind, exploring how biology and history have defined us and enhanced our understanding of what it means to be human."
  }
];

// ---------- UTILITIES ----------
function getCart() { return JSON.parse(localStorage.getItem("cart") || "[]"); }
function setCart(cart) { localStorage.setItem("cart", JSON.stringify(cart)); updateCartBadge(); }
function addToCart(id) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) { existing.qty += 1; } else { cart.push({ id, qty: 1 }); }
  setCart(cart);
}
function removeFromCart(id) { const cart = getCart().filter((item) => item.id !== id); setCart(cart); }
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { setCart(cart.filter((i) => i.id !== id)); } else { setCart(cart); }
}
function getWishlist() { return JSON.parse(localStorage.getItem("wishlist") || "[]"); }
function setWishlist(list) { localStorage.setItem("wishlist", JSON.stringify(list)); }
function toggleWishlist(id) {
  const list = getWishlist();
  const exists = list.includes(id);
  setWishlist(exists ? list.filter((b) => b !== id) : [...list, id]);
}
function addRecentlyViewed(id) {
  const list = JSON.parse(localStorage.getItem("recentlyViewed") || "[]").filter((x) => x !== id);
  list.unshift(id);
  localStorage.setItem("recentlyViewed", JSON.stringify(list.slice(0, 8)));
}
function getRecentlyViewed() { return JSON.parse(localStorage.getItem("recentlyViewed") || "[]"); }

// ---------- CART BADGE ----------
function updateCartBadge() {
  const badge = document.querySelector(".js-cart-badge");
  if (!badge) return;
  const count = getCart().reduce((acc, item) => acc + item.qty, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? "inline-block" : "none";
}

// ---------- DARK MODE ----------
function initTheme() {
  if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark-mode");
  const toggle = document.querySelector(".js-theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      localStorage.setItem("theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
    });
  }
}

// ---------- BOOK CARD RENDER ----------
function renderBookCards(containerSelector, filterFn) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const books = filterFn ? BOOKS.filter(filterFn) : BOOKS;
  container.innerHTML = books.map(b => `
    <div class="col-6 col-md-4 col-lg-3 mb-4">
      <div class="book-card h-100">
        <div class="book-card-cover">
          <span class="badge-tag">${b.tag || "Featured"}</span>
          <img src="${b.cover}" alt="${b.title}">
          <button class="quick-view-btn" data-id="${b.id}"><i class="bi bi-eye"></i> Quick view</button>
        </div>
        <div class="book-card-body">
          <div class="book-title text-truncate">${b.title}</div>
          <div class="book-author">${b.author}</div>
          <div class="d-flex align-items-center justify-content-between mt-1">
            <span class="book-price">$${b.price.toFixed(2)}</span>
            <span class="book-rating"><i class="bi bi-star-fill"></i> ${b.rating}</span>
          </div>
        </div>
        <div class="book-card-footer">
          <button class="btn btn-sm btn-soft btn-light border js-add-to-cart" data-id="${b.id}"><i class="bi bi-cart-plus"></i> Add</button>
          <a href="book-details.html?id=${b.id}" class="btn btn-sm btn-outline-primary rounded-pill">Details</a>
        </div>
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".js-add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.id)));
  });
  container.querySelectorAll(".quick-view-btn").forEach(btn => {
    btn.addEventListener("click", () => openQuickView(Number(btn.dataset.id)));
  });
}

// ---------- QUICK VIEW MODAL ----------
function openQuickView(id) {
  const book = BOOKS.find((b) => b.id === id);
  if (!book) return;
  const modalBody = document.querySelector("#quickViewModal .modal-body");
  if (!modalBody) return;
  modalBody.innerHTML = `
    <div class="row g-4">
      <div class="col-md-4"><img src="${book.cover}" class="img-fluid rounded-3" alt="${book.title}"></div>
      <div class="col-md-8">
        <h5>${book.title}</h5>
        <p class="text-muted mb-1">by ${book.author}</p>
        <div class="d-flex align-items-center mb-2">
          <span class="me-2 text-warning"><i class="bi bi-star-fill"></i> ${book.rating}</span>
          <span class="fw-bold">$${book.price.toFixed(2)}</span>
        </div>
        <p class="small text-muted mb-3">${book.description}</p>
        <div class="d-flex gap-2">
          <button class="btn btn-primary rounded-pill flex-grow-1 js-add-to-cart-modal" data-id="${book.id}"><i class="bi bi-cart-plus"></i> Add to Cart</button>
          <a href="book-details.html?id=${book.id}" class="btn btn-outline-secondary rounded-pill">View full</a>
        </div>
      </div>
    </div>
  `;
  modalBody.querySelector(".js-add-to-cart-modal").addEventListener("click", () => addToCart(id));
  new bootstrap.Modal(document.getElementById("quickViewModal")).show();
}

// ---------- BOOKS PAGE SYSTEM ----------
function initBooksPage() {
  const listContainer = document.querySelector(".js-books-list");
  if (!listContainer) return;
  let cat = "All", auth = "All", sort = "relevance", search = "";
  
  const searchInput = document.querySelector(".js-book-search");
  const catSelect = document.querySelector(".js-filter-category");
  const authorSelect = document.querySelector(".js-filter-author");
  const sortSelect = document.querySelector(".js-sort-select");

  function applyFilters() {
    renderBookCards(".js-books-list", (b) => {
      if (cat !== "All" && b.category !== cat) return false;
      if (auth !== "All" && b.author !== auth) return false;
      if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !b.author.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });

    const cards = Array.from(document.querySelectorAll(".js-books-list > div"));
    if (sort === "price-asc" || sort === "price-desc") {
      cards.sort((a, b) => {
        const idA = Number(a.querySelector(".js-add-to-cart").dataset.id);
        const idB = Number(b.querySelector(".js-add-to-cart").dataset.id);
        return sort === "price-asc" ? BOOKS.find(x=>x.id===idA).price - BOOKS.find(x=>x.id===idB).price : BOOKS.find(x=>x.id===idB).price - BOOKS.find(x=>x.id===idA).price;
      });
    } else if (sort === "rating") {
      cards.sort((a, b) => {
        const idA = Number(a.querySelector(".js-add-to-cart").dataset.id);
        const idB = Number(b.querySelector(".js-add-to-cart").dataset.id);
        return BOOKS.find(x=>x.id===idB).rating - BOOKS.find(x=>x.id===idA).rating;
      });
    }
    cards.forEach(el => listContainer.appendChild(el));
  }

  if (authorSelect) {
    authorSelect.innerHTML = '<option value="All">All authors</option>' + Array.from(new Set(BOOKS.map(b=>b.author))).map(a=>`<option value="${a}">${a}</option>`).join("");
    authorSelect.addEventListener("change", (e) => { auth = e.target.value; applyFilters(); });
  }
  if (catSelect) {
    catSelect.innerHTML = '<option value="All">All categories</option>' + Array.from(new Set(BOOKS.map(b=>b.category))).map(c=>`<option value="${c}">${c}</option>`).join("");
    catSelect.addEventListener("change", (e) => { cat = e.target.value; applyFilters(); });
  }
  if (searchInput) searchInput.addEventListener("input", (e) => { search = e.target.value.trim(); applyFilters(); });
  if (sortSelect) sortSelect.addEventListener("change", (e) => { sort = e.target.value; applyFilters(); });

  renderBookCards(".js-books-list");
}

// ---------- CART PAGE ----------
function initCartPage() {
  const tableBody = document.querySelector(".js-cart-table-body");
  const subtotalEl = document.querySelector(".js-cart-subtotal");
  const totalEl = document.querySelector(".js-cart-total");
  if (!tableBody || !subtotalEl || !totalEl) return;

  function refresh() {
    const cart = getCart();
    if (cart.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">Your cart is empty.</td></tr>';
      subtotalEl.textContent = "$0.00"; totalEl.textContent = "$0.00"; return;
    }
    let subtotal = 0;
    tableBody.innerHTML = cart.map(item => {
      const book = BOOKS.find(b => b.id === item.id);
      if (!book) return "";
      subtotal += book.price * item.qty;
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-3">
              <img src="${book.cover}" width="60" class="rounded-3">
              <div><div class="fw-semibold">${book.title}</div><small class="text-muted">${book.author}</small></div>
            </div>
          </td>
          <td>$${book.price.toFixed(2)}</td>
          <td>
            <div class="qty-control js-qty" data-id="${book.id}">
              <button class="js-qty-minus">-</button><span>${item.qty}</span><button class="js-qty-plus">+</button>
            </div>
          </td>
          <td>$${(book.price * item.qty).toFixed(2)}</td>
          <td><button class="btn btn-sm btn-outline-danger rounded-pill js-remove" data-id="${book.id}"><i class="bi bi-x"></i></button></td>
        </tr>`;
    }).join("");

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    totalEl.textContent = `$${(subtotal + (subtotal > 0 ? 4.99 : 0)).toFixed(2)}`;

    tableBody.querySelectorAll(".js-qty").forEach(wrap => {
      const id = Number(wrap.dataset.id);
      wrap.querySelector(".js-qty-minus").addEventListener("click", () => { changeQty(id, -1); refresh(); });
      wrap.querySelector(".js-qty-plus").addEventListener("click", () => { changeQty(id, 1); refresh(); });
    });
    tableBody.querySelectorAll(".js-remove").forEach(btn => {
      btn.addEventListener("click", () => { removeFromCart(Number(btn.dataset.id)); refresh(); });
    });
  }
  refresh();
}

// ---------- WISHLIST PAGE ----------
function initWishlistPage() {
  const container = document.querySelector(".js-wishlist");
  if (!container) return;
  function refresh() {
    const list = getWishlist();
    if (!list.length) { container.innerHTML = '<p class="text-muted">No items in your wishlist.</p>'; return; }
    container.innerHTML = list.map(id => {
      const b = BOOKS.find(x => x.id === id);
      return b ? `
        <div class="col-6 col-md-4 col-lg-3 mb-4">
          <div class="book-card h-100">
            <div class="book-card-cover"><img src="${b.cover}"></div>
            <div class="book-card-body">
              <div class="book-title">${b.title}</div>
              <div class="book-author">${b.author}</div>
              <div class="book-price mt-2">$${b.price.toFixed(2)}</div>
            </div>
            <div class="book-card-footer gap-1">
              <button class="btn btn-sm btn-primary rounded-pill js-move-cart" data-id="${b.id}">Move</button>
              <button class="btn btn-sm btn-outline-secondary rounded-pill js-remove-wish" data-id="${b.id}">Remove</button>
            </div>
          </div>
        </div>` : "";
    }).join("");

    container.querySelectorAll(".js-move-cart").forEach(btn => btn.addEventListener("click", () => { addToCart(Number(btn.dataset.id)); toggleWishlist(Number(btn.dataset.id)); refresh(); }));
    container.querySelectorAll(".js-remove-wish").forEach(btn => btn.addEventListener("click", () => { toggleWishlist(Number(btn.dataset.id)); refresh(); }));
  }
  refresh();
}

// ---------- BOOK DETAILS PAGE ----------
function initBookDetailsPage() {
  const detailRoot = document.querySelector(".js-book-detail-root");
  if (!detailRoot) return;
  const id = Number(new URLSearchParams(window.location.search).get("id") || "1");
  const book = BOOKS.find(b => b.id === id) || BOOKS[0];
  addRecentlyViewed(book.id);

  detailRoot.innerHTML = `
    <div class="row g-4">
      <div class="col-md-4">
        <div class="card-elevated p-3 text-center">
          <img src="${book.cover}" class="img-fluid rounded-3 mb-3">
          <button class="btn btn-outline-primary w-100 rounded-pill js-add-cart-detail">Add to Cart</button>
          <button class="btn btn-outline-secondary w-100 rounded-pill mt-2 js-add-wishlist-detail">Add to Wishlist</button>
        </div>
      </div>
      <div class="col-md-8">
        <h2>${book.title}</h2><p class="text-muted">by ${book.author}</p>
        <div class="d-flex align-items-center mb-3"><span class="me-3 text-warning"><i class="bi bi-star-fill"></i> ${book.rating}</span><span class="fw-bold fs-4">$${book.price.toFixed(2)}</span></div>
        <p class="text-muted">${book.description}</p>
        <div class="mt-4"><a href="payment.html" class="btn btn-primary rounded-pill px-4">Buy Now</a></div>
      </div>
    </div>`;

  detailRoot.querySelector(".js-add-cart-detail").addEventListener("click", () => addToCart(book.id));
  detailRoot.querySelector(".js-add-wishlist-detail").addEventListener("click", () => toggleWishlist(book.id));
}

// ---------- CHATBOT ----------
function initChatbot() {
  const panel = document.querySelector(".js-chatbot-panel"), toggle = document.querySelectorAll(".js-chatbot-toggle"), form = document.querySelector(".js-chatbot-form"), input = document.querySelector(".js-chatbot-input"), body = document.querySelector(".js-chatbot-body");
  if (!panel || !form || !input || !body) return;
  toggle.forEach(btn => btn.addEventListener("click", () => { panel.style.display = panel.style.display === "flex" ? "none" : "flex"; }));
  form.addEventListener("submit", (e) => {
    e.preventDefault(); const q = input.value.trim(); if (!q) return;
    const userDiv = document.createElement("div"); userDiv.className = "message user"; userDiv.innerHTML = `<div class="message-bubble">${q}</div>`; body.appendChild(userDiv); input.value = "";
    
    setTimeout(() => {
      let match = BOOKS.find(b => b.category.toLowerCase().includes(q.toLowerCase())) || BOOKS[Math.floor(Math.random() * BOOKS.length)];
      const botDiv = document.createElement("div"); botDiv.className = "message"; botDiv.innerHTML = `<div class="message-bubble">Try <strong>${match.title}</strong> by ${match.author}! <a href="book-details.html?id=${match.id}">Details</a></div>`;
      body.appendChild(botDiv); body.scrollTop = body.scrollHeight;
    }, 400);
  });
}

// ---------- PRELOADER ----------
function initPreloader() {
  const loader = document.querySelector(".preloader");
  if (loader) window.addEventListener("load", () => setTimeout(() => loader.remove(), 300));
}

// ---------- INIT ALL ----------
document.addEventListener("DOMContentLoaded", () => {
  initTheme(); updateCartBadge(); initBooksPage(); initCartPage(); initWishlistPage(); initBookDetailsPage(); initChatbot(); initPreloader();
});