// ── GLAMOUR STORE – Main App ──────────────────────────────────────────────────

// ── State ────────────────────────────────────────────────────────────────────
const state = {
  cart: JSON.parse(localStorage.getItem('glamour_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('glamour_wishlist') || '[]'),
  currentPage: 'home',
  filters: { category: 'All', brands: [], minPrice: 0, maxPrice: 9999, rating: 0, sale: false, new: false, bestseller: false },
  sort: 'featured',
  searchQuery: '',
  heroIndex: 0,
  coupon: JSON.parse(localStorage.getItem('glamour_coupon') || 'null'), // { code, discount, type }
};

// ── Coupon Definitions ────────────────────────────────────────────────────────
const COUPONS = {
  'SWATHI200': { discount: 0.50, type: 'percent', minOrder: 200, label: '50% OFF', description: '50% discount on orders above $200' },
  'GLAM20':    { discount: 0.20, type: 'percent', minOrder: 0,   label: '20% OFF', description: '20% off sitewide' },
};

// ── Persist ───────────────────────────────────────────────────────────────────
function persist() {
  localStorage.setItem('glamour_cart', JSON.stringify(state.cart));
  localStorage.setItem('glamour_wishlist', JSON.stringify(state.wishlist));
  localStorage.setItem('glamour_coupon', JSON.stringify(state.coupon));
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function stars(rating) {
  let s = '';
  for (let i = 1; i <= 5; i++) {
    s += i <= Math.round(rating)
      ? '<span class="star-filled">★</span>'
      : '<span class="star-empty">★</span>';
  }
  return s;
}
function fmt(n) { return '$' + n.toFixed(2); }
function toast(msg, icon = '✓') {
  const t = document.getElementById('toast');
  t.textContent = icon + '  ' + msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}
function cartTotal() {
  return state.cart.reduce((s, i) => s + i.price * i.qty, 0);
}
function cartItemCount() {
  return state.cart.reduce((s, i) => s + i.qty, 0);
}
function updateCartCount() {
  document.getElementById('cartCount').textContent = cartItemCount();
  document.getElementById('wishlistCount').textContent = state.wishlist.length;
}

// ── Cart Actions ──────────────────────────────────────────────────────────────
function addToCart(product, shade = null, qty = 1) {
  const key = product.id + (shade ? '-' + shade : '');
  const existing = state.cart.find(i => i.key === key);
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({ key, id: product.id, name: product.name, brand: product.brand, price: product.price, image: product.image, shade, qty });
  }
  persist();
  updateCartCount();
  renderCart();
  toast(`${product.name} added to bag`, '🛍');
}

function removeFromCart(key) {
  state.cart = state.cart.filter(i => i.key !== key);
  persist(); updateCartCount(); renderCart();
}

function updateCartQty(key, delta) {
  const item = state.cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  persist(); updateCartCount(); renderCart();
}

function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  if (idx === -1) {
    state.wishlist.push(productId);
    toast('Added to wishlist', '♡');
  } else {
    state.wishlist.splice(idx, 1);
    toast('Removed from wishlist', '♡');
  }
  persist(); updateCartCount();
}

// ── Coupon Actions ────────────────────────────────────────────────────────────
function applyCoupon() {
  const input = document.getElementById('couponInput');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (!code) { toast('Please enter a coupon code', '⚠️'); return; }

  const coupon = COUPONS[code];
  if (!coupon) {
    toast('Invalid coupon code', '❌');
    input.style.borderColor = 'var(--pink)';
    return;
  }

  const subtotal = cartTotal();
  if (subtotal < coupon.minOrder) {
    toast(`This coupon requires a minimum order of ${fmt(coupon.minOrder)}`, '⚠️');
    input.style.borderColor = 'orange';
    return;
  }

  state.coupon = { code, ...coupon };
  persist();
  toast(`Coupon "${code}" applied — ${coupon.label}! 🎉`, '✓');
  renderCart();
}

function removeCoupon() {
  state.coupon = null;
  persist();
  toast('Coupon removed', '✓');
  renderCart();
}

function cartDiscount(subtotal) {
  if (!state.coupon) return 0;
  if (subtotal < state.coupon.minOrder) return 0;
  if (state.coupon.type === 'percent') return subtotal * state.coupon.discount;
  return state.coupon.discount; // flat amount
}

// ── Cart Sidebar Render ───────────────────────────────────────────────────────
function renderCart() {
  const body = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');
  if (state.cart.length === 0) {
    body.innerHTML = `<div class="cart-empty">
      <div class="cart-empty-icon">🛍️</div>
      <p>Your bag is empty</p>
      <button class="btn-primary" onclick="closeCart();navigate('products')">Start Shopping</button>
    </div>`;
    footer.innerHTML = '';
    return;
  }
  body.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
      </div>
      <div class="cart-item-info">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name}</div>
        ${item.shade ? `<div class="cart-item-shade">${item.shade}</div>` : ''}
        <div class="cart-item-controls">
          <div class="cart-item-qty">
            <button class="cart-qty-btn" onclick="updateCartQty('${item.key}',-1)">−</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" onclick="updateCartQty('${item.key}',1)">+</button>
          </div>
          <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
        </div>
        <div class="cart-remove" onclick="removeFromCart('${item.key}')">Remove</div>
      </div>
    </div>
  `).join('');

  const subtotal = cartTotal();
  const shipping = subtotal >= 50 ? 0 : 9.95;
  const discount = cartDiscount(subtotal);
  const total    = subtotal - discount + shipping;

  footer.innerHTML = `
    <div class="cart-subtotal"><span>Subtotal (${cartItemCount()} items)</span><strong>${fmt(subtotal)}</strong></div>
    <div class="cart-subtotal"><span>Shipping</span><strong>${shipping === 0 ? '<span style="color:var(--pink)">Free</span>' : fmt(shipping)}</strong></div>
    ${shipping > 0 ? `<div class="cart-note">Add ${fmt(50 - subtotal)} more for free shipping</div>` : '<div class="cart-note" style="color:var(--pink)">🎉 You qualify for free shipping!</div>'}

    <!-- Coupon section -->
    ${state.coupon ? `
      <div class="coupon-applied">
        <div class="coupon-applied-info">
          <span class="coupon-tag">🏷️ ${state.coupon.code}</span>
          <span class="coupon-desc">${state.coupon.label} applied</span>
        </div>
        <button class="coupon-remove" onclick="removeCoupon()">Remove</button>
      </div>
      <div class="cart-subtotal" style="color:var(--pink)">
        <span>Discount (${state.coupon.label})</span>
        <strong style="color:var(--pink)">−${fmt(discount)}</strong>
      </div>
    ` : `
      <div class="coupon-row">
        <input id="couponInput" class="coupon-input" type="text" placeholder="Coupon code (e.g. SWATHI200)"
          onkeydown="if(event.key==='Enter') applyCoupon()"
          oninput="this.style.borderColor=''"
          style="text-transform:uppercase" />
        <button class="coupon-btn" onclick="applyCoupon()">Apply</button>
      </div>
      <div class="coupon-hint">Try <strong>SWATHI200</strong> for 50% off orders over $200</div>
    `}

    <div class="cart-subtotal" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--gray-200)">
      <span>Total</span>
      <strong style="font-size:20px">
        ${discount > 0 ? `<span style="text-decoration:line-through;color:var(--gray-400);font-size:14px;margin-right:6px">${fmt(subtotal + shipping)}</span>` : ''}
        ${fmt(total)}
      </strong>
    </div>
    ${discount > 0 ? `<div style="text-align:right;font-size:12px;color:var(--pink);margin-top:4px;font-weight:600">You save ${fmt(discount)}! 🎉</div>` : ''}
    <button class="checkout-btn" style="margin-top:16px" onclick="closeCart(); navigate('checkout')">Checkout Securely →</button>
    <button class="continue-btn" onclick="closeCart()">Continue Shopping</button>
  `;
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
  renderCart();
}
function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('show');
  document.body.style.overflow = '';
}

// ── Navigation ────────────────────────────────────────────────────────────────
function navigate(page, opts = {}) {
  state.currentPage = page;
  if (opts.category) state.filters.category = opts.category;
  if (opts.search !== undefined) state.searchQuery = opts.search;

  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderPage();

  // Update active nav
  document.querySelectorAll('.nav-link[data-page]').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });
}

function renderPage() {
  const root = document.getElementById('appRoot');
  if (state.currentPage === 'home')          root.innerHTML = renderHome();
  else if (state.currentPage === 'products') root.innerHTML = renderShop();
  else if (state.currentPage === 'product')  root.innerHTML = renderProductDetail();
  else if (state.currentPage === 'about')    root.innerHTML = renderAbout();
  else if (state.currentPage === 'search')   root.innerHTML = renderSearchResults();
  else if (state.currentPage === 'checkout') root.innerHTML = renderCheckout();

  attachPageEvents();
}

// ── HOME PAGE ─────────────────────────────────────────────────────────────────
function renderHome() {
  const featured = PRODUCTS.filter(p => p.bestseller).slice(0, 8);
  const newArr   = PRODUCTS.filter(p => p.new);
  const saleItems = PRODUCTS.filter(p => p.originalPrice > p.price);

  return `
    ${renderHero()}
    ${renderCouponBanner()}
    ${renderCategoryStrip()}
    ${renderProductSection('Bestsellers', featured, 'products')}
    ${renderPromoBanners()}
    ${renderBrandsStrip()}
    ${newArr.length ? renderProductSection('New Arrivals', newArr, 'products') : ''}
    ${renderNewsletterSection()}
    ${renderFooter()}
  `;
}

// ── COUPON BANNER ─────────────────────────────────────────────────────────────
function renderCouponBanner() {
  return `
    <div class="coupon-banner">
      <div class="coupon-banner-inner">
        <div class="coupon-banner-left">
          <span class="coupon-banner-tag">LIMITED OFFER</span>
          <h2 class="coupon-banner-title">Get <span class="coupon-banner-highlight">50% OFF</span> Your Order</h2>
          <p class="coupon-banner-sub">On orders above <strong>$200</strong> — shop premium skincare, makeup, fragrance & more</p>
        </div>
        <div class="coupon-banner-center">
          <div class="coupon-banner-code-box">
            <span class="coupon-banner-code-label">USE CODE</span>
            <span class="coupon-banner-code" id="couponCodeDisplay">SWATHI200</span>
            <button class="coupon-banner-copy" onclick="copyCouponCode()" id="copyBtn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              Copy
            </button>
          </div>
          <div class="coupon-banner-savings">Save up to <strong>$100+</strong> instantly!</div>
        </div>
        <div class="coupon-banner-right">
          <button class="coupon-banner-cta" onclick="navigate('products')">
            Shop Now & Save 50%
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
          <p class="coupon-banner-terms">*Min. order $200 · One use per customer</p>
        </div>
      </div>
      <div class="coupon-banner-countdown" id="couponCountdown"></div>
    </div>
  `;
}

function copyCouponCode() {
  navigator.clipboard.writeText('SWATHI200').then(() => {
    const btn = document.getElementById('copyBtn');
    if (btn) { btn.textContent = '✓ Copied!'; btn.style.background = 'var(--pink)'; btn.style.color = '#fff'; }
    toast('Coupon code SWATHI200 copied! 🎉', '📋');
    setTimeout(() => {
      if (btn) { btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy'; btn.style.background = ''; btn.style.color = ''; }
    }, 2000);
  }).catch(() => {
    toast('Code: SWATHI200 — copy it manually!', '📋');
  });
}

// ── HERO ──────────────────────────────────────────────────────────────────────
function renderHero() {
  const slides = HERO_BANNERS.map((b, i) => `
    <div class="hero-slide ${i === state.heroIndex ? 'active' : ''}">
      <div class="hero-bg" style="background-image:url('${b.image}');${b.bg ? '' : ''}"></div>
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <h1>${b.title}</h1>
        <p>${b.subtitle}</p>
        <a href="#" class="btn-primary" onclick="navigate('products',{category:'${b.category}'}); return false;">${b.cta} →</a>
      </div>
    </div>
  `).join('');

  const dots = HERO_BANNERS.map((_, i) =>
    `<div class="hero-dot ${i === state.heroIndex ? 'active' : ''}" onclick="goHero(${i})"></div>`
  ).join('');

  return `
    <div class="hero" id="heroSlider">
      ${slides}
      <button class="hero-arrow prev" onclick="goHero(${(state.heroIndex - 1 + HERO_BANNERS.length) % HERO_BANNERS.length})">‹</button>
      <button class="hero-arrow next" onclick="goHero(${(state.heroIndex + 1) % HERO_BANNERS.length})">›</button>
      <div class="hero-dots">${dots}</div>
    </div>
  `;
}

function goHero(idx) {
  state.heroIndex = idx;
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.hero-dot');
  slides.forEach((s, i) => s.classList.toggle('active', i === idx));
  dots.forEach((d, i)   => d.classList.toggle('active', i === idx));
}

// Auto-advance hero
let heroTimer = null;
function startHeroTimer() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => {
    state.heroIndex = (state.heroIndex + 1) % HERO_BANNERS.length;
    const slides = document.querySelectorAll('.hero-slide');
    const dots   = document.querySelectorAll('.hero-dot');
    if (slides.length) {
      slides.forEach((s, i) => s.classList.toggle('active', i === state.heroIndex));
      dots.forEach((d, i)   => d.classList.toggle('active', i === state.heroIndex));
    } else {
      clearInterval(heroTimer);
    }
  }, 5000);
}

// ── CATEGORY STRIP ────────────────────────────────────────────────────────────
const CAT_EMOJI = { All: '✨', Makeup: '💄', Skincare: '🧴', Fragrance: '🌸', Haircare: '💇', Body: '🛁', Nails: '💅' };
function renderCategoryStrip() {
  return `
    <div class="categories-strip">
      ${CATEGORIES.map(c => `
        <div class="cat-pill" onclick="navigate('products',{category:'${c}'})">
          <div class="cat-pill-icon">${CAT_EMOJI[c] || '✨'}</div>
          <span>${c === 'All' ? 'All Products' : c}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ── PRODUCT SECTION ───────────────────────────────────────────────────────────
function renderProductSection(title, products, linkPage = 'products') {
  return `
    <div class="section">
      <div class="section-header">
        <h2 class="section-title">${title}</h2>
        <a href="#" class="section-link" onclick="navigate('${linkPage}'); return false;">View All →</a>
      </div>
      <div class="product-grid">
        ${products.map(p => renderProductCard(p)).join('')}
      </div>
    </div>
  `;
}

function renderProductCard(p) {
  const isWishlisted = state.wishlist.includes(p.id);
  const sale = p.originalPrice > p.price;
  return `
    <div class="product-card" onclick="viewProduct(${p.id})">
      <div class="product-card-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        ${p.new ? '<span class="badge badge-new">New</span>' : ''}
        ${sale ? '<span class="badge badge-sale">Sale</span>' : ''}
        ${p.bestseller && !p.new && !sale ? '<span class="badge badge-best">Best Seller</span>' : ''}
        <button class="wishlist-icon ${isWishlisted ? 'wishlisted' : ''}"
          onclick="event.stopPropagation(); toggleWishlist(${p.id}); this.classList.toggle('wishlisted'); this.style.color=state.wishlist.includes(${p.id})?'var(--pink)':'';"
          aria-label="Wishlist">
          ${isWishlisted ? '♥' : '♡'}
        </button>
        <button class="quick-add" onclick="event.stopPropagation(); addToCart(PRODUCTS.find(x=>x.id===${p.id}))">Quick Add</button>
      </div>
      <div class="product-card-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <div class="stars">${stars(p.rating)}</div>
          <span class="rating-count">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-price">
          <span class="price ${sale ? 'price-sale' : ''}">${fmt(p.price)}</span>
          ${sale ? `<span class="price-original">${fmt(p.originalPrice)}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

// ── PROMO BANNERS ─────────────────────────────────────────────────────────────
function renderPromoBanners() {
  const promos = [
    { img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=400&fit=crop', title: 'Makeup Edit', label: 'Shop Now →', cat: 'Makeup' },
    { img: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&fit=crop', title: 'Skincare Ritual', label: 'Discover →', cat: 'Skincare' },
    { img: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600&h=400&fit=crop', title: 'Fine Fragrance', label: 'Explore →', cat: 'Fragrance' },
  ];
  return `
    <div class="promo-grid">
      ${promos.map(p => `
        <div class="promo-card" onclick="navigate('products',{category:'${p.cat}'})">
          <img src="${p.img}" alt="${p.title}" loading="lazy" />
          <div class="promo-overlay">
            <h3>${p.title}</h3>
            <span>${p.label}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ── BRANDS STRIP ──────────────────────────────────────────────────────────────
function renderBrandsStrip() {
  const b = [...BRANDS, ...BRANDS]; // duplicate for seamless loop
  return `
    <div class="brands-strip">
      <div class="brands-track">
        ${b.map(br => `<span>${br}</span>`).join('')}
      </div>
    </div>
  `;
}

// ── NEWSLETTER ────────────────────────────────────────────────────────────────
function renderNewsletterSection() {
  return `
    <div class="newsletter">
      <h2>Join the Beauty Club</h2>
      <p>Get exclusive offers, new launches and beauty tips delivered to your inbox</p>
      <div class="newsletter-form">
        <input type="email" placeholder="Enter your email address" id="newsletterEmail" />
        <button onclick="subscribeNewsletter()">Subscribe</button>
      </div>
    </div>
  `;
}
function subscribeNewsletter() {
  const email = document.getElementById('newsletterEmail')?.value.trim();
  if (!email || !email.includes('@')) { toast('Please enter a valid email', '⚠️'); return; }
  toast('Welcome to the club! 🎉', '✓');
  if (document.getElementById('newsletterEmail')) document.getElementById('newsletterEmail').value = '';
}

// ── SHOP PAGE ─────────────────────────────────────────────────────────────────
function getFilteredProducts() {
  let list = [...PRODUCTS];
  if (state.filters.category !== 'All') list = list.filter(p => p.category === state.filters.category);
  if (state.filters.brands.length) list = list.filter(p => state.filters.brands.includes(p.brand));
  list = list.filter(p => p.price >= state.filters.minPrice && p.price <= (state.filters.maxPrice || 9999));
  if (state.filters.rating) list = list.filter(p => p.rating >= state.filters.rating);
  if (state.filters.sale) list = list.filter(p => p.originalPrice > p.price);
  if (state.filters.new) list = list.filter(p => p.new);
  if (state.filters.bestseller) list = list.filter(p => p.bestseller);

  // Sorting
  if (state.sort === 'price-asc')  list.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (state.sort === 'rating')     list.sort((a, b) => b.rating - a.rating);
  if (state.sort === 'newest')     list.sort((a, b) => (b.new ? 1 : 0) - (a.new ? 1 : 0));
  if (state.sort === 'bestseller') list.sort((a, b) => b.reviews - a.reviews);
  return list;
}

function renderShop() {
  const products = getFilteredProducts();
  const allBrands = [...new Set(PRODUCTS.filter(p =>
    state.filters.category === 'All' || p.category === state.filters.category
  ).map(p => p.brand))].sort();

  return `
    <div class="breadcrumb">
      <a href="#" onclick="navigate('home');return false;">Home</a> ›
      <span>Shop${state.filters.category !== 'All' ? ' / ' + state.filters.category : ''}</span>
    </div>
    <div class="shop-layout" id="shopLayout">
      <button class="filter-mobile-toggle" id="filterToggleBtn" onclick="toggleMobileFilters()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="12" y1="18" x2="20" y2="18"/></svg>
        Filters ${(state.filters.brands.length + (state.filters.minPrice?1:0) + (state.filters.maxPrice<9999?1:0) + (state.filters.rating?1:0) + (state.filters.sale?1:0) + (state.filters.new?1:0) + (state.filters.bestseller?1:0) + (state.filters.category!=='All'?1:0)) > 0 ? `<span class="filter-badge">${state.filters.brands.length + (state.filters.minPrice?1:0) + (state.filters.maxPrice<9999?1:0) + (state.filters.rating?1:0) + (state.filters.sale?1:0) + (state.filters.new?1:0) + (state.filters.bestseller?1:0) + (state.filters.category!=='All'?1:0)}</span>` : ''}
      </button>
      <aside class="filters-panel" id="filtersPanel">
        <div class="filter-title">
          Filters
          <span class="filter-clear" onclick="clearFilters()">Clear All</span>
        </div>

        <div class="filter-group">
          <div class="filter-group-title">Category</div>
          <div class="filter-options">
            ${CATEGORIES.map(c => `
              <label class="filter-option">
                <input type="radio" name="category" value="${c}" ${state.filters.category === c ? 'checked' : ''}
                  onchange="state.filters.category=this.value; refreshShop()" />
                ${c === 'All' ? 'All Products' : c}
              </label>
            `).join('')}
          </div>
        </div>

        <div class="filter-group">
          <div class="filter-group-title">Brand</div>
          <div class="filter-options" style="max-height:200px;overflow-y:auto">
            ${allBrands.map(b => `
              <label class="filter-option">
                <input type="checkbox" value="${b.replace(/"/g,'&quot;')}" ${state.filters.brands.includes(b) ? 'checked' : ''}
                  onchange="toggleBrandFilterSafe(${JSON.stringify(JSON.stringify(b))})" />
                ${b}
              </label>
            `).join('')}
          </div>
        </div>

        <div class="filter-group">
          <div class="filter-group-title">Price Range</div>
          <div class="price-range-inputs">
            <input type="number" placeholder="Min" value="${state.filters.minPrice || ''}"
              oninput="state.filters.minPrice=+this.value||0; refreshShop()" />
            <span>–</span>
            <input type="number" placeholder="Max" value="${state.filters.maxPrice < 9999 ? state.filters.maxPrice : ''}"
              oninput="state.filters.maxPrice=+this.value||9999; refreshShop()" />
          </div>
        </div>

        <div class="filter-group">
          <div class="filter-group-title">Min Rating</div>
          <div class="filter-options">
            ${[4.5, 4, 3].map(r => `
              <label class="filter-option">
                <input type="radio" name="rating" value="${r}" ${state.filters.rating === r ? 'checked' : ''}
                  onchange="state.filters.rating=+this.value; refreshShop()" />
                ${'★'.repeat(Math.floor(r))}${r % 1 ? '½' : ''} & up
              </label>
            `).join('')}
            <label class="filter-option">
              <input type="radio" name="rating" value="0" ${state.filters.rating === 0 ? 'checked' : ''}
                onchange="state.filters.rating=0; refreshShop()" />
              All Ratings
            </label>
          </div>
        </div>

        <div class="filter-group">
          <div class="filter-group-title">Offers</div>
          <div class="filter-options">
            <label class="filter-option">
              <input type="checkbox" ${state.filters.bestseller ? 'checked' : ''}
                onchange="state.filters.bestseller=this.checked; refreshShop()" />
              Best Sellers
            </label>
            <label class="filter-option">
              <input type="checkbox" ${state.filters.new ? 'checked' : ''}
                onchange="state.filters.new=this.checked; refreshShop()" />
              New Arrivals
            </label>
            <label class="filter-option">
              <input type="checkbox" ${state.filters.sale ? 'checked' : ''}
                onchange="state.filters.sale=this.checked; refreshShop()" />
              On Sale
            </label>
          </div>
        </div>
      </aside>

      <div class="shop-main">
        <div class="shop-toolbar">
          <div class="shop-count">${products.length} product${products.length !== 1 ? 's' : ''}</div>
          <select class="sort-select" onchange="state.sort=this.value; refreshShop()">
            <option value="featured"   ${state.sort==='featured'?'selected':''}>Featured</option>
            <option value="bestseller" ${state.sort==='bestseller'?'selected':''}>Best Sellers</option>
            <option value="newest"     ${state.sort==='newest'?'selected':''}>New Arrivals</option>
            <option value="price-asc"  ${state.sort==='price-asc'?'selected':''}>Price: Low to High</option>
            <option value="price-desc" ${state.sort==='price-desc'?'selected':''}>Price: High to Low</option>
            <option value="rating"     ${state.sort==='rating'?'selected':''}>Top Rated</option>
          </select>
        </div>

        ${renderActiveFilterChips()}

        ${products.length === 0
          ? '<div class="no-results"><h3>No products found</h3><p>Try adjusting your filters.</p></div>'
          : `<div class="product-grid">${products.map(p => renderProductCard(p)).join('')}</div>`
        }
      </div>
    </div>
    ${renderFooter()}
  `;
}

function renderActiveFilterChips() {
  const chips = [];
  if (state.filters.category !== 'All') chips.push([state.filters.category, () => { state.filters.category = 'All'; refreshShop(); }]);
  state.filters.brands.forEach(b => chips.push([b, () => { state.filters.brands = state.filters.brands.filter(x => x !== b); refreshShop(); }]));
  if (state.filters.minPrice > 0) chips.push([`Min $${state.filters.minPrice}`, () => { state.filters.minPrice = 0; refreshShop(); }]);
  if (state.filters.maxPrice < 9999) chips.push([`Max $${state.filters.maxPrice}`, () => { state.filters.maxPrice = 9999; refreshShop(); }]);
  if (state.filters.rating) chips.push([`${state.filters.rating}★+`, () => { state.filters.rating = 0; refreshShop(); }]);
  if (state.filters.bestseller) chips.push(['Best Sellers', () => { state.filters.bestseller = false; refreshShop(); }]);
  if (state.filters.new) chips.push(['New', () => { state.filters.new = false; refreshShop(); }]);
  if (state.filters.sale) chips.push(['On Sale', () => { state.filters.sale = false; refreshShop(); }]);

  if (!chips.length) return '';
  return `<div class="active-filters">
    ${chips.map(([label], i) => `
      <div class="filter-chip">
        ${label}
        <button onclick="filterChipRemove(${i})">✕</button>
      </div>
    `).join('')}
  </div>`;
}

// Store chip removers so onclick can reference them by index
let chipRemovers = [];
function refreshShop() {
  const root = document.getElementById('appRoot');
  root.innerHTML = renderShop();
  attachPageEvents();
}
// We need filterChipRemove to work — re-derive it on each render
function filterChipRemove(idx) {
  // Re-derive the same list and call the idx-th remover
  const chips = [];
  if (state.filters.category !== 'All') chips.push(() => { state.filters.category = 'All'; refreshShop(); });
  state.filters.brands.forEach(b => chips.push(() => { state.filters.brands = state.filters.brands.filter(x => x !== b); refreshShop(); }));
  if (state.filters.minPrice > 0) chips.push(() => { state.filters.minPrice = 0; refreshShop(); });
  if (state.filters.maxPrice < 9999) chips.push(() => { state.filters.maxPrice = 9999; refreshShop(); });
  if (state.filters.rating) chips.push(() => { state.filters.rating = 0; refreshShop(); });
  if (state.filters.bestseller) chips.push(() => { state.filters.bestseller = false; refreshShop(); });
  if (state.filters.new) chips.push(() => { state.filters.new = false; refreshShop(); });
  if (state.filters.sale) chips.push(() => { state.filters.sale = false; refreshShop(); });
  if (chips[idx]) chips[idx]();
}

function toggleBrandFilter(brand) {
  // brand is passed as a JSON-encoded string to avoid quote escaping issues
  const idx = state.filters.brands.indexOf(brand);
  if (idx === -1) state.filters.brands.push(brand);
  else state.filters.brands.splice(idx, 1);
  refreshShop();
}

// Safe brand filter toggle called from inline onclick with JSON-encoded brand name
function toggleBrandFilterSafe(encodedBrand) {
  const brand = JSON.parse(encodedBrand);
  toggleBrandFilter(brand);
}

function clearFilters() {
  state.filters = { category: 'All', brands: [], minPrice: 0, maxPrice: 9999, rating: 0, sale: false, new: false, bestseller: false };
  state.sort = 'featured';
  refreshShop();
}

function toggleMobileFilters() {
  const panel = document.getElementById('filtersPanel');
  if (panel) panel.classList.toggle('mobile-open');
}

// ── PRODUCT DETAIL ────────────────────────────────────────────────────────────
let detailState = { productId: null, selectedShade: null, qty: 1, mainImg: 0 };

function viewProduct(id) {
  detailState = { productId: id, selectedShade: null, qty: 1, mainImg: 0 };
  navigate('product');
}

function renderProductDetail() {
  const p = PRODUCTS.find(x => x.id === detailState.productId);
  if (!p) return '<div style="padding:80px;text-align:center">Product not found.</div>';
  const sale = p.originalPrice > p.price;
  const isWishlisted = state.wishlist.includes(p.id);
  const imgs = p.images || [p.image];

  return `
    <div class="breadcrumb">
      <a href="#" onclick="navigate('home');return false;">Home</a> ›
      <a href="#" onclick="navigate('products',{category:'${p.category}'});return false;">${p.category}</a> ›
      <span>${p.name}</span>
    </div>
    <div class="product-detail">
      <div class="product-gallery">
        <div class="gallery-main">
          <img src="${imgs[detailState.mainImg]}" alt="${p.name}" id="galleryMain" />
        </div>
        ${imgs.length > 1 ? `
          <div class="gallery-thumbs">
            ${imgs.map((img, i) => `
              <div class="gallery-thumb ${i === detailState.mainImg ? 'active' : ''}" onclick="switchGallery(${i})">
                <img src="${img}" alt="${p.name} ${i + 1}" />
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="product-detail-info">
        <div class="detail-brand">${p.brand}</div>
        <h1 class="detail-name">${p.name}</h1>
        <div class="detail-rating">
          <div class="stars">${stars(p.rating)}</div>
          <span style="font-size:15px;font-weight:600">${p.rating}</span>
          <span style="color:var(--gray-400);font-size:14px">(${p.reviews.toLocaleString()} reviews)</span>
        </div>
        <div class="detail-price-row">
          <span class="detail-price ${sale ? 'detail-price-sale' : ''}">${fmt(p.price)}</span>
          ${sale ? `<span class="detail-price-original">${fmt(p.originalPrice)}</span>
          <span style="background:var(--pink);color:#fff;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:700">
            SAVE ${Math.round((1 - p.price / p.originalPrice) * 100)}%
          </span>` : ''}
        </div>

        <p class="detail-desc">${p.description}</p>

        ${p.shades && p.shades.length ? `
          <div class="detail-shades">
            <h4>Shade / Size: ${detailState.selectedShade ? `<span style="color:var(--pink)">${detailState.selectedShade}</span>` : 'Select one'}</h4>
            <div class="shades-list">
              ${p.shades.map(s => `
                <button class="shade-btn ${detailState.selectedShade === s ? 'active' : ''}"
                  onclick="selectShade('${s.replace(/'/g,"\\'")}', ${p.id})">${s}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="detail-quantity">
          <h4>Quantity</h4>
          <div class="quantity-row">
            <div class="qty-control">
              <button class="qty-btn" onclick="changeDetailQty(-1)">−</button>
              <div class="qty-value" id="detailQtyVal">${detailState.qty}</div>
              <button class="qty-btn" onclick="changeDetailQty(1)">+</button>
            </div>
            <button class="add-to-cart-btn"
              onclick="addToCart(PRODUCTS.find(x=>x.id===${p.id}), detailState.selectedShade, detailState.qty)">
              Add to Bag — ${fmt(p.price * detailState.qty)}
            </button>
            <button class="wishlist-detail-btn ${isWishlisted ? 'text-pink' : ''}"
              onclick="toggleWishlist(${p.id}); this.classList.toggle('text-pink')"
              style="${isWishlisted ? 'color:var(--pink)' : ''}">
              ${isWishlisted ? '♥' : '♡'}
            </button>
          </div>
        </div>

        ${p.tags && p.tags.length ? `
          <div class="detail-tags">
            ${p.tags.map(t => `<span class="tag">#${t}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    </div>

    <!-- Related Products -->
    ${renderProductSection(
      'You May Also Like',
      PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4),
      'products'
    )}
    ${renderFooter()}
  `;
}

function switchGallery(idx) {
  detailState.mainImg = idx;
  const main = document.getElementById('galleryMain');
  const thumbs = document.querySelectorAll('.gallery-thumb');
  const p = PRODUCTS.find(x => x.id === detailState.productId);
  if (!p) return;
  const imgs = p.images || [p.image];
  if (main) main.src = imgs[idx];
  thumbs.forEach((t, i) => t.classList.toggle('active', i === idx));
}

function selectShade(shade, productId) {
  detailState.selectedShade = shade;
  document.querySelectorAll('.shade-btn').forEach(b => b.classList.toggle('active', b.textContent.trim() === shade));
  const h = document.querySelector('.detail-shades h4');
  if (h) h.innerHTML = `Shade / Size: <span style="color:var(--pink)">${shade}</span>`;
}

function changeDetailQty(delta) {
  detailState.qty = Math.max(1, detailState.qty + delta);
  const el = document.getElementById('detailQtyVal');
  if (el) el.textContent = detailState.qty;
  // Update button text
  const p = PRODUCTS.find(x => x.id === detailState.productId);
  if (p) {
    const btn = document.querySelector('.add-to-cart-btn');
    if (btn) btn.textContent = `Add to Bag — ${fmt(p.price * detailState.qty)}`;
  }
}

// ── SEARCH RESULTS ────────────────────────────────────────────────────────────
function renderSearchResults() {
  const q = state.searchQuery.toLowerCase();
  const results = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    (p.tags && p.tags.some(t => t.includes(q))) ||
    (p.description && p.description.toLowerCase().includes(q))
  );
  return `
    <div class="search-results-header">
      <h2>Search Results for "${state.searchQuery}"</h2>
      <p>${results.length} product${results.length !== 1 ? 's' : ''} found</p>
    </div>
    <div class="section" style="padding-top:24px">
      ${results.length === 0
        ? '<div class="no-results"><h3>No products found</h3><p>Try different keywords or browse our categories.</p></div>'
        : `<div class="product-grid">${results.map(p => renderProductCard(p)).join('')}</div>`
      }
    </div>
    ${renderFooter()}
  `;
}

// ── ABOUT PAGE ────────────────────────────────────────────────────────────────
function renderAbout() {
  return `
    <div class="about-hero">
      <h1>Beauty for Everyone</h1>
      <p>At GLAMOUR, we believe beauty is personal, powerful and inclusive. We curate the world's finest cosmetics and skincare so you can feel your most confident self.</p>
    </div>
    <div class="values-grid">
      <div class="value-card">
        <div class="value-icon">✨</div>
        <h3>Curated Quality</h3>
        <p>Every product we carry is selected by our expert beauty editors for performance, quality and value.</p>
      </div>
      <div class="value-card">
        <div class="value-icon">🌿</div>
        <h3>Clean Beauty</h3>
        <p>We champion brands committed to clean, sustainable ingredients without compromising efficacy.</p>
      </div>
      <div class="value-card">
        <div class="value-icon">💜</div>
        <h3>Inclusive Range</h3>
        <p>Our collection spans all skin tones, types and concerns — because great beauty has no limits.</p>
      </div>
      <div class="value-card">
        <div class="value-icon">🎁</div>
        <h3>Beauty Rewards</h3>
        <p>Earn points with every purchase and unlock exclusive perks, samples and early access to new launches.</p>
      </div>
    </div>
    <div class="section" style="background:var(--gray-100);padding:60px 80px;text-align:center">
      <h2 class="section-title" style="margin-bottom:16px">Our Story</h2>
      <p style="max-width:700px;margin:0 auto;font-size:16px;line-height:1.8;color:var(--gray-600)">
        Founded in 2020, GLAMOUR was born from a simple idea: bring the world's most coveted beauty brands together in one place, with expert guidance and a community of passionate beauty lovers. From cult skincare heroes to iconic fragrance houses, we have everything you need to express your unique beauty.
      </p>
    </div>
    ${renderFooter()}
  `;
}

// ── CHECKOUT PAGE ─────────────────────────────────────────────────────────────

// Checkout form state
const checkoutState = {
  paymentMethod: 'card',   // card | upi | netbanking | cod | wallet
  cardFlipped: false,
  step: 1,                 // 1=delivery, 2=payment, 3=review
  orderPlaced: false,
};

function renderCheckout() {
  if (state.cart.length === 0 && !checkoutState.orderPlaced) {
    return `
      <div style="text-align:center;padding:100px 20px">
        <div style="font-size:72px;margin-bottom:20px">🛍️</div>
        <h2 style="font-family:var(--font-serif);font-size:28px;margin-bottom:12px">Your bag is empty</h2>
        <p style="color:var(--gray-600);margin-bottom:28px">Add some products before checking out.</p>
        <button class="btn-primary" onclick="navigate('products')">Start Shopping →</button>
      </div>
      ${renderFooter()}
    `;
  }

  if (checkoutState.orderPlaced) return renderOrderSuccess();

  const subtotal = cartTotal();
  const discount = cartDiscount(subtotal);
  const shipping  = subtotal >= 50 ? 0 : 9.95;
  const total     = subtotal - discount + shipping;

  return `
    <div class="breadcrumb">
      <a href="#" onclick="navigate('home');return false;">Home</a> ›
      <a href="#" onclick="navigate('products');return false;">Shop</a> ›
      <span>Checkout</span>
    </div>

    <!-- Step indicators -->
    <div class="checkout-steps">
      <div class="checkout-step ${checkoutState.step >= 1 ? 'active' : ''} ${checkoutState.step > 1 ? 'done' : ''}">
        <div class="step-circle">${checkoutState.step > 1 ? '✓' : '1'}</div>
        <span>Delivery</span>
      </div>
      <div class="step-line ${checkoutState.step > 1 ? 'done' : ''}"></div>
      <div class="checkout-step ${checkoutState.step >= 2 ? 'active' : ''} ${checkoutState.step > 2 ? 'done' : ''}">
        <div class="step-circle">${checkoutState.step > 2 ? '✓' : '2'}</div>
        <span>Payment</span>
      </div>
      <div class="step-line ${checkoutState.step > 2 ? 'done' : ''}"></div>
      <div class="checkout-step ${checkoutState.step >= 3 ? 'active' : ''}">
        <div class="step-circle">3</div>
        <span>Review</span>
      </div>
    </div>

    <div class="checkout-layout">
      <!-- LEFT: Forms -->
      <div class="checkout-left">

        ${checkoutState.step === 1 ? renderDeliveryStep() : ''}
        ${checkoutState.step === 2 ? renderPaymentStep() : ''}
        ${checkoutState.step === 3 ? renderReviewStep() : ''}

      </div>

      <!-- RIGHT: Order Summary -->
      <div class="checkout-right">
        <div class="order-summary-card">
          <h3 class="summary-title">Order Summary</h3>

          <div class="summary-items">
            ${state.cart.map(item => `
              <div class="summary-item">
                <div class="summary-item-img">
                  <img src="${item.image}" alt="${item.name}" />
                  <span class="summary-item-qty">${item.qty}</span>
                </div>
                <div class="summary-item-info">
                  <div class="summary-item-name">${item.name}</div>
                  <div class="summary-item-brand">${item.brand}</div>
                  ${item.shade ? `<div class="summary-item-shade">${item.shade}</div>` : ''}
                </div>
                <div class="summary-item-price">${fmt(item.price * item.qty)}</div>
              </div>
            `).join('')}
          </div>

          <div class="summary-divider"></div>

          <!-- Coupon on checkout -->
          ${state.coupon ? `
            <div class="summary-coupon-applied">
              🏷️ <strong>${state.coupon.code}</strong> — ${state.coupon.label}
              <button onclick="removeCoupon(); navigate('checkout')" style="font-size:11px;color:var(--pink);margin-left:auto">Remove</button>
            </div>
          ` : `
            <div class="summary-coupon-row">
              <input id="checkoutCouponInput" class="coupon-input" type="text"
                placeholder="Coupon code" style="text-transform:uppercase;border-radius:8px 0 0 8px;border:1.5px solid var(--gray-200);border-right:none"
                onkeydown="if(event.key==='Enter') applyCheckoutCoupon()" />
              <button class="coupon-btn" onclick="applyCheckoutCoupon()" style="border-radius:0 8px 8px 0">Apply</button>
            </div>
          `}

          <div class="summary-divider"></div>

          <div class="summary-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
          ${discount > 0 ? `<div class="summary-row discount-row"><span>Discount (${state.coupon.label})</span><span>−${fmt(discount)}</span></div>` : ''}
          <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span style="color:var(--pink)">Free</span>' : fmt(shipping)}</span></div>
          <div class="summary-row"><span>Tax (8%)</span><span>${fmt(total * 0.08)}</span></div>

          <div class="summary-divider"></div>
          <div class="summary-row total-row">
            <span>Total</span>
            <span>${fmt(total + total * 0.08)}</span>
          </div>
          ${discount > 0 ? `<div style="text-align:right;font-size:12px;color:var(--pink);font-weight:700;margin-top:4px">You save ${fmt(discount)}! 🎉</div>` : ''}

          <div class="summary-secure">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Secure 256-bit SSL encryption
          </div>

          <div class="accepted-cards">
            <span class="pay-icon-badge" style="background:#1a1f71;color:#fff">VISA</span>
            <span class="pay-icon-badge" style="background:#eb001b;color:#fff">MC</span>
            <span class="pay-icon-badge" style="background:#2557d6;color:#fff">AMEX</span>
            <span class="pay-icon-badge" style="background:#009cde;color:#fff">PayPal</span>
            <span class="pay-icon-badge" style="background:#000;color:#fff">⬛ Pay</span>
            <span class="pay-icon-badge" style="background:#4285f4;color:#fff">G Pay</span>
          </div>
        </div>
      </div>
    </div>
    ${renderFooter()}
  `;
}

// ── STEP 1: DELIVERY ──────────────────────────────────────────────────────────
function renderDeliveryStep() {
  return `
    <div class="checkout-card">
      <h3 class="checkout-card-title">
        <span class="card-step-num">1</span> Delivery Information
      </h3>

      <div class="form-row">
        <div class="form-group">
          <label>First Name *</label>
          <input type="text" id="firstName" class="form-input" placeholder="Jane" />
        </div>
        <div class="form-group">
          <label>Last Name *</label>
          <input type="text" id="lastName" class="form-input" placeholder="Doe" />
        </div>
      </div>

      <div class="form-group">
        <label>Email Address *</label>
        <input type="email" id="email" class="form-input" placeholder="jane@example.com" />
      </div>

      <div class="form-group">
        <label>Phone Number *</label>
        <div class="phone-row">
          <select class="form-input phone-code">
            <option value="+1">🇺🇸 +1</option>
            <option value="+91">🇮🇳 +91</option>
            <option value="+44">🇬🇧 +44</option>
            <option value="+61">🇦🇺 +61</option>
            <option value="+971">🇦🇪 +971</option>
            <option value="+65">🇸🇬 +65</option>
          </select>
          <input type="tel" id="phone" class="form-input" placeholder="123 456 7890" style="flex:1" />
        </div>
      </div>

      <div class="form-group">
        <label>Address Line 1 *</label>
        <input type="text" id="address1" class="form-input" placeholder="123 Beauty Lane" />
      </div>
      <div class="form-group">
        <label>Address Line 2</label>
        <input type="text" id="address2" class="form-input" placeholder="Apt, Suite, Floor (optional)" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>City *</label>
          <input type="text" id="city" class="form-input" placeholder="New York" />
        </div>
        <div class="form-group">
          <label>State / Province *</label>
          <input type="text" id="state_field" class="form-input" placeholder="NY" />
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>ZIP / Postal Code *</label>
          <input type="text" id="zip" class="form-input" placeholder="10001" />
        </div>
        <div class="form-group">
          <label>Country *</label>
          <select id="country" class="form-input">
            <option>United States</option>
            <option>India</option>
            <option>United Kingdom</option>
            <option>Australia</option>
            <option>Canada</option>
            <option>UAE</option>
            <option>Singapore</option>
          </select>
        </div>
      </div>

      <h4 style="margin:24px 0 14px;font-size:15px;font-weight:700">Delivery Method</h4>
      <div class="delivery-options">
        <label class="delivery-option active" id="delOpt1" onclick="selectDelivery(this)">
          <input type="radio" name="delivery" value="standard" checked />
          <div class="delivery-option-info">
            <strong>Standard Delivery</strong>
            <span>5–7 business days</span>
          </div>
          <span class="delivery-price" style="color:var(--pink)">Free</span>
        </label>
        <label class="delivery-option" id="delOpt2" onclick="selectDelivery(this)">
          <input type="radio" name="delivery" value="express" />
          <div class="delivery-option-info">
            <strong>Express Delivery</strong>
            <span>2–3 business days</span>
          </div>
          <span class="delivery-price">$9.99</span>
        </label>
        <label class="delivery-option" id="delOpt3" onclick="selectDelivery(this)">
          <input type="radio" name="delivery" value="overnight" />
          <div class="delivery-option-info">
            <strong>Overnight Delivery</strong>
            <span>Next business day</span>
          </div>
          <span class="delivery-price">$19.99</span>
        </label>
      </div>

      <button class="checkout-next-btn" onclick="goToPayment()">
        Continue to Payment
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  `;
}

function selectDelivery(el) {
  document.querySelectorAll('.delivery-option').forEach(o => o.classList.remove('active'));
  el.classList.add('active');
}

function goToPayment() {
  const required = ['firstName','lastName','email','phone','address1','city','state_field','zip'];
  for (const id of required) {
    const el = document.getElementById(id);
    if (!el || !el.value.trim()) {
      el && (el.style.borderColor = 'var(--pink)');
      toast('Please fill in all required fields', '⚠️');
      el && el.focus();
      return;
    }
    el.style.borderColor = '';
  }
  checkoutState.step = 2;
  navigate('checkout');
}

// ── STEP 2: PAYMENT ───────────────────────────────────────────────────────────
function renderPaymentStep() {
  const m = checkoutState.paymentMethod;
  return `
    <div class="checkout-card">
      <h3 class="checkout-card-title">
        <span class="card-step-num">2</span> Payment Method
      </h3>

      <!-- Payment tabs -->
      <div class="payment-tabs">
        ${[
          { id:'card',       icon:'💳', label:'Credit / Debit Card' },
          { id:'upi',        icon:'📱', label:'UPI' },
          { id:'netbanking', icon:'🏦', label:'Net Banking' },
          { id:'wallet',     icon:'👛', label:'Wallets' },
          { id:'cod',        icon:'💵', label:'Cash on Delivery' },
        ].map(t => `
          <button class="pay-tab ${m === t.id ? 'active' : ''}" onclick="switchPayment('${t.id}')">
            <span>${t.icon}</span> ${t.label}
          </button>
        `).join('')}
      </div>

      <!-- Payment panels -->
      <div class="payment-panel">
        ${m === 'card'       ? renderCardPanel() : ''}
        ${m === 'upi'        ? renderUPIPanel() : ''}
        ${m === 'netbanking' ? renderNetBankingPanel() : ''}
        ${m === 'wallet'     ? renderWalletPanel() : ''}
        ${m === 'cod'        ? renderCODPanel() : ''}
      </div>

      <div class="checkout-nav-row">
        <button class="checkout-back-btn" onclick="checkoutState.step=1; navigate('checkout')">
          ← Back to Delivery
        </button>
        <button class="checkout-next-btn" onclick="goToReview()">
          Review Order →
        </button>
      </div>
    </div>
  `;
}

// Credit / Debit Card
function renderCardPanel() {
  return `
    <div class="card-panel">
      <!-- Visual card -->
      <div class="card-preview-wrapper">
        <div class="card-preview ${checkoutState.cardFlipped ? 'flipped' : ''}" id="cardPreview">
          <div class="card-front">
            <div class="card-front-top">
              <span class="card-chip">▬▬</span>
              <div class="card-network" id="cardNetworkLogo">VISA</div>
            </div>
            <div class="card-number-display" id="cardNumDisplay">•••• •••• •••• ••••</div>
            <div class="card-front-bottom">
              <div>
                <div class="card-label">Card Holder</div>
                <div class="card-value" id="cardNameDisplay">FULL NAME</div>
              </div>
              <div>
                <div class="card-label">Expires</div>
                <div class="card-value" id="cardExpDisplay">MM/YY</div>
              </div>
            </div>
          </div>
          <div class="card-back">
            <div class="card-back-strip"></div>
            <div class="card-cvv-row">
              <span class="card-cvv-label">CVV</span>
              <div class="card-cvv-box" id="cardCvvDisplay">•••</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Card form -->
      <div class="card-form">
        <div class="form-group">
          <label>Card Number *</label>
          <div class="card-input-wrapper">
            <input type="text" id="cardNumber" class="form-input" placeholder="1234 5678 9012 3456"
              maxlength="19"
              oninput="formatCardNumber(this); updateCardPreview()"
              onfocus="checkoutState.cardFlipped=false; updateCardPreview()" />
            <span class="card-input-icon" id="cardTypeIcon">💳</span>
          </div>
        </div>

        <div class="form-group">
          <label>Cardholder Name *</label>
          <input type="text" id="cardName" class="form-input" placeholder="Jane Doe"
            oninput="updateCardPreview()"
            onfocus="checkoutState.cardFlipped=false; updateCardPreview()" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Expiry Date *</label>
            <input type="text" id="cardExpiry" class="form-input" placeholder="MM / YY"
              maxlength="7"
              oninput="formatExpiry(this); updateCardPreview()"
              onfocus="checkoutState.cardFlipped=false; updateCardPreview()" />
          </div>
          <div class="form-group">
            <label>CVV *</label>
            <input type="password" id="cardCvv" class="form-input" placeholder="•••"
              maxlength="4"
              oninput="updateCardPreview()"
              onfocus="checkoutState.cardFlipped=true; flipCard(true)"
              onblur="checkoutState.cardFlipped=false; flipCard(false)" />
          </div>
        </div>

        <label class="form-check">
          <input type="checkbox" id="saveCard" />
          <span>Save this card for future purchases</span>
        </label>
      </div>

      <div class="accepted-cards" style="margin-top:20px">
        <span style="font-size:12px;color:var(--gray-400);margin-right:8px">We accept:</span>
        <span class="pay-icon-badge" style="background:#1a1f71;color:#fff">VISA</span>
        <span class="pay-icon-badge" style="background:#eb001b;color:#fff">MC</span>
        <span class="pay-icon-badge" style="background:#2557d6;color:#fff">AMEX</span>
        <span class="pay-icon-badge" style="background:#f79e1b;color:#fff">Maestro</span>
        <span class="pay-icon-badge" style="background:#00A1DF;color:#fff">Discover</span>
        <span class="pay-icon-badge" style="background:#003087;color:#fff">Diners</span>
      </div>
    </div>
  `;
}

// UPI
function renderUPIPanel() {
  return `
    <div class="upi-panel">
      <p style="font-size:14px;color:var(--gray-600);margin-bottom:20px">Enter your UPI ID or scan the QR code to pay instantly.</p>

      <div class="form-group">
        <label>UPI ID *</label>
        <div class="upi-input-row">
          <input type="text" id="upiId" class="form-input" placeholder="yourname@upi" style="flex:1" />
          <button class="upi-verify-btn" onclick="verifyUPI()">Verify</button>
        </div>
        <div id="upiStatus" style="margin-top:6px;font-size:13px"></div>
      </div>

      <div class="upi-divider"><span>OR</span></div>

      <div class="upi-apps">
        <div class="upi-app-grid">
          ${[
            { name:'GPay',    color:'#4285f4', icon:'G' },
            { name:'PhonePe', color:'#5f259f', icon:'₱' },
            { name:'Paytm',   color:'#00baf2', icon:'P' },
            { name:'BHIM',    color:'#138808', icon:'B' },
            { name:'Amazon',  color:'#ff9900', icon:'A' },
            { name:'CRED',    color:'#1c1c1c', icon:'C' },
          ].map(app => `
            <button class="upi-app-btn" onclick="selectUPIApp('${app.name}')">
              <div class="upi-app-icon" style="background:${app.color}">${app.icon}</div>
              <span>${app.name}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div style="text-align:center;margin-top:20px">
        <div class="qr-placeholder">
          <div class="qr-inner">
            <div style="font-size:48px">▦</div>
            <p style="font-size:12px;color:var(--gray-400);margin-top:6px">Scan to pay</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function verifyUPI() {
  const val = document.getElementById('upiId')?.value.trim();
  const status = document.getElementById('upiStatus');
  if (!val) { if(status) status.innerHTML = '<span style="color:orange">⚠️ Enter a UPI ID</span>'; return; }
  if (val.includes('@')) {
    if(status) status.innerHTML = '<span style="color:green">✓ UPI ID verified successfully</span>';
  } else {
    if(status) status.innerHTML = '<span style="color:var(--pink)">✗ Invalid UPI ID format (e.g. name@upi)</span>';
  }
}

function selectUPIApp(app) {
  document.querySelectorAll('.upi-app-btn').forEach(b => b.classList.remove('selected'));
  event.currentTarget.classList.add('selected');
  toast(`${app} selected for payment`, '📱');
}

// Net Banking
function renderNetBankingPanel() {
  const banks = [
    { name:'State Bank of India', code:'SBI' },
    { name:'HDFC Bank', code:'HDFC' },
    { name:'ICICI Bank', code:'ICICI' },
    { name:'Axis Bank', code:'AXIS' },
    { name:'Kotak Mahindra', code:'KOTAK' },
    { name:'Bank of America', code:'BOA' },
    { name:'Chase Bank', code:'CHASE' },
    { name:'Citibank', code:'CITI' },
    { name:'Wells Fargo', code:'WF' },
    { name:'Barclays', code:'BARC' },
  ];
  return `
    <div class="netbanking-panel">
      <p style="font-size:14px;color:var(--gray-600);margin-bottom:20px">Select your bank to continue to secure net banking portal.</p>
      <div class="bank-grid">
        ${banks.map(b => `
          <label class="bank-option">
            <input type="radio" name="bank" value="${b.code}" onchange="selectBank('${b.name}')" />
            <div class="bank-option-inner">
              <div class="bank-icon">${b.code.charAt(0)}</div>
              <span>${b.name}</span>
            </div>
          </label>
        `).join('')}
      </div>
      <div class="form-group" style="margin-top:16px">
        <label>Or search your bank</label>
        <input type="text" class="form-input" placeholder="Type bank name…" oninput="filterBanks(this.value)" />
      </div>
    </div>
  `;
}
function selectBank(name) { toast(`${name} selected`, '🏦'); }
function filterBanks(q) { /* visual only for demo */ }

// Wallets
function renderWalletPanel() {
  const wallets = [
    { name:'PayPal',     color:'#003087', text:'#fff', symbol:'PP' },
    { name:'Apple Pay',  color:'#000',    text:'#fff', symbol:'⬛' },
    { name:'Google Pay', color:'#4285f4', text:'#fff', symbol:'G' },
    { name:'Amazon Pay', color:'#ff9900', text:'#fff', symbol:'A' },
    { name:'Samsung Pay',color:'#1428a0', text:'#fff', symbol:'S' },
    { name:'Paytm',      color:'#00baf2', text:'#fff', symbol:'P' },
  ];
  return `
    <div class="wallet-panel">
      <p style="font-size:14px;color:var(--gray-600);margin-bottom:20px">Choose your digital wallet to complete the payment.</p>
      <div class="wallet-grid">
        ${wallets.map(w => `
          <button class="wallet-btn" onclick="selectWallet('${w.name}', this)">
            <div class="wallet-icon" style="background:${w.color};color:${w.text}">${w.symbol}</div>
            <span>${w.name}</span>
          </button>
        `).join('')}
      </div>
      <div id="walletSelected" style="margin-top:16px;font-size:14px;color:var(--gray-600);text-align:center"></div>
    </div>
  `;
}
function selectWallet(name, el) {
  document.querySelectorAll('.wallet-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('walletSelected').innerHTML = `<span style="color:green">✓ ${name} selected. You'll be redirected to complete payment.</span>`;
}

// Cash on Delivery
function renderCODPanel() {
  return `
    <div class="cod-panel">
      <div class="cod-info">
        <div class="cod-icon">💵</div>
        <div>
          <h4>Cash on Delivery</h4>
          <p>Pay in cash when your order arrives. A nominal COD fee of <strong>$2.99</strong> will be added.</p>
        </div>
      </div>
      <div class="cod-note">
        ✓ No online payment needed<br/>
        ✓ Pay when you receive<br/>
        ✓ Keep exact change ready<br/>
        ✗ Not available for international orders
      </div>
    </div>
  `;
}

function switchPayment(method) {
  checkoutState.paymentMethod = method;
  navigate('checkout');
}

function formatCardNumber(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 16);
  input.value = val.replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 4);
  if (val.length >= 3) val = val.slice(0,2) + ' / ' + val.slice(2);
  input.value = val;
}
function flipCard(flip) {
  const preview = document.getElementById('cardPreview');
  if (preview) preview.classList.toggle('flipped', flip);
}
function updateCardPreview() {
  const num  = document.getElementById('cardNumber')?.value || '';
  const name = document.getElementById('cardName')?.value  || '';
  const exp  = document.getElementById('cardExpiry')?.value|| '';
  const cvv  = document.getElementById('cardCvv')?.value   || '';

  const numDisplay = document.getElementById('cardNumDisplay');
  if (numDisplay) numDisplay.textContent = num.padEnd(19, '•').slice(0,19).replace(/\d(?=\d{4})/g, '•') || '•••• •••• •••• ••••';

  const nameDisplay = document.getElementById('cardNameDisplay');
  if (nameDisplay) nameDisplay.textContent = name.toUpperCase() || 'FULL NAME';

  const expDisplay = document.getElementById('cardExpDisplay');
  if (expDisplay) expDisplay.textContent = exp || 'MM/YY';

  const cvvDisplay = document.getElementById('cardCvvDisplay');
  if (cvvDisplay) cvvDisplay.textContent = cvv ? '•'.repeat(cvv.length) : '•••';

  // Detect network
  const raw = num.replace(/\s/g,'');
  const logo = document.getElementById('cardNetworkLogo');
  const icon = document.getElementById('cardTypeIcon');
  if (logo) {
    if      (raw.startsWith('4'))        { logo.textContent='VISA';     if(icon) icon.textContent='💳'; }
    else if (/^5[1-5]/.test(raw))       { logo.textContent='MC';       if(icon) icon.textContent='💳'; }
    else if (/^3[47]/.test(raw))        { logo.textContent='AMEX';     if(icon) icon.textContent='💳'; }
    else if (/^6(?:011|5)/.test(raw))   { logo.textContent='DISCOVER'; if(icon) icon.textContent='💳'; }
    else                                 { logo.textContent='CARD';     if(icon) icon.textContent='💳'; }
  }
}

function applyCheckoutCoupon() {
  const input = document.getElementById('checkoutCouponInput');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  const coupon = COUPONS[code];
  if (!coupon) { toast('Invalid coupon code', '❌'); return; }
  const subtotal = cartTotal();
  if (subtotal < coupon.minOrder) { toast(`Min. order of ${fmt(coupon.minOrder)} required`, '⚠️'); return; }
  state.coupon = { code, ...coupon };
  persist();
  toast(`Coupon applied — ${coupon.label}! 🎉`, '✓');
  navigate('checkout');
}

function goToReview() {
  const m = checkoutState.paymentMethod;
  if (m === 'card') {
    const num = document.getElementById('cardNumber')?.value.replace(/\s/g,'');
    const name = document.getElementById('cardName')?.value.trim();
    const exp  = document.getElementById('cardExpiry')?.value.trim();
    const cvv  = document.getElementById('cardCvv')?.value.trim();
    if (!num || num.length < 16) { toast('Enter a valid card number', '⚠️'); return; }
    if (!name)                   { toast('Enter cardholder name', '⚠️'); return; }
    if (!exp || exp.length < 4)  { toast('Enter expiry date', '⚠️'); return; }
    if (!cvv || cvv.length < 3)  { toast('Enter CVV', '⚠️'); return; }
  }
  if (m === 'upi') {
    const id = document.getElementById('upiId')?.value.trim();
    if (!id || !id.includes('@')) { toast('Enter a valid UPI ID', '⚠️'); return; }
  }
  checkoutState.step = 3;
  navigate('checkout');
}

// ── STEP 3: REVIEW ────────────────────────────────────────────────────────────
function renderReviewStep() {
  const subtotal = cartTotal();
  const discount = cartDiscount(subtotal);
  const shipping  = subtotal >= 50 ? 0 : 9.95;
  const tax       = (subtotal - discount + shipping) * 0.08;
  const total     = subtotal - discount + shipping + tax;
  const m = checkoutState.paymentMethod;
  const methodLabels = { card:'Credit / Debit Card', upi:'UPI', netbanking:'Net Banking', wallet:'Digital Wallet', cod:'Cash on Delivery' };

  return `
    <div class="checkout-card">
      <h3 class="checkout-card-title">
        <span class="card-step-num">3</span> Review & Place Order
      </h3>

      <div class="review-section">
        <div class="review-section-header">
          <span>📦 Delivery Details</span>
          <button class="review-edit" onclick="checkoutState.step=1; navigate('checkout')">Edit</button>
        </div>
        <div class="review-info">Swathi · swathi@example.com</div>
        <div class="review-info">123 Beauty Lane, New York, NY 10001, US</div>
        <div class="review-info" style="color:var(--pink)">Standard Delivery · Free · 5–7 days</div>
      </div>

      <div class="review-section">
        <div class="review-section-header">
          <span>💳 Payment Method</span>
          <button class="review-edit" onclick="checkoutState.step=2; navigate('checkout')">Edit</button>
        </div>
        <div class="review-info">${methodLabels[m]}</div>
        ${m === 'card' ? '<div class="review-info" style="color:var(--gray-400)">Card ending in ••••</div>' : ''}
      </div>

      <div class="review-section">
        <div class="review-section-header"><span>🛍️ Items (${state.cart.length})</span></div>
        ${state.cart.map(item => `
          <div class="review-item">
            <img src="${item.image}" alt="${item.name}" class="review-item-img" />
            <div class="review-item-detail">
              <div style="font-weight:600">${item.name}</div>
              <div style="color:var(--gray-400);font-size:12px">${item.brand} ${item.shade ? '· '+item.shade : ''}</div>
            </div>
            <div style="font-weight:700">× ${item.qty} · ${fmt(item.price * item.qty)}</div>
          </div>
        `).join('')}
      </div>

      <div class="review-totals">
        <div class="review-total-row"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
        ${discount > 0 ? `<div class="review-total-row" style="color:var(--pink)"><span>Discount (${state.coupon.label})</span><span>−${fmt(discount)}</span></div>` : ''}
        <div class="review-total-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : fmt(shipping)}</span></div>
        <div class="review-total-row"><span>Tax (8%)</span><span>${fmt(tax)}</span></div>
        <div class="review-total-row final-total"><span>Grand Total</span><span>${fmt(total)}</span></div>
      </div>

      <label class="form-check" style="margin-bottom:20px">
        <input type="checkbox" id="agreeTerms" />
        <span>I agree to the <a href="#" style="color:var(--pink)">Terms & Conditions</a> and <a href="#" style="color:var(--pink)">Privacy Policy</a></span>
      </label>

      <div class="checkout-nav-row">
        <button class="checkout-back-btn" onclick="checkoutState.step=2; navigate('checkout')">
          ← Back to Payment
        </button>
        <button class="place-order-btn" onclick="placeOrder()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Place Order — ${fmt(total)}
        </button>
      </div>
    </div>
  `;
}

function placeOrder() {
  if (!document.getElementById('agreeTerms')?.checked) {
    toast('Please agree to the Terms & Conditions', '⚠️');
    return;
  }
  // Simulate processing
  const btn = document.querySelector('.place-order-btn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Processing…';
  }
  setTimeout(() => {
    checkoutState.orderPlaced = true;
    checkoutState.step = 1;
    state.cart = [];
    state.coupon = null;
    persist();
    updateCartCount();
    navigate('checkout');
  }, 2000);
}

// ── ORDER SUCCESS ─────────────────────────────────────────────────────────────
function renderOrderSuccess() {
  const orderId = 'GLM' + Date.now().toString().slice(-8);
  return `
    <div class="order-success">
      <div class="success-animation">
        <div class="success-circle">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
      </div>
      <h1 class="success-title">Order Placed Successfully! 🎉</h1>
      <p class="success-sub">Thank you for shopping with <strong>GLAMOUR</strong>. Your beauty haul is on its way!</p>

      <div class="success-order-box">
        <div class="success-order-id">Order ID: <strong>#${orderId}</strong></div>
        <div class="success-order-info">📧 Confirmation sent to your email</div>
        <div class="success-order-info">🚚 Estimated delivery: 5–7 business days</div>
        <div class="success-order-info">📦 Track your order in <strong>My Orders</strong></div>
      </div>

      <div class="success-actions">
        <button class="btn-primary" onclick="checkoutState.orderPlaced=false; navigate('products')">
          Continue Shopping →
        </button>
        <button class="btn-outline" onclick="checkoutState.orderPlaced=false; navigate('home')">
          Back to Home
        </button>
      </div>
    </div>
    ${renderFooter()}
  `;
}

// ── FOOTER ────────────────────────────────────────────────────────────────────
function renderFooter() {
  return `
    <footer class="footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="logo">GLAMOUR</div>
          <p>Your destination for luxury beauty, skincare, fragrance and more. Discover the world's finest cosmetics brands in one place.</p>
          <div class="social-links">
            <a class="social-btn" href="#" aria-label="Instagram">📸</a>
            <a class="social-btn" href="#" aria-label="TikTok">🎵</a>
            <a class="social-btn" href="#" aria-label="YouTube">▶️</a>
            <a class="social-btn" href="#" aria-label="Pinterest">📌</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Shop</h4>
          <a href="#" onclick="navigate('products',{category:'Makeup'});return false;">Makeup</a>
          <a href="#" onclick="navigate('products',{category:'Skincare'});return false;">Skincare</a>
          <a href="#" onclick="navigate('products',{category:'Fragrance'});return false;">Fragrance</a>
          <a href="#" onclick="navigate('products',{category:'Haircare'});return false;">Haircare</a>
          <a href="#" onclick="navigate('products',{category:'Body'});return false;">Body & Bath</a>
          <a href="#" onclick="navigate('products',{category:'Nails'});return false;">Nails</a>
        </div>
        <div class="footer-col">
          <h4>Help</h4>
          <a href="#">Track My Order</a>
          <a href="#">Returns & Exchanges</a>
          <a href="#">Shipping Info</a>
          <a href="#">FAQ</a>
          <a href="#">Contact Us</a>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="#" onclick="navigate('about');return false;">About Us</a>
          <a href="#">Careers</a>
          <a href="#">Press</a>
          <a href="#">Sustainability</a>
          <a href="#">Beauty Rewards</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 GLAMOUR Beauty. All rights reserved.</span>
        <div class="payment-icons">
          <span class="payment-icon">VISA</span>
          <span class="payment-icon">MC</span>
          <span class="payment-icon">AMEX</span>
          <span class="payment-icon">PayPal</span>
          <span class="payment-icon">ApplePay</span>
        </div>
      </div>
    </footer>
  `;
}

// ── ATTACH EVENTS ─────────────────────────────────────────────────────────────
function attachPageEvents() {
  if (state.currentPage === 'home') {
    startHeroTimer();
  }
  // Lazy-load fade-in for all images in the rendered page
  setTimeout(() => {
    document.querySelectorAll('#appRoot img').forEach(img => {
      if (img.complete) {
        img.classList.add('loaded');
      } else {
        img.addEventListener('load', () => img.classList.add('loaded'));
        img.addEventListener('error', () => {
          // Fallback gradient placeholder on broken images
          img.style.opacity = '1';
          img.parentElement.style.background = 'linear-gradient(135deg, #fce4ec 0%, #f3e5f5 100%)';
        });
      }
    });
  }, 50);
}

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Nav links
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const page = el.dataset.page;
      const cat  = el.dataset.category;
      // Reset filters when going home or to fresh shop
      if (page === 'home') {
        state.filters.category = 'All';
        state.filters.brands = [];
        state.filters.rating = 0;
        state.filters.minPrice = 0;
        state.filters.maxPrice = 9999;
        state.filters.sale = false;
        state.filters.new = false;
        state.filters.bestseller = false;
        state.sort = 'featured';
      }
      if (cat) { state.filters.category = cat; }
      navigate(page);
      // Close mobile nav
      document.getElementById('navLinks').classList.remove('open');
      document.getElementById('mobileOverlay').classList.remove('show');
    });
  });

  // Hamburger
  document.getElementById('hamburgerBtn').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
    document.getElementById('mobileOverlay').classList.toggle('show');
  });
  document.getElementById('mobileOverlay').addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open');
    document.getElementById('mobileOverlay').classList.remove('show');
  });

  // Cart
  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);

  // Search
  const searchInput = document.getElementById('searchInput');
  const searchBtn   = document.getElementById('searchBtn');
  function doSearch() {
    const q = searchInput.value.trim();
    if (!q) return;
    state.searchQuery = q;
    navigate('search');
  }
  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

  // Wishlist btn
  document.getElementById('wishlistBtn').addEventListener('click', () => {
    toast(`You have ${state.wishlist.length} item${state.wishlist.length !== 1 ? 's' : ''} in your wishlist ♥`, '♥');
  });

  // Initial render
  updateCartCount();
  navigate('home');

  // ── Back to top button ──
  const btt = document.createElement('button');
  btt.id = 'backToTop';
  btt.innerHTML = '↑';
  btt.setAttribute('aria-label', 'Back to top');
  btt.style.cssText = `
    position:fixed;bottom:32px;right:32px;
    width:44px;height:44px;border-radius:50%;
    background:var(--black);color:var(--white);
    font-size:18px;font-weight:700;
    box-shadow:var(--shadow-lg);
    z-index:400;opacity:0;
    transition:opacity 0.3s,background 0.25s;
    pointer-events:none;
    display:flex;align-items:center;justify-content:center;
    border:none;cursor:pointer;
  `;
  document.body.appendChild(btt);
  btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => {
    const show = window.scrollY > 400;
    btt.style.opacity = show ? '1' : '0';
    btt.style.pointerEvents = show ? 'auto' : 'none';
  });
  btt.addEventListener('mouseenter', () => btt.style.background = 'var(--pink)');
  btt.addEventListener('mouseleave', () => btt.style.background = 'var(--black)');
});
