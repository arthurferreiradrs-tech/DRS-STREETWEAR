/* ================================================================
   DRS STREETWEAR — SPA JavaScript
   ================================================================ */

'use strict';

// ================================================================
// DATA — produtos DRS STREETWEAR
// ================================================================
const PRODUCTS = [
  {
    id: 1,
    name: 'DRS GLOBAL',
    category: 'T-Shirts',
    price: 89.90,
    oldPrice: null,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: ['#FFFFFF'],
    badge: 'new',
    description: 'A peça que representa tudo. Camiseta oversized branca com estampa "DRS" em bubble art no peito e "OS DONOS DAS RUAS" em globo no dorso. 100% algodão penteado, serigrafia premium — feita para quem é dono.',
    image: 'drs_global_front.jpg',
    images: ['drs_global_front.jpg', 'drs_global_back.jpg'],
  },
  {
    id: 2,
    name: 'DRS FIRE',
    category: 'T-Shirts',
    price: 89.90,
    oldPrice: null,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: ['#FFFFFF'],
    badge: 'drop',
    description: 'Chamas na rua, grafite no dorso. Camiseta oversized branca com logo DRS em graffiti no peito e estampa "DONOS DAS RUAS + DRS" em arte urbana roxa e vermelha no dorso. Para quem não passa despercebido.',
    image: 'drs_fire_front.jpg',
    images: ['drs_fire_front.jpg', 'drs_fire_back.jpg'],
  },
  {
    id: 3,
    name: 'DRS SIGNAL',
    category: 'T-Shirts',
    price: 89.90,
    oldPrice: null,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: ['#000000'],
    badge: 'new',
    description: 'O sinal que a rua manda. Camiseta oversized preta com logo DRS em branco no peito e estampa "DONOS DAS RUAS" em arte neon — verde menta e rosa — sobre globo no dorso. Escura por fora, vibrante por dentro.',
    image: 'drs_signal_front.jpg',
    images: ['drs_signal_front.jpg', 'drs_signal_back.jpg'],
  },
];

// ================================================================
// STATE
// ================================================================
const state = {
  cart: JSON.parse(localStorage.getItem('drs_cart') || '[]'),
  shipping: JSON.parse(localStorage.getItem('drs_shipping') || '{"cep":"","cost":0,"method":"","freeThreshold":199}'),
  currentRoute: 'home',
  currentProduct: null,
  filters: { category: 'All', color: null, maxPrice: 500 },
  timerInterval: null,
  checkoutPayment: 'pix',
  lastOrder: null
};

// ================================================================
// UTILS
// ================================================================
function saveCart() {
  localStorage.setItem('drs_cart', JSON.stringify(state.cart));
  localStorage.setItem('drs_shipping', JSON.stringify(state.shipping));
}

function getCartTotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getShippingCost() {
  if (getCartTotal() >= state.shipping.freeThreshold) {
    return 0; // Free shipping above R$199
  }
  return state.shipping.cost;
}

function getCartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function formatPrice(n) {
  return 'R$ ' + n.toFixed(2).replace('.', ',');
}

function getProductImg(img, fallbackClass = 'dark') {
  if (img) {
    return `<img src="${img}" alt="DRS GLOBAL" loading="lazy">`;
  }
  return `<div class="img-placeholder ${fallbackClass}">DRS</div>`;
}

function showToast(msg, icon = '✓') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">${icon}</span> ${msg}`;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ================================================================
// CART
// ================================================================
function addToCart(productId, size) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const key = `${productId}-${size}`;
  const existing = state.cart.find(i => i.key === key);
  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ key, productId, name: product.name, price: product.price, size, img: product.image, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`${product.name} adicionado ao carrinho 🛒`);
}

function removeFromCart(key) {
  state.cart = state.cart.filter(i => i.key !== key);
  saveCart();
  updateCartUI();
  renderCartDrawer();
}

function updateCartUI() {
  const count = getCartCount();
  const countEl = document.getElementById('cart-count');
  if (countEl) {
    countEl.textContent = count;
    countEl.classList.toggle('hidden', count === 0);
  }
  renderCartDrawer();
}

function renderCartDrawer() {
  const itemsEl = document.getElementById('cart-items');
  const footerEl = document.getElementById('cart-footer');
  const totalEl = document.getElementById('cart-total');
  if (!itemsEl) return;

  if (state.cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <p>Seu carrinho está vazio</p>
        <button class="btn-primary" onclick="navigate('shop'); closeCart();">Ver Produtos</button>
      </div>`;
    if (footerEl) footerEl.style.display = 'none';
  } else {
    itemsEl.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-img">${getProductImg(item.img)}</div>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>Tam: ${item.size} · Qtd: ${item.qty}</p>
          <button class="cart-item-remove" onclick="removeFromCart('${item.key}')">Remover</button>
        </div>
        <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
      </div>`).join('');
    if (footerEl) {
      footerEl.style.display = 'block';
      if (totalEl) totalEl.textContent = formatPrice(getCartTotal());
    }
  }
}

function openCart() {
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('cart-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ================================================================
// ROUTER
// ================================================================
function navigate(route, productId = null) {
  state.currentRoute = route;
  state.currentProduct = productId;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
  updateNavLinks();
  closeCart();
  closeMobile();
}

function updateNavLinks() {
  document.querySelectorAll('[data-route]').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-route') === state.currentRoute);
  });
}

// ================================================================
// SCROLL REVEAL
// ================================================================
function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// ================================================================
// COUNTDOWN TIMER
// ================================================================
function startTimer(targetDate, prefix = 'timer') {
  if (state.timerInterval) clearInterval(state.timerInterval);
  const update = () => {
    const diff = new Date(targetDate) - new Date();
    if (diff < 0) return;
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const set = (id, val) => { const el = document.getElementById(`${prefix}-${id}`); if (el) el.textContent = String(val).padStart(2, '0'); };
    set('d', d); set('h', h); set('m', m); set('s', s);
  };
  update();
  state.timerInterval = setInterval(update, 1000);
}

// ================================================================
// PAGES
// ================================================================

// --- HOME ---
function renderHome() {
  return `
  <!-- HERO -->
  <section class="hero">
    <div class="hero-bg-grid"></div>
    <div class="hero-circle-1"></div>
    <div class="hero-circle-2"></div>
    <div class="hero-content">
      <div class="hero-text">
        <div class="hero-pretitle">DROPS EXCLUSIVOS · EDIÇÃO LIMITADA</div>
        <h1 class="hero-title">
          DRS<br>
          <span class="outline">STREET</span><br>
          <span class="accent">WEAR</span>
        </h1>
        <p class="hero-subtitle">
          Os Donos das Ruas. Dois drops, uma identidade —
          bubble art, grafite e atitude. Feitas para quem é dono.
        </p>
        <div class="hero-ctas">
          <button class="btn-primary" onclick="navigate('shop')">Ver os Drops →</button>
          <button class="btn-outline" style="color:rgba(255,255,255,0.75);border-color:rgba(255,255,255,0.2)" onclick="navigate('about')">Nossa História</button>
        </div>
        <div class="hero-stat">
          <div class="stat-item">
            <div class="stat-num">02</div>
            <div class="stat-label">Drops Verão 2026</div>
          </div>
          <div class="stat-item">
            <div class="stat-num">100%</div>
            <div class="stat-label">Algodão Premium</div>
          </div>
          <div class="stat-item">
            <div class="stat-num">Verão 2026</div>
            <div class="stat-label">Coleção</div>
          </div>
        </div>
      </div>
      <div class="hero-visual" aria-hidden="true">
        <div class="hero-img-wrap">
          <div class="hero-img-frame">
            ${getProductImg('drs_fire_back.jpg', 'dark')}
            <div class="hero-img-overlay"></div>
          </div>
          <div class="hero-badge">🔥 DRS FIRE<br>Verão 2026</div>
          <div class="hero-badge-2">
            <span>R$89</span>
            2 DROPS
          </div>
        </div>
      </div>
    </div>
    <div class="hero-scroll-hint">Role</div>
  </section>

  <!-- TICKER -->
  <div class="ticker-wrap">
    <div class="ticker-track">
      ${Array(8).fill('DRS STREETWEAR · DRS GLOBAL · DRS FIRE · DRS SIGNAL · OS DONOS DAS RUAS · DROP Verão 2026 · ESTILO QUE FALA ALTO').map(t => `<span class="ticker-item">${t}</span>`).join('')}
    </div>
  </div>

  <!-- OS TRÊS PRODUTOS -->
  <section class="section" style="background:var(--gray-bg)">
    <div class="container">
      <div class="reveal" style="margin-bottom:3rem">
        <div class="section-label">Coleção Verão 2026</div>
        <h2 class="section-title">NOSSOS<br><span class="text-yellow">DROPS</span></h2>
      </div>

      <!-- DRS GLOBAL -->
      <div class="featured-product-block reveal" style="margin-bottom:5rem">
        <div class="featured-product-images">
          <div class="featured-img-main" onclick="navigate('product', 1)" style="cursor:pointer">
            ${getProductImg('drs_global_front.jpg', 'light')}
          </div>
          <div class="featured-img-secondary" onclick="navigate('product', 1)" style="cursor:pointer">
            ${getProductImg('drs_global_back.jpg', 'light')}
            <div class="featured-img-label">Vista do Dorso</div>
          </div>
        </div>
        <div class="featured-product-info">
          <div class="product-badge new" style="display:inline-block;margin-bottom:1rem">NEW DROP</div>
          <h3 style="font-family:var(--font-display);font-size:clamp(2.5rem,4vw,4rem);letter-spacing:0.04em;line-height:1;margin-bottom:0.75rem">DRS GLOBAL</h3>
          <div style="font-size:0.8rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;opacity:0.45;margin-bottom:1rem">T-Shirts · Verão 2026</div>
          <p style="opacity:0.65;line-height:1.75;margin-bottom:1.5rem;max-width:480px">
            Bubble art no peito, globo no dorso. "OS DONOS DAS RUAS" em serigrafia premium — feita para quem é dono.
          </p>
          <div style="font-family:var(--font-display);font-size:2.5rem;margin-bottom:1.5rem">R$ 89,90</div>
          <div style="margin-bottom:2rem">
            <div style="font-size:0.75rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.5;margin-bottom:0.75rem">Selecione o Tamanho</div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap" id="home-size-grid-1">
              ${PRODUCTS[0].sizes.map((s, i) => `<button class="size-btn ${i === 1 ? 'active' : ''}" onclick="homeSelectSize(this,'${s}',1)">${s}</button>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:1rem;flex-wrap:wrap">
            <button class="btn-primary" style="font-size:1rem;padding:1rem 2.5rem" onclick="handleHomeAddToCart(1)">
              Adicionar ao Carrinho
            </button>
            <button class="btn-outline" onclick="navigate('product', 1)">Ver Detalhes</button>
          </div>
        </div>
      </div>

      <!-- DIVISOR -->
      <div style="height:1px;background:var(--border);margin-bottom:5rem" class="reveal"></div>

      <!-- DRS FIRE -->
      <div class="featured-product-block featured-product-block--reverse reveal">
        <div class="featured-product-images">
          <div class="featured-img-main" onclick="navigate('product', 2)" style="cursor:pointer">
            ${getProductImg('drs_fire_front.jpg', 'light')}
          </div>
          <div class="featured-img-secondary" onclick="navigate('product', 2)" style="cursor:pointer">
            ${getProductImg('drs_fire_back.jpg', 'light')}
            <div class="featured-img-label">Vista do Dorso</div>
          </div>
        </div>
        <div class="featured-product-info">
          <div class="product-badge drop" style="display:inline-block;margin-bottom:1rem">DROP</div>
          <h3 style="font-family:var(--font-display);font-size:clamp(2.5rem,4vw,4rem);letter-spacing:0.04em;line-height:1;margin-bottom:0.75rem">DRS FIRE</h3>
          <div style="font-size:0.8rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;opacity:0.45;margin-bottom:1rem">T-Shirts · Verão 2026</div>
          <p style="opacity:0.65;line-height:1.75;margin-bottom:1.5rem;max-width:480px">
            Graffiti no peito, arte urbana no dorso. "DONOS DAS RUAS + DRS" em roxo e vermelho — chamas que não se apagam.
          </p>
          <div style="font-family:var(--font-display);font-size:2.5rem;margin-bottom:1.5rem">R$ 89,90</div>
          <div style="margin-bottom:2rem">
            <div style="font-size:0.75rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.5;margin-bottom:0.75rem">Selecione o Tamanho</div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap" id="home-size-grid-2">
              ${PRODUCTS[1].sizes.map((s, i) => `<button class="size-btn ${i === 1 ? 'active' : ''}" onclick="homeSelectSize(this,'${s}',2)">${s}</button>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:1rem;flex-wrap:wrap">
            <button class="btn-primary" style="font-size:1rem;padding:1rem 2.5rem" onclick="handleHomeAddToCart(2)">
              Adicionar ao Carrinho
            </button>
            <button class="btn-outline" onclick="navigate('product', 2)">Ver Detalhes</button>
          </div>
        </div>
      </div>

      <!-- DIVISOR -->
      <div style="height:1px;background:var(--border);margin-bottom:5rem" class="reveal"></div>

      <!-- DRS SIGNAL -->
      <div class="featured-product-block reveal">
        <div class="featured-product-images">
          <div class="featured-img-main" onclick="navigate('product', 3)" style="cursor:pointer">
            ${getProductImg('drs_signal_front.jpg', 'dark')}
          </div>
          <div class="featured-img-secondary" onclick="navigate('product', 3)" style="cursor:pointer">
            ${getProductImg('drs_signal_back.jpg', 'dark')}
            <div class="featured-img-label">Vista do Dorso</div>
          </div>
        </div>
        <div class="featured-product-info">
          <div class="product-badge new" style="display:inline-block;margin-bottom:1rem">NEW DROP</div>
          <h3 style="font-family:var(--font-display);font-size:clamp(2.5rem,4vw,4rem);letter-spacing:0.04em;line-height:1;margin-bottom:0.75rem">DRS SIGNAL</h3>
          <div style="font-size:0.8rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;opacity:0.45;margin-bottom:1rem">T-Shirts · Verão 2026</div>
          <p style="opacity:0.65;line-height:1.75;margin-bottom:1.5rem;max-width:480px">
            Preta por fora, neon por dentro. Logo DRS em branco no peito e arte "DONOS DAS RUAS" em verde menta e rosa sobre globo no dorso.
          </p>
          <div style="font-family:var(--font-display);font-size:2.5rem;margin-bottom:1.5rem">R$ 89,90</div>
          <div style="margin-bottom:2rem">
            <div style="font-size:0.75rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.5;margin-bottom:0.75rem">Selecione o Tamanho</div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap" id="home-size-grid-3">
              ${PRODUCTS[2].sizes.map((s, i) => `<button class="size-btn ${i === 1 ? 'active' : ''}" onclick="homeSelectSize(this,'${s}',3)">${s}</button>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:1rem;flex-wrap:wrap">
            <button class="btn-primary" style="font-size:1rem;padding:1rem 2.5rem" onclick="handleHomeAddToCart(3)">
              Adicionar ao Carrinho
            </button>
            <button class="btn-outline" onclick="navigate('product', 3)">Ver Detalhes</button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- DROP BANNER / COUNTDOWN — DRS SIGNAL -->
  <section class="drop-banner">
    <div class="drop-accent-1"></div>
    <div class="drop-accent-2"></div>
    <div class="drop-banner-inner">
      <div class="drop-banner-text reveal-left">

        <h2>DRS<br>SIGNAL<br><span style="color:var(--yellow)">Verão 2026</span></h2>
        <p>O sinal que a rua manda. Units limitadas — preta, neon e atitude. Uma vez esgotado, acabou.</p>
        <div class="drop-timer">
          <div class="timer-block"><div class="timer-num" id="timer-d">00</div><div class="timer-label">Dias</div></div>
          <div class="timer-block"><div class="timer-num" id="timer-h">00</div><div class="timer-label">Hrs</div></div>
          <div class="timer-block"><div class="timer-num" id="timer-m">00</div><div class="timer-label">Min</div></div>
          <div class="timer-block"><div class="timer-num" id="timer-s">00</div><div class="timer-label">Seg</div></div>
        </div>
        <button class="btn-primary" onclick="navigate('product', 3)">Garantir Agora →</button>
      </div>
      <div class="drop-banner-visual reveal-right">
        <div class="drop-banner-img">
          ${getProductImg('drs_signal_back.jpg', 'dark')}
        </div>
        <div class="drop-price-tag">
          <div class="label">POR APENAS</div>
          <div class="price">R$89</div>
        </div>
      </div>
    </div>
  </section>

  <!-- ATRIBUTOS -->
  <section class="section" style="background:var(--gray-bg)">
    <div class="container">
      <div class="text-center reveal" style="margin-bottom:3rem">
        <div class="section-label">Sobre as Peças</div>
        <h2 class="section-title">FEITO COM<br><span class="text-yellow">ATITUDE</span></h2>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.5rem">
        ${[
      ['👕', 'Oversized Fit', 'Caimento amplo e solto — conforto máximo, visual sempre on point.'],
      ['✨', 'Serigrafia Premium', 'Impressão de alta qualidade que não desbota e aguenta tudo.'],
      ['🌍', 'Os Donos das Ruas', 'Cada estampa conta a história de quem é dono das ruas.'],
      ['🔥', '100% Algodão', 'Algodão penteado de alta gramatura. Pesado, durável, justo.'],
    ].map(([icon, title, desc], i) => `
          <div class="value-card reveal delay-${i + 1}">
            <div class="value-icon">${icon}</div>
            <h3>${title}</h3>
            <p>${desc}</p>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <!-- CTA FINAL -->
  <section style="background:var(--yellow);padding:5rem 2rem;text-align:center">
    <div class="container">
      <div class="reveal">
        <div style="font-family:var(--font-display);font-size:clamp(3rem,6vw,6rem);line-height:0.95;letter-spacing:0.02em;margin-bottom:1.5rem">
          OS DONOS<br>DAS RUAS
        </div>
        <p style="font-size:1rem;opacity:0.7;margin-bottom:2.5rem;max-width:450px;margin-left:auto;margin-right:auto">
          Três drops. Uma identidade. Seja um dono.
        </p>
        <button class="btn-dark" onclick="navigate('shop')">Ver Todos os Drops →</button>
      </div>
    </div>
  </section>
  `;
}

const homeSizeSelected = { 1: 'M', 2: 'M', 3: 'M' };
function homeSelectSize(btn, size, productId) {
  homeSizeSelected[productId] = size;
  const gridId = `home-size-grid-${productId}`;
  document.querySelectorAll(`#${gridId} .size-btn`).forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}
function handleHomeAddToCart(id) {
  addToCart(id, homeSizeSelected[id] || 'M');
  openCart();
}

// --- PRODUCT CARD (para compatibilidade) ---
function renderProductCard(p, i = 0) {
  const badgeHtml = p.badge ? `<div class="product-badge ${p.badge}">${p.badge.toUpperCase()}</div>` : '';
  return `
  <div class="product-card reveal delay-${(i % 3) + 1}" onclick="navigate('product', ${p.id})" id="product-card-${p.id}">
    <div class="product-card-img">
      ${badgeHtml}
      ${getProductImg(p.image, 'light')}
      <div class="product-quick-view" onclick="event.stopPropagation();navigate('product', ${p.id})">Ver Produto →</div>
    </div>
    <div class="product-card-info">
      <div class="product-category">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-price-row">
        <div>
          <span class="product-price">${formatPrice(p.price)}</span>
        </div>
        <button class="add-to-cart-mini" onclick="event.stopPropagation();addToCart(${p.id},'M')" aria-label="Adicionar ao carrinho">+</button>
      </div>
    </div>
  </div>`;
}

// --- SHOP ---
function renderShop() {
  return `
  <section class="shop-hero">
    <div class="shop-bg"></div>
    <div class="shop-hero-text">
      <h1>THE DROP</h1>
      <p>3 peças exclusivas · Coleção Verão 2026</p>
    </div>
  </section>

  <div class="products-grid" style="max-width:1200px;margin:4rem auto;padding:0 2rem">
    ${PRODUCTS.map((p, i) => renderProductCard(p, i)).join('')}
  </div>
  `;
}

// --- PRODUCT PAGE ---
function renderProduct(id) {
  const p = PRODUCTS.find(p => p.id === id);
  if (!p) return '<div style="padding:10rem 2rem;text-align:center"><p>Produto não encontrado.</p></div>';

  return `
  <div class="product-page">
    <!-- Gallery -->
    <div class="product-gallery">
      <div class="product-main-img" id="product-main-img">
        ${getProductImg(p.image, 'light')}
      </div>
      <div class="product-thumbs">
        ${p.images.map((img, i) => `
          <div class="product-thumb ${i === 0 ? 'active' : ''}" onclick="switchThumb('${img}', this)">
            ${getProductImg(img, 'light')}
          </div>`).join('')}
      </div>
    </div>

    <!-- Info -->
    <div class="product-info">
      <div style="font-size:0.85rem;margin-bottom:2rem;opacity:0.6">
        <span onclick="navigate('home')" style="cursor:pointer">Início</span>
        <span style="margin:0 0.5rem">/</span>
        <span onclick="navigate('shop')" style="cursor:pointer">Loja</span>
        <span>${p.name}</span>
      </div>
      <div class="product-info-category">${p.category}</div>
      <h1>${p.name}</h1>
      <div class="product-info-price">${formatPrice(p.price)}</div>
      <p class="product-info-desc">${p.description}</p>

      <div class="size-label">
        <span>Selecione o Tamanho</span>
        <a href="#">Guia de Tamanhos</a>
      </div>
      <div class="size-grid" id="size-grid">
        ${p.sizes.map((s, i) => `
          <button class="size-btn ${i === 1 ? 'active' : ''}" onclick="selectSize(this, '${s}', ${p.id})">${s}</button>
        `).join('')}
      </div>

      <div class="product-actions">
        <button class="btn-primary add-to-cart-btn" id="add-to-cart-${p.id}" onclick="handleAddToCart(${p.id})">
          Adicionar ao Carrinho
        </button>
        <button class="wishlist-btn" aria-label="Favoritos">♡</button>
      </div>

      <div class="shipping-calculator">
        <label for="calc-cep" style="display:block;font-size:0.85rem;font-weight:700;text-transform:uppercase;margin-bottom:0.5rem;opacity:0.6">Calcular Prazo e Frete</label>
        <div style="display:flex;gap:0.5rem;margin-bottom:1rem">
          <input type="text" id="calc-cep" placeholder="00000-000" class="form-input" style="flex:1" maxlength="9">
          <button class="btn-dark" onclick="simulateShipping()" style="padding:0.75rem 1rem;white-space:nowrap">Ok</button>
        </div>
        <div id="shipping-results"></div>
      </div>

      <div class="product-meta">
        <div class="product-meta-item">
          <span class="product-meta-icon">🚚</span>
          <div><strong>Frete Grátis</strong> em compras acima de R$ 199</div>
        </div>
        <div class="product-meta-item">
          <span class="product-meta-icon">↩</span>
          <div><strong>Troca Fácil</strong> em até 30 dias</div>
        </div>
        <div class="product-meta-item">
          <span class="product-meta-icon">⭐</span>
          <div><strong>Qualidade Premium</strong> · 100% testado nas ruas</div>
        </div>
      </div>
    </div>
  </div>

  <!-- Detalhes -->
  <section class="section" style="border-top:1px solid var(--border);background:var(--gray-bg)">
    <div class="container">
      <div class="text-center reveal" style="margin-bottom:3rem">
        <div class="section-label">Detalhes da Peça</div>
        <h2 class="section-title">DRS <span class="text-yellow">GLOBAL</span></h2>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center">
        <div class="reveal-left" style="border-radius:12px;overflow:hidden;aspect-ratio:3/4;background:var(--gray-card)">
          ${getProductImg('drs_global_back.jpg', 'light')}
        </div>
        <div class="reveal-right">
          <div class="section-label">O Conceito</div>
          <h3 style="font-family:var(--font-display);font-size:clamp(2rem,3vw,3rem);margin-bottom:1rem;line-height:1">OS DONOS<br>DAS RUAS</h3>
          <p style="opacity:0.65;line-height:1.8;margin-bottom:1rem">
            A estampa do dorso fala por nós. Um globo com "OS DONOS DAS RUAS" em letras bubble art —
            porque a rua não tem fronteiras, e quem usa DRS sabe disso.
          </p>
          <p style="opacity:0.65;line-height:1.8;margin-bottom:2rem">
            Frente clean com o logo DRS em bubble discreto. Dois lados, uma identidade.
          </p>
          <ul style="display:flex;flex-direction:column;gap:0.75rem">
            ${['100% Algodão Penteado 240g/m²', 'Caimento Oversized', 'Serigrafia Resistente à Lavagem', 'Gola Reforçada', 'Tamanhos: P ao XGG'].map(item =>
    `<li style="display:flex;align-items:center;gap:0.75rem;font-size:0.9rem;font-weight:600">
                <span style="color:var(--yellow);font-size:1rem">✦</span> ${item}
              </li>`
  ).join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>
  `;
}

let selectedSize = 'M';
function selectSize(btn, size, productId) {
  selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function switchThumb(img, el) {
  const mainImg = document.getElementById('product-main-img');
  if (mainImg) mainImg.innerHTML = getProductImg(img, 'light');
  document.querySelectorAll('.product-thumb').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

function simulateShipping() {
  const cepInput = document.getElementById('calc-cep');
  const resultsDiv = document.getElementById('shipping-results');
  if (!cepInput || !cepInput.value || cepInput.value.length < 8) return;

  resultsDiv.innerHTML = '<div style="font-size:0.85rem;opacity:0.6;padding:1rem 0">Simulando frete...</div>';

  setTimeout(() => {
    // Fictional generation based on CEP length to seem real
    const sedexCost = 28.90;
    const pacCost = 14.50;

    resultsDiv.innerHTML = `
      <div style="display:grid;gap:0.75rem;margin-top:0.5rem">
        <div class="shipping-option" onclick="selectShipping('SEDEX', ${sedexCost})" style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:0.75rem 1rem;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:var(--white);transition:var(--transition)">
          <div>
            <div style="font-weight:700;font-size:0.9rem">Sedex Correios</div>
            <div style="font-size:0.75rem;opacity:0.6">Até 2 dias úteis</div>
          </div>
          <div style="font-weight:800;color:var(--black)">R$ 28,90</div>
        </div>
        <div class="shipping-option" onclick="selectShipping('PAC', ${pacCost})" style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:0.75rem 1rem;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:var(--white);transition:var(--transition)">
          <div>
            <div style="font-weight:700;font-size:0.9rem">PAC Correios</div>
            <div style="font-size:0.75rem;opacity:0.6">Até 6 dias úteis</div>
          </div>
          <div style="font-weight:800;color:var(--black)">R$ 14,50</div>
        </div>
      </div>
    `;
  }, 600);
}

function selectShipping(method, cost) {
  state.shipping.method = method;
  state.shipping.cost = cost;
  state.shipping.cep = document.getElementById('calc-cep')?.value || '';
  saveCart();
  updateCartUI();

  showToast(`Frete ${method} selecionado. Valor irá para o carrinho.`);

  document.querySelectorAll('.shipping-option').forEach(el => el.style.borderColor = 'var(--border)');
  event.currentTarget.style.borderColor = 'var(--yellow)';
}

function handleAddToCart(productId) {
  addToCart(productId, selectedSize || 'M');
  const btn = document.getElementById(`add-to-cart-${productId}`);
  if (btn) {
    btn.textContent = '✓ Adicionado!';
    btn.style.background = '#22c55e';
    setTimeout(() => { btn.textContent = 'Adicionar ao Carrinho'; btn.style.background = ''; }, 2000);
  }
  openCart();
}

// --- ABOUT ---
function renderAbout() {
  return `
  <section class="about-hero">
    <div class="about-hero-bg"></div>
    <h1>NASCIDOS<br><span style="color:var(--yellow)">DAS RUAS</span></h1>
    <p>Uma marca construída em atitude, moldada pela cultura, vestida por quem move o mundo.</p>
  </section>

  <div class="ticker-wrap">
    <div class="ticker-track">
      ${Array(8).fill('AUTENTICIDADE · CULTURA · ATITUDE · RUAS · IDENTIDADE · MOVIMENTO · EXPRESSÃO').map(t => `<span class="ticker-item">${t}</span>`).join('')}
    </div>
  </div>

  <section class="about-values section">
    <div class="about-values-text reveal-left">
      <div class="section-label">O Que Representamos</div>
      <h2 class="section-title">MAIS QUE<br>UMA <span class="text-yellow">MARCA</span></h2>
      <p class="section-subtitle" style="margin-bottom:2rem">
        DRS não é só roupa. É uma postura. Um jeito de se mover pelo mundo
        que diz tudo sem precisar falar nada.
      </p>
      <button class="btn-primary" onclick="navigate('product', 1)">Ver o Drop</button>
    </div>
    <div class="values-grid reveal-right">
      ${[
      ['🔥', 'Autenticidade', 'Sem tendências forçadas. Criamos para quem conhece sua própria lane.'],
      ['🌍', 'Cultura Primeiro', 'Cada peça tem raiz na cultura que nos criou — rua, música, movimento.'],
      ['⚡', 'Drops Limitados', 'Escassez intencional. Qualidade acima de quantidade.'],
      ['🤝', 'Comunidade', 'DRS é vestido por construtores, artistas e tomadores de risco.'],
    ].map(([icon, title, desc], i) => `
        <div class="value-card reveal delay-${i + 1}">
          <div class="value-icon">${icon}</div>
          <h3>${title}</h3>
          <p>${desc}</p>
        </div>
      `).join('')}
    </div>
  </section>

  <section class="about-story">
    <div class="about-story-inner">
      <div class="about-story-text reveal-left">
        <div class="section-label" style="color:var(--yellow)">Nossa Origem</div>
        <h2 class="section-title" style="color:var(--white)">A HISTÓRIA<br><span style="color:var(--yellow)">DRS</span></h2>
        <p>DRS STREETWEAR nasceu de uma recusa simples — a recusa de se vestir como todo mundo. Fundada por uma crew de designers, skaters e artistas cansados de grandes marcas fingindo entender as ruas que nunca pisaram de verdade.</p>
        <p>Começamos com uma tiragem de 50 camisetas, esgotamos em menos de uma hora, e nunca olhamos para trás. Cada coleção desde então é um novo capítulo da mesma história: peças reais para pessoas reais.</p>
        <p>O amarelo não é só uma cor. É um sinal. Significa que você não está aqui para se misturar.</p>
        <button class="btn-primary" onclick="navigate('product', 1)" style="margin-top:1rem">Comprar a Cultura</button>
      </div>
      <div class="about-story-img reveal-right">
        ${getProductImg('drs_global_front.jpg', 'dark')}
        <div class="about-story-img-badge">Desde 2022 🔥</div>
      </div>
    </div>
  </section>

  <section style="background:var(--yellow);padding:5rem 2rem;text-align:center">
    <div class="container reveal">
      <div style="font-family:var(--font-display);font-size:clamp(3rem,6vw,5.5rem);line-height:0.95;margin-bottom:1.5rem">
        PRONTO PARA<br>REPRESENTAR?
      </div>
      <button class="btn-dark" onclick="navigate('product', 1)">Comprar Agora →</button>
    </div>
  </section>
  `;
}

// --- CONTACT ---
function renderContact() {
  return `
  <section class="contact-hero">
    <div class="about-hero-bg"></div>
    <h1>FALE<br><span style="color:var(--yellow)">COM A GENTE</span></h1>
    <p>Respondemos rápido. De verdade.</p>
  </section>

  <div class="contact-layout">
    <div class="contact-form-wrap reveal-left">
      <h2>MANDA UMA MSG</h2>
      <p>Dúvidas sobre tamanho, colabs, imprensa? Fala com a gente.</p>
      <form id="contact-form" onsubmit="handleContactSubmit(event)">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="contact-name">Nome</label>
            <input class="form-input" id="contact-name" type="text" placeholder="Seu nome" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="contact-email">Email</label>
            <input class="form-input" id="contact-email" type="email" placeholder="seu@email.com" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="contact-subject">Assunto</label>
          <input class="form-input" id="contact-subject" type="text" placeholder="O que rolou?">
        </div>
        <div class="form-group">
          <label class="form-label" for="contact-message">Mensagem</label>
          <textarea class="form-textarea" id="contact-message" placeholder="Conta tudo..." required></textarea>
        </div>
        <button class="btn-primary" type="submit" id="contact-submit">Enviar Mensagem →</button>
      </form>
    </div>

    <div class="social-hub reveal-right">
      <h2>NOS ACHA<br>EM TODO LUGAR</h2>
      <p>Somos mais ativos no Instagram. Segue para drops diários e bastidores.</p>

      <div class="social-links">
        <a href="https://www.instagram.com/drs.streetwear/" target="_blank" rel="noopener noreferrer" class="social-link-item">
          <div class="social-link-icon ig">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
          </div>
          <div class="social-link-info">
            <h4>@drs.streetwear</h4>
            <p>Instagram · Drops e bastidores diários</p>
          </div>
        </a>
        <a href="https://www.tiktok.com/@drs.streetwear?_r=1&_t=ZS-95DWeUawxQf" target="_blank" rel="noopener noreferrer" class="social-link-item">
          <div class="social-link-icon tt">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.28 6.28 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.66a8.23 8.23 0 004.82 1.55V6.77a4.85 4.85 0 01-1.05-.08z"/></svg>
          </div>
          <div class="social-link-info">
            <h4>@drs.streetwear</h4>
            <p>TikTok · Bastidores e cultura</p>
          </div>
        </a>
      </div>

      <div style="background:var(--yellow);border-radius:var(--radius-lg);padding:1.75rem">
        <div style="font-family:var(--font-display);font-size:1.8rem;letter-spacing:0.04em;margin-bottom:0.5rem">ENTRA NA LISTA</div>
        <p style="opacity:0.7;font-size:0.85rem;margin-bottom:1.25rem">Seja o primeiro em cada drop. Sem spam — só entrega.</p>
        <div style="display:flex;gap:0.5rem">
          <input type="email" placeholder="seu@email.com" style="flex:1;padding:0.85rem 1rem;border-radius:50px;border:none;font-family:inherit;font-size:0.85rem;background:rgba(0,0,0,0.1);color:var(--black)" id="drop-email">
          <button class="btn-dark" onclick="handleDropList()" style="white-space:nowrap;padding:0.85rem 1.25rem">Entrar</button>
        </div>
      </div>
    </div>
  </div>

  <section style="background:var(--black);padding:4rem 2rem;text-align:center">
    <div style="max-width:700px;margin:0 auto">
      <div style="font-family:var(--font-display);font-size:clamp(2rem,4vw,3.5rem);color:var(--white);margin-bottom:1rem">ENVIAMOS<br><span style="color:var(--yellow)">PARA TODO BRASIL</span></div>
      <p style="opacity:0.5;margin-bottom:2rem;color:var(--white)">Somente online. Entrega rápida. Sem desculpas.</p>
      <button class="btn-primary" onclick="navigate('product', 1)">Comprar Agora →</button>
    </div>
  </section>
  `;
}

// --- CHECKOUT ---
function renderCheckout() {
  if (state.cart.length === 0) {
    return `
    <section class="section" style="text-align:center;padding:10rem 2rem">
        <h1 style="font-size:clamp(3rem,8vw,5rem);font-family:var(--font-display);line-height:0.9;margin-bottom:1.5rem">CARRINHO VAZIO</h1>
        <p style="opacity:0.7;max-width:400px;margin:0 auto 2rem">Seu carrinho está vazio. Volte para a loja para adicionar os lançamentos da DRS Streetwear.</p>
        <button class="btn-primary" onclick="navigate('shop')">Voltar para a Loja →</button>
    </section>
    `;
  }

  const itemsHtml = state.cart.map(item => `
    <div style="display:flex;gap:1rem;margin-bottom:1.5rem;align-items:center;border-bottom:1px solid rgba(0,0,0,0.05);padding-bottom:1rem">
      <div style="width:60px;height:60px;border-radius:var(--radius-sm);overflow:hidden;background:var(--gray-card);flex-shrink:0">
        ${getProductImg(item.img, 'light')}
      </div>
      <div style="flex:1">
        <h4 style="font-size:0.9rem">${item.name}</h4>
        <p style="font-size:0.75rem;opacity:0.6">Tam: ${item.size} · Qtd: ${item.qty}</p>
      </div>
      <div style="font-size:0.9rem;font-weight:600">${formatPrice(item.price * item.qty)}</div>
    </div>
  `).join('');

  return `
  <section class="shop-hero" style="min-height: 250px;">
    <div class="shop-bg"></div>
    <div class="shop-hero-text">
      <h1 style="font-size: clamp(3rem, 6vw, 5rem)">CHECKOUT</h1>
    </div>
  </section>

  <section class="section" style="background:var(--gray-bg)">
    <div class="container checkout-layout">
      
      <!-- FORMULÁRIO -->
      <div class="checkout-form-col reveal-left">
        <form id="checkout-form" onsubmit="processCheckout(event)">
          <h3 style="font-family:var(--font-display);font-size:2rem;margin-bottom:1.5rem">1. SEUS DADOS</h3>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="chk-name">Nome Completo</label>
              <input class="form-input" id="chk-name" type="text" placeholder="Como te chamam na rua" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="chk-cpf">CPF</label>
              <input class="form-input" id="chk-cpf" type="text" placeholder="000.000.000-00" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="chk-email">E-mail</label>
            <input class="form-input" id="chk-email" type="email" placeholder="Para rastreio" required>
          </div>

          <h3 style="font-family:var(--font-display);font-size:2rem;margin:3rem 0 1.5rem">2. ENDEREÇO E FRETE</h3>
          <div class="form-row">
            <div class="form-group" style="flex:1">
              <label class="form-label" for="chk-cep">CEP</label>
              <input class="form-input" id="chk-cep" type="text" placeholder="00000-000" value="${state.shipping.cep}" oninput="calculateCheckoutShipping(this.value)" maxlength="9" required>
            </div>
            <div class="form-group" style="flex:2">
              <label class="form-label" for="chk-street">Rua</label>
              <input class="form-input" id="chk-street" type="text" placeholder="Sua rua" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex:1">
              <label class="form-label" for="chk-num">Número</label>
              <input class="form-input" id="chk-num" type="text" required>
            </div>
            <div class="form-group" style="flex:2">
              <label class="form-label" for="chk-comp">Complemento (Opcional)</label>
              <input class="form-input" id="chk-comp" type="text" placeholder="Apt, Bloco...">
            </div>
          </div>
          
          <div id="checkout-shipping-options" style="margin-bottom:1.5rem"></div>

          <h3 style="font-family:var(--font-display);font-size:2rem;margin:3rem 0 1.5rem">3. PAGAMENTO</h3>
          
          <div style="background:var(--white);border:2px solid var(--yellow);padding:1.5rem;border-radius:var(--radius-lg);margin-bottom:2rem;box-shadow:var(--shadow-sm)">
            <div style="font-weight:700;font-size:1.25rem;margin-bottom:0.5rem;display:flex;align-items:center;gap:0.5rem">
              <span style="color:var(--black);">PIX</span> <span style="background:var(--yellow);color:var(--black);font-size:0.7rem;padding:0.2rem 0.5rem;border-radius:50px">5% OFF</span>
            </div>
            <p style="opacity:0.6;font-size:0.85rem">Método de pagamento exclusivo. A chave PIX será gerada após clicar em finalizar pedido. Você terá tempo para pagar e assegurar o drop.</p>
          </div>
          
          <button class="btn-primary" type="submit" style="width:100%;font-size:1.25rem;padding:1.25rem">FINALIZAR PEDIDO →</button>
        </form>
      </div>

      <!-- RESUMO -->
      <div class="checkout-summary-col reveal-right">
        <div style="background:var(--white);padding:2rem;border-radius:var(--radius-lg);position:sticky;top:100px;box-shadow:var(--shadow-sm)" id="checkout-summary-container">
          <h3 style="font-family:var(--font-display);font-size:2rem;margin-bottom:1.5rem">SEU CARRINHO</h3>
          
          <div style="margin-bottom:2rem">
            ${itemsHtml}
          </div>

          <div style="border-top:2px dashed rgba(0,0,0,0.1);padding-top:1.5rem">
            <div style="display:flex;justify-content:space-between;margin-bottom:1rem;opacity:0.6">
              <span>Subtotal</span>
              <span>${formatPrice(getCartTotal())}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:1rem;opacity:0.6">
              <span>Frete ${state.shipping.method ? '(' + state.shipping.method + ')' : ''}</span>
              <span>${getShippingCost() === 0 ? 'Grátis' : formatPrice(getShippingCost())}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:1.5rem;opacity:0.6">
              <span id="label-discount">Desconto PIX</span>
              <span id="value-discount" style="color:#22c55e">-${formatPrice((getCartTotal() + getShippingCost()) * 0.05)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:1.5rem;font-weight:900">
              <span>TOTAL</span>
              <span id="value-total">${formatPrice((getCartTotal() + getShippingCost()) * 0.95)}</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>
  `;
}

function calculateCheckoutShipping(val) {
  if (val.length < 8) return;
  const opts = document.getElementById('checkout-shipping-options');
  if (!opts) return;

  opts.innerHTML = '<div style="font-size:0.85rem;opacity:0.6;padding:1rem 0">Consultando frete...</div>';
  setTimeout(() => {
    const sedexCost = 28.90;
    const pacCost = 14.50;
    opts.innerHTML = `
      <label style="display:block;font-size:0.75rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.5;margin-bottom:0.5rem">Escolha o Frete</label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
        <label class="shipping-option" style="border:2px solid ${state.shipping.method === 'SEDEX' ? 'var(--yellow)' : 'var(--border)'};border-radius:var(--radius-sm);padding:0.75rem;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:var(--white)">
          <div style="display:flex;gap:0.5rem;align-items:center">
            <input type="radio" name="chk_shipping" value="SEDEX" ${state.shipping.method === 'SEDEX' ? 'checked' : ''} onchange="applyCheckoutShipping('SEDEX', ${sedexCost})" style="accent-color:var(--yellow)">
            <div>
              <div style="font-weight:700;font-size:0.85rem">SEDEX</div>
              <div style="font-size:0.7rem;opacity:0.6">Até 2 dias úteis</div>
            </div>
          </div>
          <div style="font-weight:800;font-size:0.9rem">R$ 28,90</div>
        </label>
        
        <label class="shipping-option" style="border:2px solid ${state.shipping.method === 'PAC' ? 'var(--yellow)' : 'var(--border)'};border-radius:var(--radius-sm);padding:0.75rem;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:var(--white)">
          <div style="display:flex;gap:0.5rem;align-items:center">
            <input type="radio" name="chk_shipping" value="PAC" ${state.shipping.method === 'PAC' ? 'checked' : ''} onchange="applyCheckoutShipping('PAC', ${pacCost})" style="accent-color:var(--yellow)">
            <div>
              <div style="font-weight:700;font-size:0.85rem">PAC</div>
              <div style="font-size:0.7rem;opacity:0.6">Até 6 dias úteis</div>
            </div>
          </div>
          <div style="font-weight:800;font-size:0.9rem">R$ 14,50</div>
        </label>
      </div>
    `;
  }, 500);
}

function applyCheckoutShipping(method, cost) {
  state.shipping.method = method;
  state.shipping.cost = cost;
  saveCart();

  // Update borders
  const opts = document.getElementById('checkout-shipping-options');
  if (opts) {
    opts.querySelectorAll('.shipping-option').forEach(el => el.style.borderColor = 'var(--border)');
    const checked = opts.querySelector('input:checked');
    if (checked) checked.closest('.shipping-option').style.borderColor = 'var(--yellow)';
  }

  updateCheckoutSummaryUI();
}

function updateCheckoutSummaryUI() {
  const container = document.getElementById('checkout-summary-container');
  if (!container) return;

  const subtotal = getCartTotal();
  const freightLabel = state.shipping.method ? `Frete (${state.shipping.method})` : 'Frete';
  const freightCost = getShippingCost();

  // Pix Discount calculation
  let discount = 0;
  let finalTotal = subtotal + freightCost;
  const isPix = state.checkoutPayment !== 'card';

  if (isPix) {
    discount = finalTotal * 0.05;
    finalTotal -= discount;
  }

  const itemsHtml = state.cart.map(item => `
    <div style="display:flex;gap:1rem;margin-bottom:1.5rem;align-items:center;border-bottom:1px solid rgba(0,0,0,0.05);padding-bottom:1rem">
      <div style="width:60px;height:60px;border-radius:var(--radius-sm);overflow:hidden;background:var(--gray-card);flex-shrink:0">
        ${getProductImg(item.img, 'light')}
      </div>
      <div style="flex:1">
        <h4 style="font-size:0.9rem">${item.name}</h4>
        <p style="font-size:0.75rem;opacity:0.6">Tam: ${item.size} · Qtd: ${item.qty}</p>
      </div>
      <div style="font-size:0.9rem;font-weight:600">${formatPrice(item.price * item.qty)}</div>
    </div>
  `).join('');

  container.innerHTML = `
    <h3 style="font-family:var(--font-display);font-size:2rem;margin-bottom:1.5rem">SEU CARRINHO</h3>
    <div style="margin-bottom:2rem">${itemsHtml}</div>
    <div style="border-top:2px dashed rgba(0,0,0,0.1);padding-top:1.5rem">
      <div style="display:flex;justify-content:space-between;margin-bottom:1rem;opacity:0.6">
        <span>Subtotal</span>
        <span>${formatPrice(subtotal)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:1rem;opacity:0.6">
        <span>${freightLabel}</span>
        <span>${freightCost === 0 ? 'Grátis' : formatPrice(freightCost)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:1.5rem;opacity:${isPix ? '0.6' : '0.2'}; text-decoration:${!isPix ? 'line-through' : 'none'}">
        <span>Desconto PIX</span>
        <span style="${isPix ? 'color:#22c55e' : ''}">-${formatPrice(discount)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:1.5rem;font-weight:900">
        <span>TOTAL</span>
        <span>${formatPrice(finalTotal)}</span>
      </div>
    </div>
  `;
}

function processCheckout(e) {
  e.preventDefault();

  // Fake success delay
  const btn = e.target.querySelector('button[type="submit"]');
  const oldText = btn.textContent;
  btn.textContent = 'Processando...';
  btn.style.opacity = '0.7';

  setTimeout(() => {
    state.lastOrder = {
      id: 'DRS-' + Math.floor(Math.random() * 90000 + 10000),
      method: state.checkoutPayment,
      total: formatPrice((getCartTotal() + getShippingCost()) * (state.checkoutPayment === 'pix' ? 0.95 : 1)),
      items: [...state.cart]
    };
    const gSheetUrl = 'https://script.google.com/macros/s/AKfycbzDYMV1JvewfPzjXe1hAfsVdKG3EX5ykv5MFTFuzJzTtID6Ks1BufXJgsccujA7f3Y/exec';

    // Mount payload reading form fields and state
    const payload = {
      pedido_id: state.lastOrder.id,
      nome: document.getElementById('chk-name')?.value || '',
      email: document.getElementById('chk-email')?.value || '',
      cpf: document.getElementById('chk-cpf')?.value || '',
      metodo: state.checkoutPayment.toUpperCase(),
      total: state.lastOrder.total,
      cep: document.getElementById('chk-cep')?.value || '',
      endereco: (document.getElementById('chk-street')?.value || '') + ', ' + (document.getElementById('chk-num')?.value || '') + ' - ' + (document.getElementById('chk-comp')?.value || ''),
      itens: state.lastOrder.items.map(i => i.qty + 'x ' + i.name + ' (' + i.size + ')').join(' | ')
    };

    state.lastOrder.payload = payload;

    if (state.checkoutPayment === 'card') {
      sendOrderToGoogle(payload);
    }

    state.cart = [];
    state.shipping.cost = 0;
    state.shipping.method = '';
    saveCart();
    updateCartUI();

    navigate('order-success');

  }, 1500);
}

function sendOrderToGoogle(payload) {
  const gSheetUrl = 'https://script.google.com/macros/s/AKfycbzDYMV1JvewfPzjXe1hAfsVdKG3EX5ykv5MFTFuzJzTtID6Ks1BufXJgsccujA7f3Y/exec';
  fetch(gSheetUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(e => console.log('Relato falhou:', e));
}

function simulatePixPayment() {
  if (state.lastOrder && state.lastOrder.payload) {
    sendOrderToGoogle(state.lastOrder.payload);
  }
  state.lastOrder.method = 'card'; // hack for rendering success view
  showToast('PIX Localizado. Pagamento Aprovado!');
  render();
}

// --- ORDER SUCCESS ---
function renderOrderSuccess() {
  if (!state.lastOrder) return '<div class="section text-center"><h2>Nenhum pedido encontrado.</h2></div>';

  const { id, method, total, items } = state.lastOrder;
  const isPix = method === 'pix';

  const itemsList = items.map(i => `
    <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:0.5rem">
      <span>${i.qty}x ${i.name}</span>
      <span>${formatPrice(i.price * i.qty)}</span>
    </div>
  `).join('');

  if (isPix) {
    return `
    <section class="section" style="background:var(--gray-bg);min-height:80vh;display:flex;align-items:center;justify-content:center">
      <div style="background:var(--white);padding:3rem 2rem;border-radius:var(--radius-lg);max-width:500px;width:100%;text-align:center;box-shadow:var(--shadow-lg)">
        <div style="background:var(--yellow);color:var(--black);font-family:var(--font-display);font-size:1.25rem;display:inline-block;padding:0.5rem 1.5rem;border-radius:50px;margin-bottom:2rem">
          AGUARDANDO PAGAMENTO
        </div>
        <h2 style="font-family:var(--font-display);font-size:2.5rem;margin-bottom:0.5rem;line-height:1">ESCANEIE O<br>QR CODE</h2>
        <p style="opacity:0.6;font-size:0.9rem;margin-bottom:2rem">Abra o app do seu banco e escaneie o código abaixo para garantir o seu drop. Pedido <strong>#${id}</strong>.</p>
        
        <div style="border:10px solid var(--black);border-radius:var(--radius);padding:1rem;display:inline-block;margin-bottom:1.5rem;background:var(--white)">
          <!-- Fake generic QR Code -->
          <svg width="200" height="200" viewBox="0 0 100 100" style="background:#000">
            <path d="M10 10h30v30H10zM15 15h20v20H15zM60 10h30v30H60zM65 15h20v20H65zM10 60h30v30H10zM15 65h20v20H15z" fill="#fff"/>
            <path d="M20 20h10v10H20zM70 20h10v10H70zM20 70h10v10H20zM50 50h10v10H50zM60 60h10v10H60zM70 70h20v20H70zM50 10h5v20h-5zM50 70h5v20h-5zM10 50h20v5H10zM70 50h20v5H70z" fill="#fff"/>
            <rect x="40" y="40" width="20" height="20" fill="#ffc700" />
            <path d="M45 45L55 55M55 45L45 55" stroke="#000" stroke-width="2"/>
          </svg>
        </div>
        
        <div style="font-size:2rem;font-weight:900;margin-bottom:2rem">${total}</div>
        
        <div style="background:var(--gray-bg);padding:1rem;border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:space-between;border:1px dashed rgba(0,0,0,0.2)">
          <span style="font-family:monospace;font-size:0.8rem;opacity:0.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px">11933410240</span>
          <button onclick="navigator.clipboard.writeText('11933410240'); showToast('Chave Pix copiada!')" style="background:none;border:none;color:var(--black);font-weight:700;cursor:pointer;font-size:0.8rem;text-transform:uppercase">📋 Copiar</button>
        </div>
        
        <div style="margin-top:2rem">
          <button class="btn-primary" style="width:100%" onclick="navigate('home')">Voltar para o Início sem pagar</button>
        </div>
      </div>
    </section>
    `;
  }

  return `
  <section class="section" style="background:var(--gray-bg);min-height:80vh;display:flex;align-items:center;justify-content:center">
    <div style="background:var(--black);color:var(--white);padding:4rem 2rem;border-radius:var(--radius-lg);max-width:500px;width:100%;text-align:center;box-shadow:var(--shadow-lg)">
      <div style="font-size:5rem;margin-bottom:1rem;color:var(--yellow)">✓</div>
      <h2 style="font-family:var(--font-display);font-size:3rem;margin-bottom:0.5rem;line-height:1">PAGAMENTO<br>APROVADO</h2>
      <p style="opacity:0.6;line-height:1.6;margin-bottom:2.5rem;font-size:0.95rem">A rua já é sua. O pedido <strong>#${id}</strong> foi confirmado e já está sendo embalado pela nossa equipe.</p>
      
      <div style="background:rgba(255,255,255,0.05);padding:1.5rem;border-radius:var(--radius-sm);text-align:left;border:1px solid rgba(255,255,255,0.1);margin-bottom:2.5rem">
        <div style="font-weight:700;font-size:0.75rem;letter-spacing:0.1em;opacity:0.5;margin-bottom:1rem">CONTA FINAL</div>
        ${itemsList}
        <div style="border-top:1px dashed rgba(255,255,255,0.2);margin-top:1rem;padding-top:1rem;display:flex;justify-content:space-between;font-size:1.25rem;font-weight:900">
          <span>TOTAL PAGO</span>
          <span style="color:var(--yellow)">${total}</span>
        </div>
        <div style="font-size:0.75rem;opacity:0.5;margin-top:0.5rem;text-align:right">Cartão Crédito final 1234</div>
      </div>
      
      <button class="btn-primary" style="width:100%" onclick="navigate('home')">Continuar Explorando</button>
    </div>
  </section>
  `;
}

function handleContactSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('contact-submit');
  btn.textContent = '✓ Mensagem Enviada!';
  btn.style.background = '#22c55e';
  showToast('Mensagem enviada! A gente responde em breve. 🤙');
  setTimeout(() => {
    btn.textContent = 'Enviar Mensagem →';
    btn.style.background = '';
    document.getElementById('contact-form').reset();
  }, 3000);
}

function handleDropList() {
  const emailEl = document.getElementById('drop-email');
  if (!emailEl || !emailEl.value) return;
  showToast('Você está na lista! Bem-vindo à cultura. 🔥');
  emailEl.value = '';
}

// ================================================================
// RENDER ENGINE
// ================================================================
function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  if (state.timerInterval) { clearInterval(state.timerInterval); state.timerInterval = null; }

  let html = '';
  switch (state.currentRoute) {
    case 'home': html = renderHome(); break;
    case 'shop': html = renderShop(); break;
    case 'product': html = renderProduct(state.currentProduct); break;
    case 'about': html = renderAbout(); break;
    case 'contact': html = renderContact(); break;
    case 'checkout': html = renderCheckout(); break;
    case 'order-success': html = renderOrderSuccess(); break;
    default: html = renderHome();
  }

  container.innerHTML = html;

  requestAnimationFrame(() => {
    initReveal();
    if (state.currentRoute === 'home') {
      const dropDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 3 * 3600 * 1000 + 22 * 60000);
      startTimer(dropDate, 'timer');
    }
  });
}

// ================================================================
// INIT
// ================================================================
document.addEventListener('DOMContentLoaded', () => {
  render();
  updateCartUI();

  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const routeEl = e.target.closest('[data-route]');
    if (routeEl) {
      e.preventDefault();
      const route = routeEl.getAttribute('data-route');
      if (route) navigate(route);
    }
  });

  document.getElementById('cart-btn')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  document.getElementById('cart-overlay')?.addEventListener('click', closeCart);

  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  document.getElementById('newsletter-btn')?.addEventListener('click', () => {
    const emailEl = document.getElementById('newsletter-email');
    if (!emailEl.value) return;
    showToast('Você está na lista de drops. Fique ligado. 🔥');
    emailEl.value = '';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCart(); closeMobile(); }
  });
});

function closeMobile() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  hamburger?.classList.remove('open');
  mobileMenu?.classList.remove('open');
}
