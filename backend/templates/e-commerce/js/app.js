/* ==========================================================================
   NOVAMART ADVANCED AUTHENTICATION GUEST-ENABLED LOGIC PLATFORM
   ========================================================================== */

// 1. Core Amazon Inventory Arrays
let baseInventory = [
    { id: 501, name: "Premium Slim-Fit Sports Tee", price: 1299, oldPrice: 1999, img: "https://images.unsplash.com/photo-1581655353564-df123a1eb820", category: "Clothes", desc: "Anti-odor high-breathability performance fiber framework." },
    { id: 502, name: "Alpha Compression Cargo Shorts", price: 999, oldPrice: 1499, img: "https://images.unsplash.com/photo-1539185441755-769473a23570", category: "Clothes", desc: "Reinforced zip utility storage pocket layers with elastic backing arrays." },
    { id: 503, name: "VaporFly Elite Zoom Shoes", price: 12500, oldPrice: 16999, img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff", category: "Footwear", desc: "Carbon fiber energy conversion plates designed for race pacing execution loops." },
    { id: 504, name: "Stratus Cushion Cushion Soles", price: 4200, oldPrice: 5999, img: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa", category: "Footwear", desc: "Double mesh upper chassis built for multi-terrain high traction stability." },
    { id: 505, name: "Element Smart Exercise Watch 4X", price: 15499, oldPrice: 19999, img: "https://images.unsplash.com/photo-1511732351157-1865efcb7b7b", category: "Electronics", desc: "Real-time blood oxygen tracing configuration maps with dynamic notifications dashboard." },
    { id: 506, name: "PulseSync True Wireless Buds", price: 3499, oldPrice: 4999, img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df", category: "Electronics", desc: "Enhanced passive isolation drivers matched with extreme battery deep charging caches." },
    { id: 507, name: "Whey Protein Fuel Complex (1kg)", price: 2999, oldPrice: 3800, img: "https://images.unsplash.com/photo-1579758629938-03607ccdbaba", category: "Grocery", desc: "Ultra-pure cold processed micro-filtered amino recovery optimization matrix units." },
    { id: 508, name: "Electrolyte Hydration Matrix Pack", price: 650, oldPrice: 900, img: "https://images.unsplash.com/photo-1616679911721-eff6eec18fcd", category: "Grocery", desc: "Zero sugar high potassium electrolyte single serving drop logs." }
];

// Memory Allocation Links
let products = JSON.parse(localStorage.getItem("amz_products")) || baseInventory;
let users = JSON.parse(localStorage.getItem("amz_users")) || [];
let currentUser = JSON.parse(localStorage.getItem("amz_currentUser")) || null;
let cart = JSON.parse(localStorage.getItem("amz_cart")) || [];
let orders = JSON.parse(localStorage.getItem("amz_orders")) || [];

function saveState() {
    localStorage.setItem("amz_products", JSON.stringify(products));
    localStorage.setItem("amz_users", JSON.stringify(users));
    localStorage.setItem("amz_currentUser", JSON.stringify(currentUser));
    localStorage.setItem("amz_cart", JSON.stringify(cart));
    localStorage.setItem("amz_orders", JSON.stringify(orders));
}

// 2. SMART AUTH SECURITY SYSTEM (No longer intercepts public pages)
function verifyAuthenticationLockdown() {
    let trackingPath = window.location.pathname.split("/").pop();
    
    // Explicit list of secure dashboard/checkout/admin areas that require verification
    let restrictedPages = ["account-dashboard.html", "checkout.html", "admin-portal.html"];

    if (restrictedPages.includes(trackingPath) && !currentUser) {
        alert("🔒 Authentication Required: Please register or sign in to access this section!");
        window.location.href = "auth-login.html";
    }
}

// 3. Dynamic Header Greeting Processing Engine
function renderDynamicAmazonHeaderGreeting() {
    let targetGreetingNode = document.getElementById("amazon-greeting-label");
    if (!targetGreetingNode) return;

    if (currentUser) {
        targetGreetingNode.innerText = `Hello, ${currentUser.name}`;
    } else {
        targetGreetingNode.innerText = "Hello, Sign in";
    }
}

// 4. Registration and Authorization Operations Pipelines
function executeSignupPipeline(event) {
    event.preventDefault();
    let name = document.getElementById("reg-name").value.trim();
    let email = document.getElementById("reg-email").value.trim();
    let pass = document.getElementById("reg-pass").value;

    if (users.some(u => u.email === email)) {
        alert("Account already exists under this email address path.");
        return;
    }

    users.push({ id: Date.now(), name, email, pass, role: email === "admin@novamart.com" ? "admin" : "user" });
    saveState();
    alert("Profile allocation generated safely! Proceeding to entry verification check.");
    window.location.href = "auth-login.html";
}

function executeLoginPipeline(event) {
    event.preventDefault();
    let email = document.getElementById("auth-email").value.trim();
    let pass = document.getElementById("auth-pass").value;

    let profile = users.find(u => u.email === email && u.pass === pass);
    if (!profile) {
        alert("Invalid credentials structure array match parameters. Retry.");
        return;
    }

    currentUser = profile;
    saveState();
    alert(`Welcome back to NovaMart workspace! Initializing dynamic pipeline views...`);
    window.location.href = profile.role === "admin" ? "admin-portal.html" : "index.html";
}

function executeSessionLogout() {
    currentUser = null;
    cart = []; // Flush session basket allocation safety
    saveState();
    window.location.href = "auth-login.html";
}

// 5. Cart Quantity Controller Stacks (Allowed for Guest Users)
function updateCartQuantity(productId, scalar) {
    let item = products.find(p => p.id === productId);
    if (!item) return;

    let cartEntry = cart.find(c => c.id === productId);

    if (cartEntry) {
        cartEntry.quantity += scalar;
        if (cartEntry.quantity <= 0) {
            cart = cart.filter(c => c.id !== productId);
        }
    } else if (scalar > 0) {
        cart.push({ ...item, quantity: scalar });
    }

    saveState();
    refreshUIViewportModules();
}

function refreshUIViewportModules() {
    let cartBadge = document.getElementById("global-cart-badge-count");
    if (cartBadge) {
        let itemsCount = cart.reduce((tot, c) => tot + c.quantity, 0);
        cartBadge.innerText = itemsCount;
    }
    
    if (document.getElementById("product-catalog-box")) renderCatalogGrid();
    if (document.getElementById("cart-viewport-root")) renderCartWorkspace();
    if (document.getElementById("detail-viewport-root")) renderProductDetails();
}

// 6. View Render Matrix Implementations
function renderCatalogGrid(targetData = products) {
    let targetBox = document.getElementById("product-catalog-box");
    if (!targetBox) return;

    if (targetData.length === 0) {
        targetBox.innerHTML = `<div class="text-center py-5 w-100 text-muted">No products matched your search parameters.</div>`;
        return;
    }

    targetBox.innerHTML = targetData.map(p => {
        let basketMatch = cart.find(c => c.id === p.id);
        let dynamicActionUI = ``;

        if (basketMatch) {
            dynamicActionUI = `
                <div class="amazon-qty-ctrl mt-3 w-100" style="justify-content:space-between;">
                    <button onclick="event.stopPropagation(); updateCartQuantity(${p.id}, -1)">-</button>
                    <span>${basketMatch.quantity} in Cart</span>
                    <button onclick="event.stopPropagation(); updateCartQuantity(${p.id}, 1)">+</button>
                </div>
            `;
        } else {
            dynamicActionUI = `<button class="amazon-btn" onclick="event.stopPropagation(); updateCartQuantity(${p.id}, 1)">Add to Cart</button>`;
        }

        return `
            <div class="amazon-card" onclick="navigateToDetail(${p.id})">
                <span class="amazon-tag">${p.category}</span>
                <img src="${p.img}" alt="${p.name}">
                <div class="amazon-title">${p.name}</div>
                <div class="amazon-price-row">
                    <span class="amazon-price">₹${p.price.toLocaleString('en-IN')}</span>
                    <span class="amazon-old-price">₹${p.oldPrice.toLocaleString('en-IN')}</span>
                </div>
                ${dynamicActionUI}
            </div>
        `;
    }).join("");
}

function navigateToDetail(id) {
    window.location.href = `product-detail.html?id=${id}`;
}

function filterCategoryStrip(categoryString, element) {
    if (element) {
        document.querySelectorAll('.amazon-subnav span, .filter-option').forEach(el => el.classList.remove('active'));
        element.classList.add('active');
    }

    if (categoryString === 'All') {
        renderCatalogGrid(products);
    } else {
        let chunks = products.filter(p => p.category === categoryString);
        renderCatalogGrid(chunks);
    }
}

function executeGlobalSearch() {
    let word = document.getElementById("globalSearchField").value.toLowerCase();
    let matches = products.filter(p => p.name.toLowerCase().includes(word) || p.category.toLowerCase().includes(word));
    renderCatalogGrid(matches);
}

function renderProductDetails() {
    let frame = document.getElementById("detail-viewport-root");
    if (!frame) return;

    let targetId = new URLSearchParams(window.location.search).get("id");
    let match = products.find(p => p.id == targetId) || products[0];
    let basketEntry = cart.find(c => c.id === match.id);

    let variableActionRow = ``;
    if (basketEntry) {
        variableActionRow = `
            <div class="amazon-qty-ctrl mt-3">
                <button onclick="updateCartQuantity(${match.id}, -1)">-</button>
                <span style="font-size:14px; padding:0 15px;">${basketEntry.quantity} Added to Box</span>
                <button onclick="updateCartQuantity(${match.id}, 1)">+</button>
            </div>
            <a href="cart.html" class="amazon-btn amazon-secondary-btn d-inline-block mt-3 text-center" style="text-decoration:none; max-width:250px;">Go to Cart 🛒</a>
        `;
    } else {
        variableActionRow = `<button class="amazon-btn" style="max-width:250px;" onclick="updateCartQuantity(${match.id}, 1)">Add to Cart Basket</button>`;
    }

    frame.innerHTML = `
        <div class="row g-4">
            <div class="col-md-5"><div class="amazon-panel text-center"><img src="${match.img}" style="max-height:380px; object-fit:contain; width:100%;" alt=""></div></div>
            <div class="col-md-7 d-flex flex-column justify-content-center">
                <span class="amazon-tag">${match.category} Channel</span>
                <h1 class="fw-bold h3 mb-2">${match.name}</h1>
                <p class="text-muted small mb-3">${match.desc}</p>
                <div class="d-flex align-items-center gap-2 mb-3">
                    <span class="amazon-price" style="font-size:24px;">₹${match.price.toLocaleString('en-IN')}</span>
                    <span class="amazon-old-price">M.R.P: ₹${match.oldPrice.toLocaleString('en-IN')}</span>
                </div>
                <hr style="opacity:0.1; margin-bottom:15px;">
                ${variableActionRow}
            </div>
        </div>
    `;
}

function renderCartWorkspace() {
    let layer = document.getElementById("cart-viewport-root");
    let rightCard = document.getElementById("amazon-summary-card");
    if (!layer) return;

    if (cart.length === 0) {
        layer.innerHTML = `
            <div class="text-center py-5">
                <h3 class="fw-bold mb-2">Your Amazon Cart is completely empty.</h3>
                <p class="text-muted small">Continue logging products from shopping lists to proceed.</p>
                <a href="index.html" class="btn btn-warning btn-sm px-4 rounded-pill mt-3 fw-medium">Shop Deals Now</a>
            </div>`;
        if (rightCard) rightCard.style.display = "none";
        return;
    }

    if (rightCard) rightCard.style.display = "block";

    layer.innerHTML = cart.map(item => `
        <div style="display:grid; grid-template-columns: 80px 1fr auto auto; gap:20px; align-items:center; padding:15px 0; border-bottom:1px solid #e7e7e7;">
            <img src="${item.img}" style="width:80px; height:80px; object-fit:contain; background:#fff;" alt="">
            <div>
                <h6 class="fw-bold m-0" style="font-size:14px;">${item.name}</h6>
                <small class="text-success text-uppercase" style="font-size:11px; font-weight:700;">In Stock</small>
            </div>
            <div class="amazon-qty-ctrl">
                <button onclick="updateCartQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateCartQuantity(${item.id}, 1)">+</button>
            </div>
            <div class="fw-bold text-end" style="min-width:100px; color:var(--price-red); font-size:15px;">
                ₹${(item.price * item.quantity).toLocaleString('en-IN')}
            </div>
        </div>
    `).join("");

    let totalVal = cart.reduce((s, c) => s + (c.price * c.quantity), 0);
    document.getElementById("cart-total-metric").innerText = "Subtotal Value: ₹" + totalVal.toLocaleString('en-IN');
}

function buildCheckoutManifest() {
    let list = document.getElementById("checkout-manifest-list");
    if (!list) return;

    let subTotal = cart.reduce((s, c) => s + (c.price * c.quantity), 0);
    list.innerHTML = cart.map(p => `
        <div class="d-flex justify-content-between small text-muted mb-2">
            <span>${p.name} (x${p.quantity})</span>
            <strong>₹${(p.price * p.quantity).toLocaleString('en-IN')}</strong>
        </div>
    `).join("") + `
        <div class="d-flex justify-content-between align-items-center pt-3 border-top mt-3">
            <span class="fw-bold">Total Order Value</span>
            <strong class="text-danger" style="font-size:18px;">₹${subTotal.toLocaleString('en-IN')}</strong>
        </div>
    `;
}

function processCheckoutStream(event) {
    event.preventDefault();
    if (cart.length === 0) return;

    let payload = {
        id: Math.floor(100000 + Math.random() * 900000),
        items: cart,
        total: cart.reduce((s, c) => s + (c.price * c.quantity), 0),
        date: new Date().toLocaleDateString('en-IN'),
        status: "Dispatched from Logistics Hub"
    };

    orders.push(payload);
    cart = [];
    saveState();
    alert(`Order Confirmed! Tracking Token Reference: #AMZ-${payload.id}`);
    window.location.href = "tracking.html";
}

function renderDashboardOrders() {
    let root = document.getElementById("dashboard-orders-table");
    if (!root) return;

    if (orders.length === 0) {
        root.innerHTML = `<p class="text-muted small text-center">No structural orders found matching profile parameters.</p>`;
        return;
    }

    root.innerHTML = orders.map(o => `
        <div class="amazon-panel mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
                <h6 class="fw-bold m-0" style="font-size:14px;">Order Registry Ref ID: #AMZ-${o.id}</h6>
                <small class="text-muted">Cleared Date Vector: ${o.date}</small>
            </div>
            <div class="text-end">
                <strong style="color:var(--price-red); display:block;">₹${o.total.toLocaleString('en-IN')}</strong>
                <span class="badge bg-dark mt-1" style="font-size:11px;">${o.status}</span>
            </div>
        </div>
    `).join("");
}

function processTrackingSearch(event) {
    event.preventDefault();
    let digits = document.getElementById("trackingIdField").value.replace(/\D/g, "");
    let log = document.getElementById("tracking-status-output");
    if (!log) return;

    let hit = orders.find(o => o.id == digits);
    if (!hit) {
        log.innerHTML = `<div class="alert alert-danger rounded-1 py-2 text-sm">No package distribution array nodes found matching token values.</div>`;
        return;
    }

    log.innerHTML = `
        <div class="amazon-panel animate-fade-in">
            <h5 class="fw-bold mb-3"><i class="fa-solid fa-truck-ramp-box text-warning me-2"></i>Logistics Hub Distribution Tracking node #AMZ-${hit.id}</h5>
            <p class="small mb-1"><strong>Status Parameter:</strong> <span class="text-success fw-bold">${hit.status}</span></p>
            <p class="small"><strong>Active Transit Route Location:</strong> Fulfillment Grid - Ahmedabad, India</p>
        </div>
    `;
}

// 7. Inventory Admin Panel Utilities
function renderAdminInventoryGrid() {
    let node = document.getElementById("admin-inventory-grid");
    if (!node) return;

    node.innerHTML = products.map(p => `
        <div class="p-3 bg-white border mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2 text-dark small text-sm">
            <div class="d-flex align-items-center gap-3">
                <img src="${p.img}" style="width:40px; height:40px; object-fit:contain;" alt="">
                <div><strong class="d-block">${p.name}</strong><small class="text-muted">SKU Reference Record Code #${p.id}</small></div>
            </div>
            <div>
                <span class="fw-bold text-danger me-3">₹${p.price.toLocaleString('en-IN')}</span>
                <button class="btn btn-sm btn-danger px-3 rounded-pill" onclick="purgeSkuItem(${p.id})">Purge SKU</button>
            </div>
        </div>
    `).join("");
}

function injectNewSkuRecord(event) {
    event.preventDefault();
    let payload = {
        id: Date.now(),
        name: document.getElementById("new-pname").value,
        price: Number(document.getElementById("new-pprice").value),
        oldPrice: Number(document.getElementById("new-pprice").value) * 1.3,
        img: document.getElementById("new-pimg").value || "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
        category: document.getElementById("new-pcategory").value,
        desc: document.getElementById("new-pdesc").value || "Amazon standard premium choice stock asset update."
    };

    products.push(payload);
    saveState();
    alert("New product item pushed down into persistent storage arrays.");
    document.getElementById("adminAddItemForm").reset();
    renderAdminInventoryGrid();
}

function purgeSkuItem(id) {
    products = products.filter(p => p.id !== id);
    saveState();
    renderAdminInventoryGrid();
}

// Global Initialization Route Router
window.onload = () => {
    verifyAuthenticationLockdown();
    renderDynamicAmazonHeaderGreeting();
    refreshUIViewportModules();
    buildCheckoutManifest();
    renderDashboardOrders();
    renderAdminInventoryGrid();
    
    // Wire search input listener to support running search via 'Enter' key press down natively
    let searchInput = document.getElementById("globalSearchField");
    if(searchInput) {
        searchInput.addEventListener("keypress", (e) => {
            if(e.key === "Enter") executeGlobalSearch();
        });
    }
};