/**
 * DeshiRoots — Botanical Editorial E-Commerce Engine
 * Clean, offline-first, zero-404 interactive engine for all 6 pages.
 */
(function () {
  'use strict';

  const DEFAULT_SETTINGS = { dhakaCharge: 80, outsideCharge: 150, freeThreshold: 1500 };

  function getShopSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem('deshiroots_settings') || '{}');
      return {
        dhakaCharge: Number(saved.dhakaCharge) >= 0 ? Number(saved.dhakaCharge) : DEFAULT_SETTINGS.dhakaCharge,
        outsideCharge: Number(saved.outsideCharge) >= 0 ? Number(saved.outsideCharge) : DEFAULT_SETTINGS.outsideCharge,
        freeThreshold: Number(saved.freeThreshold) >= 0 ? Number(saved.freeThreshold) : DEFAULT_SETTINGS.freeThreshold
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  let SHIPPING_DHAKA = getShopSettings().dhakaCharge;
  let SHIPPING_OUTSIDE = getShopSettings().outsideCharge;
  let FREE_SHIPPING_THRESHOLD = getShopSettings().freeThreshold;
  const WHATSAPP_NUMBER = '8801911125266';

  const CATEGORY_SEARCH_ALIASES = {
    ghee: 'ঘি গাওয়া গাওয়া গরুর ঘী ghee ghi gawa gaoya cow butter clarified milk vita aarong arong pabna acme ashul ecur pure',
    oil: 'তেল তৈল সরিষা তিল সোয়াবিন সয়াবিন কালোজিরা রোজ সিরাম মারুলা ফ্ল্যাক্সসিড oil tel tail toilo mustard sorisha sorisa shorisha soybean soyabean sayabin sesame til tiler flaxseed flacks kalojira kalonji black seed blackseed rose marula serum lafz radhuni fresh yo we',
    honey: 'মধু খলিশা সুন্দরবন সরিষা লিচু কালোজিরা প্রাকৃতিক honey modhu modu modho madhu khalisha kholisha sundarban sundorbon sundorbaner mustard sorisha litchi lichu blackseed kalojira karkuma dabur raw natural',
    dates: 'খেজুর খুরমা কালমি আজওয়া আজওয়া মরিয়ম মরিয়ম মাবরুম সুক্কারি শুকনো dates date khejur khezur khajur khurma kalmi kolmi ajwa azwa mariyam maryam mabroom mabrum sukkari dry madinah',
    nuts: 'বাদাম কাজু কাঠবাদাম পেস্তা আখরোট ওয়ালনাট ওয়ালনাট মিক্সড ড্রাই ফ্রুটস nuts nut badam kaju cashew almond almonds kathbadam kath pistachio pesta pista walnut walnuts akhrot mixed super blue diamond tong garden',
    herbs: 'ভেষজ হারবাল চা গ্রিন টি অশ্বগন্ধা ত্রিফলা তুলসী মোরিঙ্গা আমলকি herbs herb veshoj veshaj bheshoj beshoj tea cha chai chaa green herbal ashwagandha triphala tulsi tulshi moringa amla kazi kaji kd',
    spices: 'মসলা মশলা হলুদ মরিচ গরম মসলা জিরা ধনিয়া এলাচ দারুচিনি লবঙ্গ বিরিয়ানি spices spice mosla moshla masala mosola holud halud turmeric morich marich chili chilli garam gorom jira jeera cumin dhonia dhaniya coriander elach elachi cardamom daruchini cinnamon lobongo clove biryani biriyani shan',
    wellness: 'সুস্থতা সুপারফুড চিয়া সিড চিয়া কালোজিরা ইসবগুল তোকমা গুড় লাল চিনি মরিঙ্গা পাম্পকিন ফ্ল্যাক্স wellness susthota shusthota superfood chia seed kalojira black isabgol isobgul psyllium tokma tukma gur jaggery lal chini sugar moringa sojne flax pumpkin golden grain'
  };

  const BN_WORD_ALIASES = [
    ['অর্গানিক', 'organic'], ['বিশুদ্ধ', 'bishuddho bisuddho pure khanti'], ['খাঁটি', 'khati khanti pure'],
    ['প্রাকৃতিক', 'prakritik natural'], ['দেশি', 'deshi desi'], ['প্রিমিয়াম', 'premium'], ['প্রিমিয়াম', 'premium'],
    ['পাবনা', 'pabna'], ['আড়ং', 'aarong arong'], ['আড়ং', 'aarong arong'], ['মিল্ক ভিটা', 'milk vita milkvita'],
    ['ডেইরি', 'dairy'], ['মালাই', 'malai'], ['গাওয়া', 'gawa gaoya'], ['গাওয়া', 'gawa gaoya'], ['গরুর', 'gorur cow'],
    ['সরিষার', 'sorisha sorisa shorisha mustard'], ['সয়াবিন', 'soyabean soybean sayabin'], ['সয়াবিন', 'soyabean soybean sayabin'],
    ['তিলের', 'til tiler sesame'], ['কালোজিরা', 'kalojira kalonji nigella black seed blackseed'], ['রাঁধুনি', 'radhuni'],
    ['ফ্ল্যাক্সসিড', 'flaxseed flacks'], ['রোজ', 'rose'], ['মারুলা', 'marula'], ['সিরাম', 'serum'], ['লাফজ', 'lafz'],
    ['সুন্দরবন', 'sundarban sundorbon'], ['খলিশা', 'khalisha kholisha'], ['লিচু', 'litchi lichu'],
    ['কারকুমা', 'karkuma'], ['ডাবর', 'dabur'], ['কালমি', 'kalmi kolmi'], ['খুরমা', 'khurma'],
    ['আজওয়া', 'ajwa azwa'], ['আজওয়া', 'ajwa azwa'], ['মরিয়ম', 'mariyam maryam'], ['মরিয়ম', 'mariyam maryam'],
    ['মাবরুম', 'mabroom mabrum'], ['সুক্কারি', 'sukkari'], ['কাজু', 'kaju cashew'], ['কাঠবাদাম', 'kathbadam almond'],
    ['পেস্তা', 'pesta pista pistachio'], ['আখরোট', 'akhrot walnut'], ['মোরিঙ্গা', 'moringa sojne'], ['সজনে', 'sojne moringa'],
    ['অশ্বগন্ধা', 'ashwagandha'], ['ত্রিফলা', 'triphala'], ['তুলসী', 'tulsi tulshi'], ['চা', 'cha chai tea'], ['টি', 'tea'],
    ['হলুদ', 'holud halud turmeric'], ['মরিচ', 'morich marich chili chilli'], ['গরম মসলা', 'garam gorom masala mosla'],
    ['এলাচ', 'elach cardamom'], ['দারুচিনি', 'daruchini cinnamon'], ['লবঙ্গ', 'lobongo clove'],
    ['জিরা', 'jira jeera cumin'], ['ধনিয়া', 'dhonia dhaniya coriander'], ['ধনিয়া', 'dhonia dhaniya coriander'],
    ['বিরিয়ানি', 'biriyani biryani'], ['বিরিয়ানি', 'biriyani biryani'], ['শান', 'shan'],
    ['চিয়া', 'chia'], ['চিয়া', 'chia'], ['তোকমা', 'tokma tukma'], ['ইসবগুল', 'isabgol isobgul psyllium'],
    ['গুড়', 'gur jaggery'], ['গুড়', 'gur jaggery'], ['লাল চিনি', 'lal chini brown sugar jaggery'],
    ['বগুড়া', 'bogura bogra'], ['রংপুর', 'rangpur'], ['মদিনা', 'madinah modina'], ['কাশ্মীরি', 'kashmiri']
  ];

  function normalizeBanglish(str) {
    return normalizeBengaliDigits(str)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .replace(/ee/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/sh/g, 's')
      .replace(/chh/g, 'ch')
      .replace(/kh/g, 'k')
      .replace(/gh/g, 'g')
      .replace(/bh/g, 'v')
      .replace(/ph/g, 'f')
      .replace(/th/g, 't')
      .replace(/dh/g, 'd')
      .replace(/z/g, 'j')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildSearchIndexForProduct(p) {
    const parts = [
      p.name || '',
      p.slug || '',
      (p.categories || []).join(' '),
      (p.category_slugs || []).join(' '),
      p.short_description || ''
    ];
    (p.category_slugs || []).forEach(s => {
      if (CATEGORY_SEARCH_ALIASES[s]) parts.push(CATEGORY_SEARCH_ALIASES[s]);
    });
    const combinedRaw = parts.join(' ').toLowerCase();
    const extra = [];
    BN_WORD_ALIASES.forEach(([bn, en]) => {
      if (combinedRaw.includes(bn)) extra.push(en);
    });
    const fullText = normalizeBengaliDigits(`${combinedRaw} ${extra.join(' ')}`).toLowerCase();
    p._searchRaw = fullText;
    p._searchNorm = normalizeBanglish(fullText);
  }

  function searchProducts(query, sourceList) {
    const list = sourceList || uniqueProducts;
    const rawQ = normalizeBengaliDigits(query || '').toLowerCase().trim();
    if (!rawQ) return [...list];
    const normQ = normalizeBanglish(rawQ);
    const rawTokens = rawQ.split(/\s+/).filter(Boolean);
    const normTokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];

    const scored = [];
    list.forEach(p => {
      const sRaw = p._searchRaw || '';
      const sNorm = p._searchNorm || '';
      const nameLow = (p.name || '').toLowerCase();
      const matchedRaw = rawTokens.every(t => sRaw.includes(t));
      const matchedNorm = normTokens.length > 0 && normTokens.every(t => sNorm.includes(t));
      if (!matchedRaw && !matchedNorm) return;

      let score = 0;
      if (nameLow === rawQ) score += 100;
      else if (nameLow.startsWith(rawQ)) score += 60;
      else if (nameLow.includes(rawQ)) score += 40;
      if (matchedRaw) score += 20;
      if (matchedNorm) score += 10;
      scored.push({ p, score });
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.map(x => x.p);
  }

  const CATEGORY_NAMES = {
    all: 'সকল পণ্য',
    ghee: 'ঘি',
    oil: 'তেল',
    honey: 'মধু',
    dates: 'খেজুর',
    nuts: 'বাদাম',
    herbs: 'ভেষজ',
    spices: 'মসলা',
    wellness: 'সুস্থতা'
  };

  const CATEGORY_HERO_TITLES = {
    all: 'DeshiRoots Store',
    ghee: 'বিশুদ্ধ গাওয়া ঘি',
    oil: 'প্রাকৃতিক ও কোল্ড-প্রেসড তেল',
    honey: 'খাঁটি ও প্রাকৃতিক মধু',
    dates: 'প্রিমিয়াম খেজুর সংগ্রহ',
    nuts: 'প্রিমিয়াম বাদাম ও ড্রাই ফ্রুটস',
    herbs: 'ভেষজ ও হারবাল চা',
    spices: 'দেশি খাঁটি মসলা',
    wellness: 'সুস্থতা ও সুপারফুড'
  };

  function toBengaliDigits(num) {
    const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return String(num).replace(/\d/g, d => map[d] || d);
  }

  function syncTopNavCategory(catSlug, viewMode) {
    const slug = (catSlug || 'all').toLowerCase();
    const isBestseller = (viewMode || '').toLowerCase() === 'bestseller';
    document.querySelectorAll('.header-cat-item').forEach(link => {
      const href = link.getAttribute('href') || '';
      const qIdx = href.indexOf('?category=');
      const linkCat = qIdx !== -1 ? href.slice(qIdx + 10).toLowerCase() : 'all';
      const isActive = !isBestseller && linkCat === slug;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    const shopNavLink = document.querySelector('.header-center-link[data-nav="shop"]');
    const catNavBtn = document.querySelector('.header-center-link[data-nav="categories"]');
    if (shopNavLink) {
      shopNavLink.classList.toggle('active', isBestseller);
      if (isBestseller) shopNavLink.setAttribute('aria-current', 'page');
      else shopNavLink.removeAttribute('aria-current');
    }
    if (catNavBtn) {
      catNavBtn.classList.toggle('active', !isBestseller);
    }
    document.querySelectorAll('.header-nav-strip .nav-link-pill').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('shop.html')) {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
        return;
      }
      const qIdx = href.indexOf('?category=');
      const linkCat = qIdx !== -1 ? href.slice(qIdx + 10).toLowerCase() : 'all';
      const isActive = linkCat === slug;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateDynamicCategoryCounts() {
    const counts = { all: uniqueProducts.length };
    Object.keys(CATEGORY_NAMES).forEach(k => {
      if (k !== 'all') {
        counts[k] = uniqueProducts.filter(p => (p.category_slugs || []).includes(k)).length;
      }
    });

    // Sync Bento category counts on index.html
    document.querySelectorAll('.bento-grid .bento-card').forEach(card => {
      const href = card.getAttribute('href') || '';
      const match = href.match(/category=([a-z]+)/i);
      const cat = match ? match[1].toLowerCase() : null;
      const countEl = card.querySelector('.bento-count');
      if (cat && countEl && counts[cat] !== undefined) {
        if (cat === 'ghee') {
          countEl.textContent = `${toBengaliDigits(counts[cat])}টি প্রিমিয়াম পণ্য • ৳২৯৯ থেকে শুরু`;
        } else if (cat === 'oil') {
          countEl.textContent = `${toBengaliDigits(counts[cat])}টি পণ্য • সরিষা, তিল ও কালোজিরা`;
        } else {
          countEl.textContent = `${toBengaliDigits(counts[cat])}টি প্রিমিয়াম পণ্য`;
        }
      }
    });
  }

  let allProducts = [];
  let uniqueProducts = [];
  let cart = JSON.parse(localStorage.getItem('organic_cart') || '[]');
  let orders = JSON.parse(localStorage.getItem('organic_orders') || '[]');
  let activeOrderItems = null;

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalizeBengaliDigits(str) {
    const map = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    return String(str || '').replace(/[০-৯]/g, d => map[d] || d);
  }

  function initCatalog() {
    const settings = getShopSettings();
    SHIPPING_DHAKA = settings.dhakaCharge;
    SHIPPING_OUTSIDE = settings.outsideCharge;
    FREE_SHIPPING_THRESHOLD = settings.freeThreshold;

    const base = Array.isArray(window.ORGANIC_PRODUCTS) ? window.ORGANIC_PRODUCTS : [];
    let custom = [];
    let overrides = {};
    try {
      custom = JSON.parse(localStorage.getItem('deshiroots_custom_products') || '[]');
      overrides = JSON.parse(localStorage.getItem('deshiroots_product_overrides') || '{}');
    } catch {
      custom = [];
      overrides = {};
    }

    const mergedRaw = [...custom, ...base].reduce((acc, raw) => {
      const ov = overrides[String(raw.id)] || {};
      if (ov.deleted) return acc;
      const p = { ...raw, ...ov };
      p.price = Number(p.price) || 0;
      p.regular_price = Number(p.regular_price) || p.price;
      p.on_sale = p.regular_price > p.price;
      p.discount_percent = p.on_sale ? Math.round(((p.regular_price - p.price) / p.regular_price) * 100) : 0;
      p.in_stock = p.in_stock !== false;
      buildSearchIndexForProduct(p);
      acc.push(p);
      return acc;
    }, []);

    allProducts = mergedRaw;
    const seenNames = new Set();
    uniqueProducts = [];
    allProducts.forEach(p => {
      const key = (p.name || '').trim();
      if (!seenNames.has(key)) {
        seenNames.add(key);
        uniqueProducts.push(p);
      }
    });
  }

  function findProductById(id) {
    return allProducts.find(p => String(p.id) === String(id)) || uniqueProducts[0];
  }

  // --- Toast ---
  function showToast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  // --- Cart State ---
  function saveCart() {
    localStorage.setItem('organic_cart', JSON.stringify(cart));
    updateCartUI();
  }

  function addToCart(productId, qty = 1) {
    const p = findProductById(productId);
    if (!p) return;
    const existing = cart.find(i => String(i.id) === String(p.id));
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: p.id,
        name: p.name,
        price: p.price,
        thumbnail: p.thumbnail || (p.images && p.images[0]) || 'assets/images/1-3-1.webp',
        qty: qty
      });
    }
    saveCart();
    showToast(`"${p.name}" কার্টে যোগ করা হয়েছে!`);
    openCartDrawer();
  }

  function updateCartQty(productId, delta) {
    const idx = cart.findIndex(i => String(i.id) === String(productId));
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart();
    if (typeof renderCartPage === 'function') renderCartPage();
  }

  function removeFromCart(productId) {
    cart = cart.filter(i => String(i.id) !== String(productId));
    saveCart();
    if (typeof renderCartPage === 'function') renderCartPage();
  }

  function updateCartUI() {
    const totalCount = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);

    document.querySelectorAll('.js-cart-count').forEach(el => {
      el.textContent = totalCount;
    });
    document.querySelectorAll('.js-cart-subtotal').forEach(el => {
      el.textContent = `৳${subtotal}`;
    });
    renderCartDrawerItems();
  }

  // --- Shared Product Card Renderer ---
  function renderProductCard(p) {
    const img = p.thumbnail || (p.images && p.images[0]) || 'assets/images/1-3-1.webp';
    const cat = (p.categories && p.categories[0]) || 'অর্গানিক';
    const catSlug = (p.category_slugs && p.category_slugs[0]) || 'all';
    const inStock = p.in_stock !== false;
    const discountBadge = !inStock
      ? `<span class="badge-discount" style="background:#525C54;">স্টক শেষ</span>`
      : (p.on_sale && p.discount_percent > 0 ? `<span class="badge-discount">-${p.discount_percent}%</span>` : '');
    const regularHtml = p.on_sale && p.regular_price > p.price
      ? `<span class="price-regular">৳${p.regular_price}</span>`
      : '';

    return `
      <article class="product-card" data-id="${p.id}" data-category="${escapeHTML(catSlug)}">
        <div class="product-thumb-wrap">
          ${discountBadge}
          <button type="button" class="btn-quick-view js-quick-view" data-id="${p.id}" title="দ্রুত দেখুন" aria-label="দ্রুত দেখুন">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <a href="product-detail.html?id=${p.id}" aria-label="${escapeHTML(p.name)} বিস্তারিত দেখুন">
            <img src="${escapeHTML(img)}" alt="${escapeHTML(p.name)}" loading="lazy">
          </a>
        </div>
        <div class="product-body">
          <div class="product-cat-label">${escapeHTML(cat)}</div>
          <h3 class="product-title">
            <a href="product-detail.html?id=${p.id}">${escapeHTML(p.name)}</a>
          </h3>
          <div class="product-price-row">
            <span class="price-current">৳${p.price}</span>
            ${regularHtml}
          </div>
          <div class="product-actions">
            ${inStock ? `
              <button type="button" class="btn-add-cart js-add-cart" data-id="${p.id}">+ কার্টে রাখুন</button>
              <button type="button" class="btn-buy-now js-buy-now" data-id="${p.id}">অর্ডার করুন</button>
            ` : `
              <button type="button" class="btn-add-cart" disabled style="opacity:0.55; cursor:not-allowed; grid-column:1/-1;">বর্তমানে স্টকে নেই</button>
            `}
          </div>
        </div>
      </article>
    `;
  }

  // --- Global Modals & Cart Drawer Injection ---
  function injectModalsAndDrawers() {
    if (document.getElementById('cartDrawer')) return;

    const html = `
      <div id="drawerBackdrop" class="drawer-backdrop"></div>

      <!-- Slide-in Cart Drawer -->
      <aside id="cartDrawer" class="cart-drawer" role="dialog" aria-modal="true" aria-label="শপিং কার্ট">
        <div style="display:flex; align-items:center; justify-content:space-between; padding:16px 22px; background:var(--brand-forest); color:#fff;">
          <h3 style="font-family:var(--font-display); font-size:19px; margin:0;">আপনার শপিং কার্ট (<span class="js-cart-count">0</span>)</h3>
          <button type="button" id="closeCartDrawerBtn" aria-label="কার্ট ড্রয়ার বন্ধ করুন" style="background:rgba(255,255,255,0.14); border:none; color:#fff; width:44px; height:44px; border-radius:50%; font-size:20px; cursor:pointer;"><span aria-hidden="true">&times;</span></button>
        </div>

        <div id="drawerShippingBar" style="padding:12px 22px; background:var(--bg-oat); border-bottom:1px solid var(--border-subtle); font-size:13px;"></div>

        <div id="drawerCartItems" style="flex:1; overflow-y:auto; padding:18px 22px; display:flex; flex-direction:column; gap:12px;"></div>

        <div style="padding:18px 22px; background:var(--bg-surface); border-top:1px solid var(--border-subtle);">
          <div style="display:flex; justify-content:space-between; font-size:16px; font-weight:700; margin-bottom:14px;">
            <span>মোট মূল্য (সাব-টোটাল):</span>
            <span class="js-cart-subtotal" style="color:var(--brand-forest); font-size:18px;">৳0</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <a href="cart.html" class="btn-secondary" style="padding:10px 14px; font-size:14px; border-radius:var(--radius-sm);">কার্ট দেখুন</a>
            <button type="button" id="drawerCheckoutBtn" class="btn-primary" style="padding:10px 14px; font-size:14px; border-radius:var(--radius-sm);">চেকআউট করুন</button>
          </div>
        </div>
      </aside>

      <!-- Mobile Navigation Drawer -->
      <aside id="mobileNavDrawer" class="mobile-nav-drawer" role="dialog" aria-modal="true" aria-label="মোবাইল মেনু">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; padding-bottom:14px; border-bottom:1px solid var(--border-subtle);">
          <strong style="font-family:var(--font-display); font-size:18px; color:var(--brand-forest);">DeshiRoots</strong>
          <button type="button" id="closeMobileNavBtn" aria-label="মোবাইল মেনু বন্ধ করুন" style="background:var(--bg-oat); border:none; width:44px; height:44px; border-radius:50%; font-size:20px; cursor:pointer; color:var(--brand-forest);"><span aria-hidden="true">&times;</span></button>
        </div>
        <form id="mobileSearchForm" style="display:flex; gap:6px; margin-bottom:18px;">
          <input type="text" id="mobileSearchInput" aria-label="পণ্য খুঁজুন" placeholder="পণ্য খুঁজুন..." style="flex:1; padding:9px 12px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;">
          <button type="submit" class="btn-primary" style="padding:9px 14px; border-radius:var(--radius-sm);">খুঁজুন</button>
        </form>
        <ul style="list-style:none; display:flex; flex-direction:column; gap:8px; font-weight:600;">
          <li><a href="index.html" style="display:block; padding:8px 10px; border-radius:8px;">হোম</a></li>
          <li><a href="shop.html?view=bestseller" style="display:block; padding:8px 10px; border-radius:8px;">শপ (বেস্টসেলার)</a></li>
          <li><a href="shop.html" style="display:block; padding:8px 10px; border-radius:8px;">সকল পণ্য</a></li>
          <li><a href="shop.html?category=ghee" style="display:block; padding:8px 10px; border-radius:8px;">বিশুদ্ধ ঘি</a></li>
          <li><a href="shop.html?category=oil" style="display:block; padding:8px 10px; border-radius:8px;">প্রাকৃতিক তেল</a></li>
          <li><a href="shop.html?category=honey" style="display:block; padding:8px 10px; border-radius:8px;">খাঁটি মধু</a></li>
          <li><a href="shop.html?category=dates" style="display:block; padding:8px 10px; border-radius:8px;">কালমি খেজুর</a></li>
          <li><a href="shop.html?category=nuts" style="display:block; padding:8px 10px; border-radius:8px;">প্রিমিয়াম বাদাম</a></li>
          <li><a href="shop.html?category=herbs" style="display:block; padding:8px 10px; border-radius:8px;">ভেষজ ও চা</a></li>
          <li><a href="shop.html?category=spices" style="display:block; padding:8px 10px; border-radius:8px;">মসলা</a></li>
          <li><a href="shop.html?category=wellness" style="display:block; padding:8px 10px; border-radius:8px;">সুস্থতা</a></li>
          <li style="border-top:1px solid var(--border-subtle); margin-top:6px; padding-top:8px;"><a href="contact.html" style="display:block; padding:8px 10px; border-radius:8px;">যোগাযোগ ও আমাদের সম্পর্কে</a></li>
          <li><a href="track-order.html" style="display:block; padding:8px 10px; border-radius:8px;">অর্ডার ট্র্যাকিং</a></li>
          <li><a href="my-account.html" style="display:block; padding:8px 10px; border-radius:8px; color:var(--brand-forest);">সাইন আপ / অ্যাকাউন্ট</a></li>
        </ul>
      </aside>

      <!-- Quick View Modal -->
      <div id="quickViewModal" class="modal-overlay" role="dialog" aria-modal="true" aria-label="পণ্যের দ্রুত বিবরণ">
        <div class="modal-box" style="max-width:740px; padding:26px; position:relative;">
          <button type="button" id="closeQuickViewBtn" aria-label="কুইক ভিউ বন্ধ করুন" style="position:absolute; top:14px; right:14px; width:44px; height:44px; border-radius:50%; border:1px solid var(--border-subtle); background:var(--bg-oat); color:var(--brand-forest); font-size:20px; cursor:pointer;"><span aria-hidden="true">&times;</span></button>
          <div id="quickViewBody"></div>
        </div>
      </div>

      <!-- 1-Click Order Modal -->
      <div id="orderModal" class="modal-overlay" role="dialog" aria-modal="true" aria-label="অর্ডার নিশ্চিত করুন">
        <div class="modal-box" style="max-width:560px; max-height:92vh; overflow-y:auto;">
          <div style="background:var(--brand-forest); color:#fff; padding:16px 22px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:2;">
            <div>
              <h3 style="font-family:var(--font-display); font-size:19px; margin:0;">অর্ডার নিশ্চিত করুন</h3>
              <p style="font-size:12px; opacity:0.85; margin:0;">ডেলিভারি তথ্য ও পেমেন্ট মাধ্যম নির্বাচন করুন</p>
            </div>
            <button type="button" id="closeOrderModalBtn" aria-label="অর্ডার মডাল বন্ধ করুন" style="background:rgba(255,255,255,0.15); border:none; color:#fff; width:44px; height:44px; border-radius:50%; font-size:19px; cursor:pointer;"><span aria-hidden="true">&times;</span></button>
          </div>
          <form id="codOrderForm" style="padding:20px 22px;">
            <div id="orderModalSummary" style="background:var(--bg-oat); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:12px 14px; margin-bottom:14px; font-size:14px;"></div>
            <div id="modalAuthNotice"></div>

            <div style="margin-bottom:12px;">
              <label for="modalCustName" style="display:block; font-size:13px; font-weight:700; margin-bottom:4px;">আপনার পুরো নাম <span style="color:var(--accent-terracotta);">*</span></label>
              <input type="text" id="modalCustName" required placeholder="যেমন: হামীম মাহমুদ" style="width:100%; padding:10px 12px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;">
            </div>

            <div style="margin-bottom:12px;">
              <label for="modalCustPhone" style="display:block; font-size:13px; font-weight:700; margin-bottom:4px;">মোবাইল নম্বর <span style="color:var(--accent-terracotta);">*</span></label>
              <input type="tel" id="modalCustPhone" required placeholder="01XXXXXXXXX" style="width:100%; padding:10px 12px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;">
            </div>

            <div style="margin-bottom:14px;">
              <label for="modalCustAddress" style="display:block; font-size:13px; font-weight:700; margin-bottom:4px;">সম্পূর্ণ ডেলিভারি ঠিকানা <span style="color:var(--accent-terracotta);">*</span></label>
              <textarea id="modalCustAddress" required rows="2" placeholder="বাসা/রোড, এলাকা, থানা, জেলা" style="width:100%; padding:10px 12px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;"></textarea>
            </div>

            <div style="margin-bottom:16px;">
              <label style="display:block; font-size:13px; font-weight:700; margin-bottom:6px;">ডেলিভারি এলাকা</label>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <label style="border:1.5px solid var(--brand-forest); background:var(--brand-sage); padding:10px; border-radius:var(--radius-sm); cursor:pointer; display:flex; align-items:center; gap:8px; font-size:13px;">
                  <input type="radio" name="modal_delivery" value="dhaka" checked>
                  <span><strong>ঢাকার ভিতরে</strong> (৳৮০)</span>
                </label>
                <label style="border:1.5px solid var(--border-subtle); background:var(--bg-surface); padding:10px; border-radius:var(--radius-sm); cursor:pointer; display:flex; align-items:center; gap:8px; font-size:13px;">
                  <input type="radio" name="modal_delivery" value="outside">
                  <span><strong>ঢাকার বাইরে</strong> (৳১৫০)</span>
                </label>
              </div>
            </div>

            <div style="margin-bottom:18px;">
              <label style="display:block; font-size:13px; font-weight:700;">পেমেন্ট মাধ্যম নির্বাচন করুন <span style="color:var(--accent-terracotta);">*</span></label>
              <div id="modalPaymentRoot"></div>
            </div>

            <button type="submit" class="btn-primary" style="width:100%; padding:13px; font-size:15px;">
              অর্ডার কনফার্ম করুন (<span id="modalSubmitTotal">৳0</span>)
            </button>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
  }

  function renderCartDrawerItems() {
    const itemsEl = document.getElementById('drawerCartItems');
    const barEl = document.getElementById('drawerShippingBar');
    if (!itemsEl || !barEl) return;

    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

    barEl.innerHTML = remaining === 0
      ? `<div style="color:var(--brand-forest); font-weight:700; margin-bottom:6px;">অভিনন্দন! আপনি ফ্রি ডেলিভারি আনলক করেছেন!</div><div style="height:6px; background:var(--border-subtle); border-radius:99px; overflow:hidden;"><div style="width:100%; height:100%; background:var(--brand-forest);"></div></div>`
      : `<div style="color:var(--ink-secondary); margin-bottom:6px;">ফ্রি ডেলিভারির জন্য আর মাত্র <strong style="color:var(--accent-terracotta);">৳${remaining}</strong>-এর পণ্য যোগ করুন</div><div style="height:6px; background:var(--border-subtle); border-radius:99px; overflow:hidden;"><div style="width:${pct}%; height:100%; background:var(--accent-honey); transition:width 0.3s ease;"></div></div>`;

    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <div style="text-align:center; padding:48px 16px; color:var(--ink-muted);">
          <p style="font-size:16px; font-weight:600; margin-bottom:14px;">আপনার কার্টটি বর্তমানে খালি</p>
          <a href="shop.html" class="btn-primary" style="padding:10px 22px; font-size:14px;">শপ করুন</a>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = cart.map(item => `
      <div style="display:flex; gap:12px; align-items:center; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:10px;">
        <img src="${escapeHTML(item.thumbnail)}" alt="${escapeHTML(item.name)}" style="width:62px; height:62px; object-fit:cover; border-radius:8px; background:var(--bg-oat);">
        <div style="flex:1; min-width:0;">
          <div style="font-weight:700; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(item.name)}</div>
          <div style="font-size:13px; color:var(--brand-forest); font-weight:700; margin:2px 0 6px;">৳${item.price} &times; ${item.qty} = ৳${item.price * item.qty}</div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="js-drawer-qty" data-id="${item.id}" data-delta="-1" aria-label="পরিমাণ কমান" style="width:36px; height:36px; border-radius:6px; border:1px solid var(--border-subtle); background:var(--bg-oat); cursor:pointer; font-weight:700;">-</button>
            <span style="font-size:13px; font-weight:700;">${item.qty}</span>
            <button type="button" class="js-drawer-qty" data-id="${item.id}" data-delta="1" aria-label="পরিমাণ বাড়ান" style="width:36px; height:36px; border-radius:6px; border:1px solid var(--border-subtle); background:var(--bg-oat); cursor:pointer; font-weight:700;">+</button>
          </div>
        </div>
        <button type="button" class="js-drawer-remove" data-id="${item.id}" aria-label="${escapeHTML(item.name)} সরান" style="background:none; border:none; color:var(--accent-terracotta); font-size:20px; width:44px; height:44px; cursor:pointer; padding:4px;" title="মুছুন"><span aria-hidden="true">&times;</span></button>
      </div>
    `).join('');
  }

  let lastFocusedEl = null;

  function openCartDrawer() {
    lastFocusedEl = document.activeElement;
    renderCartDrawerItems();
    document.getElementById('cartDrawer')?.classList.add('open');
    document.getElementById('drawerBackdrop')?.classList.add('open');
    document.querySelectorAll('.js-open-cart').forEach(b => b.setAttribute('aria-expanded', 'true'));
    setTimeout(() => document.getElementById('closeCartDrawerBtn')?.focus(), 50);
  }

  function closeAllDrawers() {
    document.getElementById('cartDrawer')?.classList.remove('open');
    document.getElementById('mobileNavDrawer')?.classList.remove('open');
    document.getElementById('drawerBackdrop')?.classList.remove('open');
    document.querySelectorAll('.js-open-cart, .js-open-mobile-nav').forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  function openQuickView(productId) {
    const p = findProductById(productId);
    if (!p) return;
    const modal = document.getElementById('quickViewModal');
    const body = document.getElementById('quickViewBody');
    if (!modal || !body) return;
    const img = p.thumbnail || (p.images && p.images[0]) || 'assets/images/1-3-1.webp';

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1.15fr; gap:24px; align-items:center;" class="quickview-responsive">
        <div style="background:var(--bg-oat); border-radius:var(--radius-md); overflow:hidden; aspect-ratio:1/1;">
          <img src="${escapeHTML(img)}" alt="${escapeHTML(p.name)}" style="width:100%; height:100%; object-fit:cover;">
        </div>
        <div>
          <div style="font-size:12px; font-weight:700; color:var(--accent-terracotta); margin-bottom:4px;">${escapeHTML((p.categories && p.categories[0]) || 'অর্গানিক')}</div>
          <h2 style="font-family:var(--font-display); font-size:22px; color:var(--brand-forest); margin-bottom:10px;">${escapeHTML(p.name)}</h2>
          <div style="display:flex; align-items:baseline; gap:10px; margin-bottom:12px;">
            <span style="font-size:24px; font-weight:800; color:var(--brand-forest);">৳${p.price}</span>
            ${p.on_sale && p.regular_price > p.price ? `<span style="text-decoration:line-through; color:var(--ink-muted);">৳${p.regular_price}</span>` : ''}
          </div>
          <p style="font-size:14px; color:var(--ink-secondary); margin-bottom:18px;">${escapeHTML(p.short_description || '')}</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-primary js-qv-add" data-id="${p.id}" style="padding:10px 20px; font-size:14px;">+ কার্টে রাখুন</button>
            <button type="button" class="btn-buy-now js-qv-buy" data-id="${p.id}" style="padding:10px 20px; font-size:14px; border-radius:var(--radius-pill);">অর্ডার করুন</button>
            <a href="product-detail.html?id=${p.id}" class="btn-secondary" style="padding:10px 18px; font-size:14px;">বিস্তারিত</a>
          </div>
        </div>
      </div>
    `;
    modal.classList.add('open');
  }

  function getLoggedInCustomerInfo() {
    let authUser = null;
    let prof = null;
    try { authUser = JSON.parse(localStorage.getItem('deshiroots_auth_user_v1') || 'null'); } catch (e) {}
    try { prof = JSON.parse(localStorage.getItem('organic_profile_v1') || 'null'); } catch (e) {}
    if (!authUser || !authUser.name) return null;
    return {
      name: prof?.name || authUser.name || '',
      phone: prof?.phone || authUser.phone || '',
      address: prof?.address || '',
      provider: authUser.provider || 'অ্যাকাউন্ট'
    };
  }

  const PAYMENT_META = {
    cod: { label: 'ক্যাশ অন ডেলিভারি', info: 'পণ্য হাতে পেয়ে যাচাই করে ডেলিভারিম্যানকে নগদ মূল্য পরিশোধ করুন।' },
    bkash: { label: 'বিকাশ (bKash)', info: 'বিকাশ মার্চেন্ট/পার্সোনাল নম্বর: 01911125266 (Send Money / Payment করে নিচে তথ্য দিন)', numLabel: 'আপনার বিকাশ নম্বর *', numPlaceholder: '01XXXXXXXXX', trxLabel: 'বিকাশ TrxID *', trxPlaceholder: 'যেমন: BGH7X92K1' },
    nagad: { label: 'নগদ (Nagad)', info: 'নগদ নম্বর: 01911125266 (Send Money / Payment করে নিচে তথ্য দিন)', numLabel: 'আপনার নগদ নম্বর *', numPlaceholder: '01XXXXXXXXX', trxLabel: 'নগদ TrxID *', trxPlaceholder: 'যেমন: 72H8K91P' },
    rocket: { label: 'রকেট (Rocket)', info: 'রকেট নম্বর: 01911125266-8 (Send Money করে নিচে তথ্য দিন)', numLabel: 'আপনার রকেট নম্বর *', numPlaceholder: '01XXXXXXXXXX', trxLabel: 'রকেট TrxID *', trxPlaceholder: 'যেমন: RKT49201A' },
    upay: { label: 'উপায় (Upay)', info: 'উপায় নম্বর: 01911125266 (Send Money করে নিচে তথ্য দিন)', numLabel: 'আপনার উপায় নম্বর *', numPlaceholder: '01XXXXXXXXX', trxLabel: 'উপায় TrxID *', trxPlaceholder: 'যেমন: UPY83102B' },
    bank: { label: 'ব্যাংক অ্যাকাউন্ট', info: 'Dutch-Bangla Bank • A/C Name: DeshiRoots • A/C: 115-110-0048291 (Dhanmondi Branch)', numLabel: 'ব্যাংক অ্যাকাউন্ট / নাম *', numPlaceholder: 'অ্যাকাউন্ট নম্বর বা প্রেরকের নাম', trxLabel: 'রেফারেন্স / Trx নম্বর *', trxPlaceholder: 'যেমন: DBBL-89421' }
  };

  function renderPaymentSelector(containerEl, prefix) {
    if (!containerEl) return;
    const radioName = `${prefix}_payment`;
    containerEl.innerHTML = `
      <div class="pay-methods-grid">
        <label class="pay-option-card"><input type="radio" name="${radioName}" value="cod" checked><span class="pay-option-badge-cod">COD</span><span>ক্যাশ অন ডেলিভারি</span></label>
        <label class="pay-option-card"><input type="radio" name="${radioName}" value="bkash"><img src="assets/images/pay-bkash.svg" alt="bKash" class="pay-option-logo"><span>বিকাশ</span></label>
        <label class="pay-option-card"><input type="radio" name="${radioName}" value="nagad"><img src="assets/images/pay-nagad.svg" alt="Nagad" class="pay-option-logo"><span>নগদ</span></label>
        <label class="pay-option-card"><input type="radio" name="${radioName}" value="rocket"><img src="assets/images/pay-rocket.png" alt="Rocket" class="pay-option-logo"><span>রকেট</span></label>
        <label class="pay-option-card"><input type="radio" name="${radioName}" value="upay"><img src="assets/images/pay-upay.png" alt="Upay" class="pay-option-logo"><span>উপায়</span></label>
        <label class="pay-option-card"><input type="radio" name="${radioName}" value="bank"><img src="assets/images/pay-bank.png" alt="Bank" class="pay-option-logo"><span>ব্যাংক অ্যাকাউন্ট</span></label>
      </div>
      <div id="${prefix}PayDetails" class="pay-details-panel">
        <div id="${prefix}PayInfo" class="pay-details-info">${PAYMENT_META.cod.info}</div>
        <div id="${prefix}PayFields" class="pay-details-fields" style="display:none;">
          <div>
            <label id="${prefix}PayNumLbl" for="${prefix}PayNum" style="display:block; font-size:12px; font-weight:700; margin-bottom:4px;"></label>
            <input type="text" id="${prefix}PayNum" style="width:100%; padding:8px 10px; border:1.5px solid var(--border-subtle); border-radius:6px; background:#fff;">
          </div>
          <div>
            <label id="${prefix}PayTrxLbl" for="${prefix}PayTrx" style="display:block; font-size:12px; font-weight:700; margin-bottom:4px;"></label>
            <input type="text" id="${prefix}PayTrx" style="width:100%; padding:8px 10px; border:1.5px solid var(--border-subtle); border-radius:6px; background:#fff;">
          </div>
        </div>
      </div>
    `;

    const infoEl = document.getElementById(`${prefix}PayInfo`);
    const fieldsEl = document.getElementById(`${prefix}PayFields`);
    const numIn = document.getElementById(`${prefix}PayNum`);
    const trxIn = document.getElementById(`${prefix}PayTrx`);
    const numLbl = document.getElementById(`${prefix}PayNumLbl`);
    const trxLbl = document.getElementById(`${prefix}PayTrxLbl`);

    containerEl.querySelectorAll(`input[name="${radioName}"]`).forEach(radio => {
      radio.addEventListener('change', () => {
        const meta = PAYMENT_META[radio.value] || PAYMENT_META.cod;
        infoEl.textContent = meta.info;
        if (radio.value === 'cod') {
          fieldsEl.style.display = 'none';
          numIn.required = false;
          trxIn.required = false;
        } else {
          fieldsEl.style.display = 'grid';
          numLbl.textContent = meta.numLabel;
          numIn.placeholder = meta.numPlaceholder;
          trxLbl.textContent = meta.trxLabel;
          trxIn.placeholder = meta.trxPlaceholder;
          numIn.required = true;
          trxIn.required = true;
        }
      });
    });
  }

  function readPaymentValues(prefix) {
    const method = document.querySelector(`input[name="${prefix}_payment"]:checked`)?.value || 'cod';
    const meta = PAYMENT_META[method] || PAYMENT_META.cod;
    const senderNumber = (document.getElementById(`${prefix}PayNum`)?.value || '').trim();
    const trxId = (document.getElementById(`${prefix}PayTrx`)?.value || '').trim();
    return { method, label: meta.label, senderNumber, trxId };
  }

  function openOrderModal(customItems = null) {
    activeOrderItems = customItems || (cart.length ? [...cart] : null);
    if (!activeOrderItems || activeOrderItems.length === 0) {
      showToast('অর্ডার করার জন্য আগে কার্টে পণ্য যোগ করুন।');
      return;
    }
    const modal = document.getElementById('orderModal');
    const summaryEl = document.getElementById('orderModalSummary');
    if (!modal || !summaryEl) return;

    summaryEl.innerHTML = activeOrderItems.map(i => `
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span>${escapeHTML(i.name)} &times; ${i.qty}</span>
        <strong>৳${i.price * i.qty}</strong>
      </div>
    `).join('');

    renderPaymentSelector(document.getElementById('modalPaymentRoot'), 'modal');

    const noticeEl = document.getElementById('modalAuthNotice');
    const nameEl = document.getElementById('modalCustName');
    const phoneEl = document.getElementById('modalCustPhone');
    const addrEl = document.getElementById('modalCustAddress');
    const logged = getLoggedInCustomerInfo();
    if (logged) {
      nameEl.value = logged.name;
      phoneEl.value = logged.phone;
      addrEl.value = logged.address;
      if (noticeEl) noticeEl.innerHTML = `<div class="auth-autofill-banner"><span>লগইন করা অ্যাকাউন্ট থেকে তথ্য স্বয়ংক্রিয়ভাবে পূরণ করা হয়েছে</span></div>`;
    } else {
      nameEl.value = '';
      phoneEl.value = '';
      addrEl.value = '';
      if (noticeEl) noticeEl.innerHTML = `<div class="guest-signin-hint"><span>অর্ডার করতে সম্পূর্ণ ঠিকানা পূরণ করুন</span><a href="my-account.html" style="color:var(--brand-forest); font-weight:700; text-decoration:underline;">সাইন ইন করুন</a></div>`;
    }

    recalcOrderModalTotal();
    modal.classList.add('open');
  }

  function recalcOrderModalTotal() {
    if (!activeOrderItems) return;
    const subtotal = activeOrderItems.reduce((s, i) => s + (i.price * i.qty), 0);
    const area = document.querySelector('input[name="modal_delivery"]:checked')?.value || 'dhaka';
    const delivery = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (area === 'outside' ? SHIPPING_OUTSIDE : SHIPPING_DHAKA);
    const totalEl = document.getElementById('modalSubmitTotal');
    if (totalEl) totalEl.textContent = `৳${subtotal + delivery}`;
  }

  function completeOrder(name, rawPhone, addr, area, items, shouldClearCart, paymentInfo = null) {
    const phone = normalizeBengaliDigits(rawPhone).replace(/[^\d+]/g, '');
    const subtotal = items.reduce((s, i) => s + (i.price * i.qty), 0);
    const deliveryCharge = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (area === 'outside' ? SHIPPING_OUTSIDE : SHIPPING_DHAKA);
    const grandTotal = subtotal + deliveryCharge;
    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const orderDate = new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const pay = paymentInfo || { method: 'cod', label: 'ক্যাশ অন ডেলিভারি', senderNumber: '', trxId: '' };

    const record = {
      orderId,
      date: orderDate,
      customer: { name, phone, address: addr, area: area === 'outside' ? 'ঢাকার বাইরে' : 'ঢাকার ভিতরে' },
      items: [...items],
      subtotal,
      deliveryCharge,
      grandTotal,
      payment: pay,
      status: `প্রসেসিং (${pay.label})`
    };

    orders.unshift(record);
    localStorage.setItem('organic_orders', JSON.stringify(orders));

    if (getLoggedInCustomerInfo()) {
      localStorage.setItem('organic_profile_v1', JSON.stringify({ name, phone, address: addr }));
    }

    if (shouldClearCart) {
      cart = [];
      saveCart();
    }

    const itemsText = items.map(i => `• ${i.name} (৳${i.price} × ${i.qty})`).join('\n');
    const payLine = pay.method === 'cod' ? pay.label : `${pay.label} | নম্বর: ${pay.senderNumber} | TrxID: ${pay.trxId}`;
    const waText = `*নতুন অর্ডার কনফার্মেশন (DeshiRoots)*\nঅর্ডার আইডি: ${orderId}\nতারিখ: ${orderDate}\nনাম: ${name}\nফোন: ${phone}\nঠিকানা: ${addr}\nডেলিভারি: ${record.customer.area}\nপেমেন্ট: ${payLine}\nপণ্যসমূহ:\n${itemsText}\nসর্বমোট প্রদেয়: ৳${grandTotal}`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`, '_blank');
    showToast(`অর্ডার ${orderId} সফলভাবে সম্পন্ন হয়েছে!`);
    return record;
  }

  // --- Homepage Logic ---
  function initHomePage() {
    const categoryRowsRoot = document.getElementById('homeCategoryRows');
    const showcaseGrid = document.getElementById('homeShowcaseGrid');
    if (!categoryRowsRoot && !showcaseGrid) return;

    // Hero Carousel (3 distinct Terracotta Studio slides)
    const slides = document.querySelectorAll('.hero-carousel-slide');
    const dots = document.querySelectorAll('.js-hero-dot');
    const heroEyebrow = document.getElementById('heroEyebrow');
    const heroTitle = document.getElementById('heroTitle');
    const heroSideVertical = document.getElementById('heroSideVertical');
    const heroSubtitle = document.getElementById('heroSubtitle');
    const heroHotspots = document.getElementById('heroHotspots');

    const swishSvg = `<svg class="art-swish" viewBox="0 0 360 36" fill="none" aria-hidden="true"><path d="M12 18C78 32 162 6 264 16C302 20 336 14 350 6" stroke="#9B3B18" stroke-width="5" stroke-linecap="round"/><circle cx="336" cy="24" r="5" fill="#B37412"/><circle cx="352" cy="18" r="3.8" fill="#1B3B2B"/></svg>`;

    const HERO_SLIDES_DATA = [
      {
        title: `<span class="art-line art-top"><span class="f-bold w-md c-forest">শুদ্ধ</span> <span class="f-callig w-md c-clay">খাবারের</span> <span class="f-bold w-sm c-amber">স্বাদে</span></span><span class="art-line art-mid"><span class="f-bold w-lg c-clay">সুন্দর</span> <span class="f-callig w-md c-forest">হোক</span></span><span class="art-line art-bot"><span class="f-bold w-sm c-amber">প্রতিদিনের</span> <span class="f-callig w-lg c-forest brush-ul">আয়োজন</span></span>${swishSvg}`,
        side: 'সুস্থতার স্পর্শ',
        links: [
          { href: 'shop.html?category=ghee', title: 'বিশুদ্ধ গাওয়া ঘি দেখুন' },
          { href: 'shop.html?category=dates', title: 'অর্গানিক কালমি খেজুর দেখুন' },
          { href: 'shop.html?category=nuts', title: 'প্রিমিয়াম কাজু বাদাম দেখুন' }
        ]
      },
      {
        title: `<span class="art-line art-top"><span class="f-bold w-lg c-forest">রান্নায়</span> <span class="f-callig w-md c-amber">ফিরে</span></span><span class="art-line art-mid"><span class="f-bold w-md c-clay">আসুক</span> <span class="f-callig w-lg c-forest">স্বাদের</span></span><span class="art-line art-bot"><span class="f-callig w-xl c-clay brush-ul">পূর্ণতা</span></span>${swishSvg}`,
        side: 'প্রশান্তির সকাল',
        links: [
          { href: 'shop.html?category=honey', title: 'খাঁটি মধু দেখুন' },
          { href: 'shop.html?category=oil', title: 'প্রাকৃতিক তেল দেখুন' },
          { href: 'shop.html?category=herbs', title: 'ভেষজ ও হারবাল চা দেখুন' }
        ]
      },
      {
        title: `<span class="art-line art-top"><span class="f-bold w-md c-forest">মুহূর্তগুলোও</span></span><span class="art-line art-mid"><span class="f-bold w-md c-amber">হয়ে</span> <span class="f-callig w-lg c-clay">উঠুক</span></span><span class="art-line art-bot"><span class="f-callig w-xl c-forest brush-ul">অসাধারণ</span></span>${swishSvg}`,
        side: 'নিরাপদ ঘরের খাবার',
        links: [
          { href: 'shop.html?category=ghee', title: 'বিশুদ্ধ ঘি ও সরিষার তেল দেখুন' },
          { href: 'shop.html?category=honey', title: 'খাঁটি মধু ও আজওয়া খেজুর দেখুন' },
          { href: 'shop.html?category=nuts', title: 'কাজু বাদাম ও হারবাল চা দেখুন' }
        ]
      }
    ];

    let currentSlide = 0;
    let slideTimer = null;

    function setSlide(idx) {
      if (!slides.length) return;
      const safeIdx = ((idx % slides.length) + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === safeIdx));
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === safeIdx);
        d.setAttribute('aria-selected', i === safeIdx ? 'true' : 'false');
      });

      const data = HERO_SLIDES_DATA[safeIdx];
      if (data) {
        if (heroEyebrow) heroEyebrow.textContent = data.eyebrow;
        if (heroTitle) heroTitle.innerHTML = data.title;
        if (heroSideVertical && data.side) heroSideVertical.textContent = data.side;
        if (heroSubtitle) heroSubtitle.textContent = data.subtitle;
        if (heroHotspots) {
          heroHotspots.innerHTML = data.links.map(l =>
            `<a href="${l.href}" class="pedestal-hotspot" title="${l.title}" aria-label="${l.title}"></a>`
          ).join('');
        }
      }
      currentSlide = safeIdx;
    }

    function startAutoPlay() {
      if (slideTimer) clearInterval(slideTimer);
      if (slides.length > 1) {
        slideTimer = setInterval(() => setSlide(currentSlide + 1), 4500);
      }
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        setSlide(idx);
        startAutoPlay();
      });
    });

    startAutoPlay();

    // Serial Category Rows (1 category per 4-card horizontal row + View All button)
    const HOME_CATEGORY_ORDER = ['ghee', 'oil', 'honey', 'dates', 'nuts', 'herbs', 'spices', 'wellness'];
    if (categoryRowsRoot) {
      categoryRowsRoot.innerHTML = HOME_CATEGORY_ORDER.map(catSlug => {
        const allInCat = uniqueProducts.filter(p => (p.category_slugs || []).includes(catSlug));
        if (allInCat.length === 0) return '';
        const rowItems = allInCat.slice(0, 4);
        const heading = CATEGORY_NAMES[catSlug] || catSlug;
        return `
          <div class="category-row-block" data-category="${catSlug}">
            <div class="category-row-header">
              <div class="category-row-title-wrap">
                <h3 class="category-row-title">${escapeHTML(heading)}</h3>
              </div>
              <a href="shop.html?category=${catSlug}" class="section-link category-row-viewall" aria-label="${escapeHTML(heading)} সবগুলো দেখুন">সবগুলো দেখুন →</a>
            </div>
            <div class="products-grid">
              ${rowItems.map(renderProductCard).join('')}
            </div>
          </div>
        `;
      }).join('');
    } else if (showcaseGrid) {
      const renderShowcase = (catSlug) => {
        const filtered = catSlug === 'all'
          ? uniqueProducts.slice(0, 8)
          : uniqueProducts.filter(p => (p.category_slugs || []).includes(catSlug)).slice(0, 8);
        showcaseGrid.innerHTML = filtered.map(renderProductCard).join('');
      };
      renderShowcase('all');
    }

    // Deals Grid
    const dealsGrid = document.getElementById('homeDealsGrid');
    if (dealsGrid) {
      const deals = uniqueProducts.filter(p => p.on_sale).slice(0, 4);
      dealsGrid.innerHTML = deals.map(renderProductCard).join('');
    }
  }

  // --- Shop Page Logic ---
  function initShopPage() {
    const shopGrid = document.getElementById('shopProductsGrid');
    if (!shopGrid) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      category: (params.get('category') || 'all').toLowerCase(),
      view: (params.get('view') || '').toLowerCase(),
      search: params.get('search') || params.get('s') || '',
      maxPrice: parseInt(params.get('max_price'), 10) || 2000,
      rating: parseInt(params.get('rating'), 10) || 0,
      sort: params.get('orderby') || 'default',
      page: parseInt(params.get('page'), 10) || 1
    };

    const priceRange = document.getElementById('shopPriceRange');
    const priceLabel = document.getElementById('shopPriceValue');
    const sortSelect = document.getElementById('shopSortSelect');
    const searchInput = document.getElementById('shopSidebarSearch');
    const ratingCheck = document.getElementById('shopRatingFilter');

    if (priceRange) {
      priceRange.max = '2000';
      priceRange.value = state.maxPrice;
      if (priceLabel) priceLabel.textContent = `৳${state.maxPrice}`;
      priceRange.addEventListener('input', () => {
        state.maxPrice = parseInt(priceRange.value, 10);
        if (priceLabel) priceLabel.textContent = `৳${state.maxPrice}`;
        state.page = 1;
        applyFilters();
      });
    }

    if (sortSelect) {
      sortSelect.value = state.sort;
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        state.page = 1;
        applyFilters();
      });
    }

    if (searchInput) {
      searchInput.value = state.search;
      searchInput.addEventListener('input', () => {
        state.search = searchInput.value.trim();
        state.page = 1;
        applyFilters();
      });
    }

    if (ratingCheck) {
      ratingCheck.checked = state.rating === 5;
      ratingCheck.addEventListener('change', () => {
        state.rating = ratingCheck.checked ? 5 : 0;
        state.page = 1;
        applyFilters();
      });
    }

    function syncShopURLAndHeader() {
      const isBestseller = state.view === 'bestseller' && state.category === 'all';
      const catLabel = isBestseller ? 'বেস্টসেলার পণ্য' : (CATEGORY_NAMES[state.category] || 'সকল পণ্য');
      const heroHeading = isBestseller ? 'হাইলাইট ও বেস্টসেলার পণ্য' : (CATEGORY_HERO_TITLES[state.category] || 'DeshiRoots Store');
      document.title = isBestseller
        ? 'শপ (বেস্টসেলার) — DeshiRoots'
        : (state.category === 'all' ? 'শপ — DeshiRoots' : `${catLabel} — DeshiRoots`);

      const pageTitleEl = document.getElementById('shopPageTitle');
      if (pageTitleEl) pageTitleEl.textContent = heroHeading;

      const breadcrumbEl = document.getElementById('shopBreadcrumb');
      if (breadcrumbEl) {
        breadcrumbEl.innerHTML = isBestseller
          ? `<a href="index.html">হোম</a> / <strong>শপ (বেস্টসেলার)</strong>`
          : (state.category === 'all'
            ? `<a href="index.html">হোম</a> / <strong>সকল পণ্য</strong>`
            : `<a href="index.html">হোম</a> / <a href="shop.html">ক্যাটাগরি</a> / <strong>${escapeHTML(catLabel)}</strong>`);
      }

      syncTopNavCategory(state.category, state.view);

      const url = new URL(window.location.href);
      if (state.view) {
        url.searchParams.set('view', state.view);
      } else {
        url.searchParams.delete('view');
      }
      if (state.category === 'all') {
        url.searchParams.delete('category');
      } else {
        url.searchParams.set('category', state.category);
      }
      if (state.search) {
        url.searchParams.set('search', state.search);
      } else {
        url.searchParams.delete('search');
      }
      window.history.replaceState({}, '', url.pathname + url.search);
    }

    document.querySelectorAll('.js-shop-cat').forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category || 'all';
        state.view = '';
        state.page = 1;
        applyFilters();
      });
    });

    // Smoothly handle top-nav category & shop clicks while already on shop.html
    document.querySelectorAll('.header-cat-item[href^="shop.html"], .header-center-link[href^="shop.html"], .header-nav-strip .nav-link-pill[href^="shop.html"]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href') || '';
        const u = new URL(href, window.location.origin);
        state.category = (u.searchParams.get('category') || 'all').toLowerCase();
        state.view = (u.searchParams.get('view') || '').toLowerCase();
        state.page = 1;
        const wrap = link.closest('.header-cat-wrap');
        if (wrap) {
          wrap.classList.remove('open');
          wrap.querySelector('.js-toggle-cat-menu')?.setAttribute('aria-expanded', 'false');
        }
        applyFilters();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    function applyFilters() {
      // Update active category button & top navbar pill + title
      document.querySelectorAll('.js-shop-cat').forEach(b => {
        b.classList.toggle('active', state.view !== 'bestseller' && b.dataset.category === state.category);
      });
      syncShopURLAndHeader();

      let baseList = state.category === 'all'
        ? uniqueProducts
        : uniqueProducts.filter(p => (p.category_slugs || []).includes(state.category));

      if (state.view === 'bestseller' && state.category === 'all') {
        baseList = [...uniqueProducts]
          .filter(p => ((p.rating || 0) >= 4.9 && (p.review_count || 0) >= 20) || (p.on_sale && (p.discount_percent || 0) >= 12))
          .sort((a, b) => ((b.review_count || 0) * (b.rating || 4.5)) - ((a.review_count || 0) * (a.rating || 4.5)));
      }

      if (state.search) {
        baseList = searchProducts(state.search, baseList);
      }

      let list = baseList.filter(p => {
        if (p.price > state.maxPrice) return false;
        if (state.rating === 5 && (p.rating || 0) < 5) return false;
        return true;
      });

      if (state.sort === 'price-asc') {
        list = [...list].sort((a, b) => a.price - b.price);
      } else if (state.sort === 'price-desc') {
        list = [...list].sort((a, b) => b.price - a.price);
      } else if (state.sort === 'rating') {
        list = [...list].sort((a, b) => ((b.rating || 0) - (a.rating || 0)) || ((b.review_count || 0) - (a.review_count || 0)));
      } else if (state.sort === 'name-asc') {
        list = [...list].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'bn'));
      }

      const PAGE_SIZE = 12;
      const total = list.length;
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      state.page = Math.min(Math.max(1, state.page), totalPages);

      const pageItems = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
      const countEl = document.getElementById('shopResultCount');
      if (countEl) {
        countEl.textContent = total === 0 ? 'কোনো পণ্য পাওয়া যায়নি' : '';
      }

      shopGrid.innerHTML = pageItems.length > 0
        ? pageItems.map(renderProductCard).join('')
        : `<div style="grid-column:1/-1; text-align:center; padding:60px 20px; background:var(--bg-surface); border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
             <h3 style="color:var(--brand-forest); margin-bottom:8px;">দুঃখিত, কোনো পণ্য পাওয়া যায়নি</h3>
             <p style="color:var(--ink-muted); margin-bottom:16px;">ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।</p>
             <button type="button" id="resetShopFiltersEmpty" class="btn-primary">সব ফিল্টার মুছুন</button>
           </div>`;

      // Active filter chips
      const chipsEl = document.getElementById('shopActiveChips');
      if (chipsEl) {
        const chips = [];
        if (state.category !== 'all') {
          chips.push(`<span class="filter-chip">ক্যাটাগরি: ${CATEGORY_NAMES[state.category] || state.category} <button type="button" data-clear="category">&times;</button></span>`);
        }
        if (state.search) {
          chips.push(`<span class="filter-chip">সার্চ: "${escapeHTML(state.search)}" <button type="button" data-clear="search">&times;</button></span>`);
        }
        if (state.maxPrice < 2000) {
          chips.push(`<span class="filter-chip">সর্বোচ্চ দাম: ৳${state.maxPrice} <button type="button" data-clear="price">&times;</button></span>`);
        }
        if (state.rating === 5) {
          chips.push(`<span class="filter-chip">৫-স্টার রেটিং <button type="button" data-clear="rating">&times;</button></span>`);
        }
        chipsEl.innerHTML = chips.join('') + (chips.length ? `<button type="button" id="clearAllFiltersBtn" style="background:none; border:none; color:var(--accent-terracotta); font-weight:700; cursor:pointer; font-size:13px;">সব মুছুন</button>` : '');
      }

      // Pagination
      const paginEl = document.getElementById('shopPagination');
      if (paginEl) {
        if (totalPages <= 1) {
          paginEl.innerHTML = '';
        } else {
          let html = '';
          for (let i = 1; i <= totalPages; i++) {
            html += `<button type="button" class="page-btn ${i === state.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
          }
          paginEl.innerHTML = html;
        }
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const moreWrap = document.querySelector('.header-more-wrap.open');
        if (moreWrap) {
          moreWrap.classList.remove('open');
          moreWrap.querySelector('.js-toggle-more')?.setAttribute('aria-expanded', 'false');
        }
        const catWrap = document.querySelector('.header-cat-wrap.open');
        if (catWrap) {
          catWrap.classList.remove('open');
          catWrap.querySelector('.js-toggle-cat-menu')?.setAttribute('aria-expanded', 'false');
        }
        const qv = document.getElementById('quickViewModal');
        const om = document.getElementById('orderModal');
        if (qv?.classList.contains('open')) qv.classList.remove('open');
        if (om?.classList.contains('open')) om.classList.remove('open');
        if (document.getElementById('cartDrawer')?.classList.contains('open') || document.getElementById('mobileNavDrawer')?.classList.contains('open')) {
          closeAllDrawers();
        }
      }
    });

    document.addEventListener('click', (e) => {
      const pageBtn = e.target.closest('.page-btn[data-page]');
      if (pageBtn) {
        state.page = parseInt(pageBtn.dataset.page, 10);
        applyFilters();
        window.scrollTo({ top: 180, behavior: 'smooth' });
      }
      const clearBtn = e.target.closest('[data-clear]');
      if (clearBtn) {
        const key = clearBtn.dataset.clear;
        if (key === 'category') state.category = 'all';
        if (key === 'search') { state.search = ''; if (searchInput) searchInput.value = ''; }
        if (key === 'price') { state.maxPrice = 2000; if (priceRange) priceRange.value = 2000; if (priceLabel) priceLabel.textContent = '৳2000'; }
        if (key === 'rating') { state.rating = 0; if (ratingCheck) ratingCheck.checked = false; }
        state.page = 1;
        applyFilters();
      }
      if (e.target.id === 'clearAllFiltersBtn' || e.target.id === 'resetShopFiltersEmpty') {
        state.category = 'all';
        state.search = '';
        state.maxPrice = 2000;
        state.rating = 0;
        state.sort = 'default';
        state.page = 1;
        if (searchInput) searchInput.value = '';
        if (priceRange) priceRange.value = 2000;
        if (priceLabel) priceLabel.textContent = '৳2000';
        if (ratingCheck) ratingCheck.checked = false;
        if (sortSelect) sortSelect.value = 'default';
        applyFilters();
      }
    });

    applyFilters();
  }

  // --- Product Detail Page Logic ---
  function initProductDetailPage() {
    const pdpRoot = document.getElementById('pdpContainer');
    if (!pdpRoot) return;

    const params = new URLSearchParams(window.location.search);
    const pid = params.get('id') || '83';
    const p = findProductById(pid);
    if (!p) return;

    document.title = `${p.name} — DeshiRoots`;
    const rawImages = (p.images && p.images.length) ? p.images : [p.thumbnail];
    const images = [...new Set(rawImages.filter(Boolean))];
    const catName = (p.categories && p.categories[0]) || 'অর্গানিক';
    const catSlug = (p.category_slugs && p.category_slugs[0]) || 'all';
    syncTopNavCategory(catSlug);

    pdpRoot.innerHTML = `
      <div class="breadcrumb" style="margin-bottom:24px;">
        <a href="index.html">হোম</a> / <a href="shop.html?category=${escapeHTML(catSlug)}">${escapeHTML(catName)}</a> / <strong>${escapeHTML(p.name)}</strong>
      </div>
      <div class="pdp-grid" style="padding-top:0;">
        <div class="pdp-gallery">
          <div class="pdp-main-img">
            <img id="pdpMainImg" src="${escapeHTML(images[0])}" alt="${escapeHTML(p.name)}">
          </div>
          ${images.length > 1 ? `
            <div class="pdp-thumbs">
              ${images.map((src, i) => `
                <button type="button" class="pdp-thumb-btn ${i === 0 ? 'active' : ''}" data-src="${escapeHTML(src)}">
                  <img src="${escapeHTML(src)}" alt="${escapeHTML(p.name)}">
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div>
          <span style="display:inline-block; background:var(--brand-sage); color:var(--brand-forest); font-size:12px; font-weight:700; padding:4px 12px; border-radius:99px; margin-bottom:10px;">
            ${escapeHTML(catName)} • স্টকে আছে
          </span>
          <h1 style="font-family:var(--font-display); font-size:clamp(26px, 3vw, 36px); color:var(--brand-forest); line-height:1.25; margin-bottom:12px;">${escapeHTML(p.name)}</h1>

          <div style="display:flex; align-items:baseline; gap:12px; margin-bottom:16px;">
            <span style="font-size:30px; font-weight:800; color:var(--brand-forest);">৳${p.price}</span>
            ${p.on_sale && p.regular_price > p.price ? `<span style="font-size:18px; color:var(--ink-muted); text-decoration:line-through;">৳${p.regular_price}</span>` : ''}
            ${p.on_sale && p.discount_percent > 0 ? `<span style="background:var(--accent-terracotta); color:#fff; font-size:12px; font-weight:700; padding:3px 10px; border-radius:99px;">-${p.discount_percent}% ছাড়</span>` : ''}
          </div>

          <p style="font-size:15px; color:var(--ink-secondary); margin-bottom:22px;">${escapeHTML(p.short_description || '')}</p>

          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:20px;">
            <div class="qty-stepper">
              <button type="button" id="pdpQtyMinus" aria-label="পরিমাণ কমান">-</button>
              <input type="number" id="pdpQtyInput" aria-label="পণ্যের পরিমাণ" value="1" min="1" readonly>
              <button type="button" id="pdpQtyPlus" aria-label="পরিমাণ বাড়ান">+</button>
            </div>
            <button type="button" id="pdpAddCartBtn" class="btn-primary" style="flex:1; min-width:160px;">+ কার্টে রাখুন</button>
            <button type="button" id="pdpBuyNowBtn" class="btn-buy-now" style="flex:1; min-width:160px; padding:13px 24px; border-radius:999px; font-size:15px;">অর্ডার করুন</button>
          </div>

          <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`আসসালামু আলাইকুম, আমি "${p.name}" (৳${p.price}) পণ্যটি অর্ডার করতে চাই।`)}" target="_blank" class="btn-secondary" style="width:100%; margin-bottom:22px;">
            WhatsApp-এ সরাসরি অর্ডার করুন
          </a>

          <div style="background:var(--bg-oat); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:16px; display:grid; grid-template-columns:1fr 1fr; gap:12px; font-size:13px;">
            <div><strong>১০০% মানি-ব্যাক গ্যারান্টি</strong><br><span style="color:var(--ink-muted);">খাঁটি পণ্যের নিশ্চয়তা</span></div>
            <div><strong>ফ্রি ডেলিভারি</strong><br><span style="color:var(--ink-muted);">৳১৫০০+ অর্ডারে সারা দেশে</span></div>
          </div>
        </div>
      </div>

      <!-- Product Tabs -->
      <div style="margin-top:36px; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:28px;">
        <div class="category-tabs" style="margin-bottom:18px; border-bottom:1px solid var(--border-subtle); padding-bottom:12px;">
          <button type="button" class="tab-btn active js-pdp-tab" data-tab="desc">বিস্তারিত বিবরণ</button>
          <button type="button" class="tab-btn js-pdp-tab" data-tab="delivery">ডেলিভারি ও পেমেন্ট</button>
          <button type="button" class="tab-btn js-pdp-tab" data-tab="reviews">রিভিউ (${p.review_count || 0})</button>
        </div>
        <div id="pdpTabContent" style="white-space:pre-line; font-size:15px; color:var(--ink-secondary); line-height:1.75;">${escapeHTML(p.description || p.short_description || '')}</div>
      </div>

      <!-- Related Products -->
      <div style="margin-top:54px;">
        <h2 class="section-title" style="margin-bottom:24px;">অনুরূপ আরও পণ্য</h2>
        <div class="products-grid">
          ${uniqueProducts.filter(x => x.id !== p.id && (x.category_slugs || []).some(c => (p.category_slugs || []).includes(c))).slice(0, 4).map(renderProductCard).join('')}
        </div>
      </div>
    `;

    // Thumbnail clicks
    pdpRoot.querySelectorAll('.pdp-thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('pdpMainImg').src = btn.dataset.src;
        pdpRoot.querySelectorAll('.pdp-thumb-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Qty & Actions
    const qtyInput = document.getElementById('pdpQtyInput');
    document.getElementById('pdpQtyMinus')?.addEventListener('click', () => {
      qtyInput.value = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
    });
    document.getElementById('pdpQtyPlus')?.addEventListener('click', () => {
      qtyInput.value = (parseInt(qtyInput.value, 10) || 1) + 1;
    });
    document.getElementById('pdpAddCartBtn')?.addEventListener('click', () => {
      addToCart(p.id, parseInt(qtyInput.value, 10) || 1);
    });
    document.getElementById('pdpBuyNowBtn')?.addEventListener('click', () => {
      const qty = parseInt(qtyInput.value, 10) || 1;
      openOrderModal([{ id: p.id, name: p.name, price: p.price, thumbnail: images[0], qty }]);
    });

    // Tabs
    const tabContent = document.getElementById('pdpTabContent');
    pdpRoot.querySelectorAll('.js-pdp-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        pdpRoot.querySelectorAll('.js-pdp-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn.dataset.tab === 'desc') {
          tabContent.textContent = p.description || p.short_description || '';
        } else if (btn.dataset.tab === 'delivery') {
          tabContent.innerHTML = `<strong>ডেলিভারি তথ্য:</strong>\n• ঢাকার ভিতরে: ২৪-৪৮ ঘণ্টার মধ্যে হোম ডেলিভারি (চার্জ ৳৮০)\n• ঢাকার বাইরে: ২-৪ কার্যদিবসের মধ্যে কুরিয়ার/হোম ডেলিভারি (চার্জ ৳১৫০)\n• ৳১৫০০ বা তার বেশি অর্ডারে সারা দেশে সম্পূর্ণ ফ্রি ডেলিভারি!\n• ক্যাশ অন ডেলিভারি সুবিধা: পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করুন।`;
        } else {
          tabContent.innerHTML = `এই পণ্যের জন্য এখনো কোনো কাস্টমার রিভিউ যুক্ত করা হয়নি। আপনি অর্ডার করে ব্যবহার করার পর আপনার মূল্যবান মতামত জানাতে পারেন।`;
        }
      });
    });
  }

  // --- Cart Page Logic ---
  function renderCartPage() {
    const cartRoot = document.getElementById('cartPageRoot');
    if (!cartRoot) return;

    if (cart.length === 0) {
      cartRoot.innerHTML = `
        <div style="text-align:center; padding:64px 20px; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-lg);">
          <h2 style="font-family:var(--font-display); color:var(--brand-forest); margin-bottom:10px;">আপনার শপিং কার্টটি খালি</h2>
          <p style="color:var(--ink-muted); margin-bottom:22px;">পছন্দের খাঁটি অর্গানিক পণ্যগুলো কার্টে যোগ করুন।</p>
          <a href="shop.html" class="btn-primary">শপ এক্সপ্লোর করুন</a>
        </div>
      `;
      return;
    }

    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const isFree = subtotal >= FREE_SHIPPING_THRESHOLD;

    cartRoot.innerHTML = `
      <div class="organic-cart-grid" style="display:grid; grid-template-columns:1.7fr 1fr; gap:28px; align-items:start;">
        <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); overflow:hidden;">
          ${cart.map(item => `
            <div style="display:flex; align-items:center; gap:16px; padding:18px 20px; border-bottom:1px solid var(--border-subtle); flex-wrap:wrap;">
              <img src="${escapeHTML(item.thumbnail)}" alt="${escapeHTML(item.name)}" style="width:76px; height:76px; object-fit:cover; border-radius:var(--radius-sm); background:var(--bg-oat);">
              <div style="flex:1; min-width:160px;">
                <a href="product-detail.html?id=${item.id}" style="font-weight:700; font-size:16px; color:var(--brand-forest);">${escapeHTML(item.name)}</a>
                <div style="color:var(--ink-muted); font-size:14px;">একক মূল্য: ৳${item.price}</div>
              </div>
              <div class="qty-stepper">
                <button type="button" class="js-drawer-qty" data-id="${item.id}" data-delta="-1">-</button>
                <input type="number" value="${item.qty}" readonly>
                <button type="button" class="js-drawer-qty" data-id="${item.id}" data-delta="1">+</button>
              </div>
              <div style="font-weight:800; font-size:17px; color:var(--brand-forest); min-width:80px; text-align:right;">৳${item.price * item.qty}</div>
              <button type="button" class="js-drawer-remove" data-id="${item.id}" style="background:none; border:none; color:var(--accent-terracotta); font-size:22px; cursor:pointer;">&times;</button>
            </div>
          `).join('')}
        </div>

        <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:24px;">
          <h3 style="font-family:var(--font-display); font-size:20px; color:var(--brand-forest); margin-bottom:16px; padding-bottom:10px; border-bottom:1px solid var(--border-subtle);">কার্ট সারসংক্ষেপ</h3>
          <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
            <span>সাব-টোটাল:</span>
            <strong>৳${subtotal}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:16px; font-size:14px; color:var(--ink-muted);">
            <span>ডেলিভারি চার্জ:</span>
            <span>${isFree ? 'ফ্রি ডেলিভারি!' : 'ঢাকা ৳৮০ / বাইরে ৳১৫০'}</span>
          </div>
          <a href="checkout.html" class="btn-primary" style="width:100%;">চেকআউটে এগিয়ে যান →</a>
        </div>
      </div>
    `;
  }

  // --- Checkout Page Logic ---
  function initCheckoutPage() {
    const chkRoot = document.getElementById('checkoutPageRoot');
    if (!chkRoot) return;

    if (cart.length === 0) {
      chkRoot.innerHTML = `
        <div style="text-align:center; padding:64px 20px; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-lg);">
          <h2 style="font-family:var(--font-display); color:var(--brand-forest); margin-bottom:10px;">চেকআউটের জন্য কার্টে কোনো পণ্য নেই</h2>
          <p style="color:var(--ink-muted); margin-bottom:22px;">প্রথমে শপ থেকে পছন্দের পণ্য কার্টে যোগ করুন।</p>
          <a href="shop.html" class="btn-primary">শপে ফিরে যান</a>
        </div>
      `;
      return;
    }

    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const isFree = subtotal >= FREE_SHIPPING_THRESHOLD;
    const initDelivery = isFree ? 0 : SHIPPING_DHAKA;
    const logged = getLoggedInCustomerInfo();

    chkRoot.innerHTML = `
      <form id="checkoutPageForm" class="organic-checkout-grid" style="display:grid; grid-template-columns:1.25fr 1fr; gap:30px; align-items:start;">
        <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:26px;">
          <h2 style="font-family:var(--font-display); font-size:22px; color:var(--brand-forest); margin-bottom:14px; padding-bottom:10px; border-bottom:1px solid var(--border-subtle);">ডেলিভারি ও পেমেন্ট তথ্য</h2>
          ${logged
            ? `<div class="auth-autofill-banner"><span>লগইন করা অ্যাকাউন্ট (${escapeHTML(logged.name)}) থেকে আপনার তথ্য স্বয়ংক্রিয়ভাবে পূরণ করা হয়েছে</span></div>`
            : `<div class="guest-signin-hint"><span>অর্ডার করতে নিচের সম্পূর্ণ ঠিকানা ও তথ্য পূরণ করুন</span><a href="my-account.html" style="color:var(--brand-forest); font-weight:700; text-decoration:underline;">সাইন ইন করুন</a></div>`
          }
          <div style="margin-bottom:14px;">
            <label for="chkName" style="display:block; font-weight:700; font-size:14px; margin-bottom:5px;">আপনার পুরো নাম *</label>
            <input type="text" id="chkName" required value="${escapeHTML(logged?.name || '')}" placeholder="নাম লিখুন" style="width:100%; padding:11px 14px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;">
          </div>
          <div style="margin-bottom:14px;">
            <label for="chkPhone" style="display:block; font-weight:700; font-size:14px; margin-bottom:5px;">মোবাইল নম্বর *</label>
            <input type="tel" id="chkPhone" required value="${escapeHTML(logged?.phone || '')}" placeholder="01XXXXXXXXX" style="width:100%; padding:11px 14px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;">
          </div>
          <div style="margin-bottom:16px;">
            <label for="chkAddress" style="display:block; font-weight:700; font-size:14px; margin-bottom:5px;">সম্পূর্ণ ঠিকানা *</label>
            <textarea id="chkAddress" required rows="3" placeholder="বাসা/রোড, এলাকা, থানা, জেলা" style="width:100%; padding:11px 14px; border:1.5px solid var(--border-subtle); border-radius:var(--radius-sm); outline:none;">${escapeHTML(logged?.address || '')}</textarea>
          </div>
          <div style="margin-bottom:18px;">
            <label style="display:block; font-weight:700; font-size:14px; margin-bottom:8px;">ডেলিভারি এলাকা *</label>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <label style="border:1.5px solid var(--brand-forest); background:var(--brand-sage); padding:12px; border-radius:var(--radius-sm); cursor:pointer; display:flex; align-items:center; gap:8px;">
                <input type="radio" name="chk_delivery" value="dhaka" checked>
                <span><strong>ঢাকার ভিতরে</strong> (৳৮০)</span>
              </label>
              <label style="border:1.5px solid var(--border-subtle); padding:12px; border-radius:var(--radius-sm); cursor:pointer; display:flex; align-items:center; gap:8px;">
                <input type="radio" name="chk_delivery" value="outside">
                <span><strong>ঢাকার বাইরে</strong> (৳১৫০)</span>
              </label>
            </div>
          </div>
          <div>
            <label style="display:block; font-weight:700; font-size:14px;">পেমেন্ট মাধ্যম নির্বাচন করুন *</label>
            <div id="chkPaymentRoot"></div>
          </div>
        </div>

        <div style="background:var(--bg-surface); border:1.5px solid var(--border-strong); border-radius:var(--radius-md); padding:26px;">
          <h3 style="font-family:var(--font-display); font-size:20px; color:var(--brand-forest); margin-bottom:16px; padding-bottom:10px; border-bottom:1px solid var(--border-subtle);">আপনার অর্ডার</h3>
          <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
            ${cart.map(i => `
              <div style="display:flex; justify-content:space-between; font-size:14px;">
                <span>${escapeHTML(i.name)} &times; <strong>${i.qty}</strong></span>
                <strong>৳${i.price * i.qty}</strong>
              </div>
            `).join('')}
          </div>
          <div style="border-top:1px dashed var(--border-strong); padding-top:12px; display:flex; justify-content:space-between; margin-bottom:8px;">
            <span>সাব-টোটাল:</span>
            <strong>৳${subtotal}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
            <span>ডেলিভারি চার্জ:</span>
            <strong id="chkDeliveryText">৳${initDelivery}</strong>
          </div>
          <div style="border-top:2px solid var(--brand-forest); padding-top:12px; display:flex; justify-content:space-between; font-size:19px; font-weight:800; color:var(--brand-forest); margin-bottom:18px;">
            <span>সর্বমোট:</span>
            <span id="chkGrandTotal">৳${subtotal + initDelivery}</span>
          </div>
          <button type="submit" class="btn-primary" style="width:100%; padding:14px; font-size:16px;">অর্ডার কনফার্ম করুন</button>
        </div>
      </form>
    `;

    renderPaymentSelector(document.getElementById('chkPaymentRoot'), 'chk');

    chkRoot.querySelectorAll('input[name="chk_delivery"]').forEach(r => {
      r.addEventListener('change', () => {
        const del = isFree ? 0 : (r.value === 'outside' ? SHIPPING_OUTSIDE : SHIPPING_DHAKA);
        document.getElementById('chkDeliveryText').textContent = `৳${del}`;
        document.getElementById('chkGrandTotal').textContent = `৳${subtotal + del}`;
      });
    });

    document.getElementById('checkoutPageForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const rec = completeOrder(
        document.getElementById('chkName').value.trim(),
        document.getElementById('chkPhone').value.trim(),
        document.getElementById('chkAddress').value.trim(),
        document.querySelector('input[name="chk_delivery"]:checked')?.value || 'dhaka',
        [...cart],
        true,
        readPaymentValues('chk')
      );
      chkRoot.innerHTML = `
        <div style="text-align:center; padding:56px 24px; background:var(--bg-surface); border:1.5px solid var(--brand-forest); border-radius:var(--radius-lg); max-width:620px; margin:0 auto;">
          <h2 style="font-family:var(--font-display); color:var(--brand-forest); margin-bottom:10px;">ধন্যবাদ, ${escapeHTML(rec.customer.name)}!</h2>
          <p style="font-size:16px; margin-bottom:8px;">আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে।</p>
          <p style="font-weight:700; color:var(--accent-terracotta); margin-bottom:20px;">অর্ডার আইডি: ${rec.orderId} • মোট: ৳${rec.grandTotal} • ${escapeHTML(rec.payment.label)}</p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <a href="my-account.html" class="btn-primary">আমার অর্ডার দেখুন</a>
            <a href="shop.html" class="btn-secondary">আরও শপ করুন</a>
          </div>
        </div>
      `;
    });
  }

  // --- My Account Page Logic ---
  function initAccountPage() {
    const ordersRoot = document.getElementById('accountOrdersRoot');
    if (!ordersRoot) return;

    const statsEl = document.getElementById('accountStatsGrid');
    const searchEl = document.getElementById('accountOrderSearch');
    const profForm = document.getElementById('accountProfileForm');

    const renderStats = () => {
      if (!statsEl) return;
      const totalSpent = orders.filter(o => o.status !== 'বাতিল').reduce((s, o) => s + (Number(o.grandTotal) || 0), 0);
      const latestStatus = orders[0]?.status || 'কোনো অর্ডার নেই';
      statsEl.innerHTML = `
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">মোট অর্ডার</div>
          <div class="admin-kpi-value">${toBengaliDigits(orders.length)}টি</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">মোট কেনাকাটা</div>
          <div class="admin-kpi-value" style="color:var(--accent-terracotta);">৳${totalSpent}</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">সর্বশেষ অবস্থা</div>
          <div class="admin-kpi-value" style="font-size:18px; line-height:1.4;">${escapeHTML(latestStatus)}</div>
        </div>
      `;
    };

    const renderOrdersList = () => {
      const q = (searchEl?.value || '').trim().toLowerCase();
      const filtered = q
        ? orders.filter(o => `${o.orderId} ${o.customer?.phone || ''} ${o.customer?.name || ''}`.toLowerCase().includes(q))
        : orders;

      if (filtered.length === 0) {
        ordersRoot.innerHTML = q
          ? `<p style="color:var(--ink-muted);">"${escapeHTML(q)}" মিলিয়ে কোনো অর্ডার পাওয়া যায়নি।</p>`
          : `<p style="color:var(--ink-muted);">আপনার কোনো সাম্প্রতিক অর্ডার নেই। <a href="shop.html" style="color:var(--brand-forest); font-weight:700; text-decoration:underline;">শপ করুন</a></p>`;
        return;
      }

      ordersRoot.innerHTML = filtered.map(o => `
        <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:18px; margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:10px; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
            <div>
              <strong style="color:var(--brand-forest); font-size:16px;">${escapeHTML(o.orderId)}</strong>
              <span style="font-size:13px; color:var(--ink-muted); margin-left:10px;">${escapeHTML(o.date)}</span>
            </div>
            <span style="background:var(--brand-sage); color:var(--brand-forest); font-size:12px; font-weight:700; padding:4px 12px; border-radius:99px;">${escapeHTML(o.status)}</span>
          </div>
          <div style="font-size:14px; color:var(--ink-secondary); margin-bottom:10px;">
            ${o.items.map(i => `${escapeHTML(i.name)} (&times;${i.qty})`).join(', ')}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:15px;">
            <strong>সর্বমোট: <span style="color:var(--brand-forest);">৳${o.grandTotal}</span></strong>
            <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`আসসালামু আলাইকুম, আমি আমার অর্ডার ${o.orderId} সম্পর্কে জানতে চাই।`)}" target="_blank" style="color:var(--accent-terracotta); font-weight:700; font-size:13px;">WhatsApp সাপোর্ট →</a>
          </div>
        </div>
      `).join('');
    };

    if (profForm) {
      try {
        const prof = JSON.parse(localStorage.getItem('deshiroots_profile') || '{}');
        if (prof.name) document.getElementById('accProfName').value = prof.name;
        if (prof.phone) document.getElementById('accProfPhone').value = prof.phone;
        if (prof.address) document.getElementById('accProfAddress').value = prof.address;
      } catch {}

      profForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const prof = {
          name: document.getElementById('accProfName').value.trim(),
          phone: document.getElementById('accProfPhone').value.trim(),
          address: document.getElementById('accProfAddress').value.trim()
        };
        localStorage.setItem('deshiroots_profile', JSON.stringify(prof));
        showToast('আপনার ডেলিভারি প্রোফাইল সংরক্ষণ করা হয়েছে!');
      });
    }

    searchEl?.addEventListener('input', renderOrdersList);
    renderStats();
    renderOrdersList();
  }

  // --- Global Events ---
  function bindGlobalEvents() {
    function syncHeaderSticky() {
      document.querySelector('.site-header')?.classList.toggle('scrolled', window.scrollY > 10);
    }
    window.addEventListener('scroll', syncHeaderSticky, { passive: true });
    syncHeaderSticky();

    // Header live search (Bengali, English & Banglish)
    const searchInput = document.getElementById('headerSearchInput');
    const searchDropdown = document.getElementById('headerSearchDropdown');
    const searchForm = document.getElementById('headerSearchForm');

    if (searchInput && searchDropdown) {
      const urlSearch = new URLSearchParams(window.location.search).get('search');
      if (urlSearch && !searchInput.value) searchInput.value = urlSearch;

      const renderLiveDropdown = () => {
        const q = searchInput.value.trim();
        if (q.length < 1) {
          searchDropdown.style.display = 'none';
          return;
        }
        const allMatches = searchProducts(q, uniqueProducts);
        const matches = allMatches.slice(0, 6);

        searchDropdown.innerHTML = matches.length === 0
          ? `<div style="padding:16px; text-align:center; color:var(--ink-muted); font-size:14px;">"${escapeHTML(q)}" পাওয়া যায়নি (বাংলা, English বা Banglish-এ চেষ্টা করুন)</div>`
          : matches.map(p => `
              <a href="product-detail.html?id=${p.id}" style="display:flex; align-items:center; gap:12px; padding:10px 14px; border-bottom:1px solid var(--border-subtle);">
                <img src="${escapeHTML(p.thumbnail)}" alt="${escapeHTML(p.name)}" style="width:42px; height:42px; object-fit:cover; border-radius:8px; background:var(--bg-oat);">
                <div style="flex:1; min-width:0;">
                  <div style="font-weight:700; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(p.name)}</div>
                  <div style="font-size:12px; color:var(--ink-muted);">${escapeHTML((p.categories && p.categories[0]) || '')} • <strong style="color:var(--brand-forest);">৳${p.price}</strong></div>
                </div>
              </a>
            `).join('') + `<a href="shop.html?search=${encodeURIComponent(q)}" style="display:block; text-align:center; padding:10px; background:var(--bg-oat); color:var(--brand-forest); font-weight:700; font-size:13px;">সকল ফলাফল দেখুন (${toBengaliDigits(allMatches.length)}টি) →</a>`;
        searchDropdown.style.display = 'block';
      };

      searchInput.addEventListener('input', renderLiveDropdown);
      searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim().length >= 1) renderLiveDropdown();
      });
    }

    searchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput?.value.trim();
      if (!q) {
        searchInput?.focus();
        showToast('খুঁজতে পণ্যের নাম লিখুন (যেমন: ঘি, Honey, Modhu)');
        return;
      }
      window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
    });

    document.getElementById('mobileSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('mobileSearchInput')?.value.trim();
      if (q) window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const moreWrap = document.querySelector('.header-more-wrap.open');
        if (moreWrap) {
          moreWrap.classList.remove('open');
          moreWrap.querySelector('.js-toggle-more')?.setAttribute('aria-expanded', 'false');
        }
        const catWrap = document.querySelector('.header-cat-wrap.open');
        if (catWrap) {
          catWrap.classList.remove('open');
          catWrap.querySelector('.js-toggle-cat-menu')?.setAttribute('aria-expanded', 'false');
        }
        const qv = document.getElementById('quickViewModal');
        const om = document.getElementById('orderModal');
        if (qv?.classList.contains('open')) qv.classList.remove('open');
        if (om?.classList.contains('open')) om.classList.remove('open');
        if (document.getElementById('cartDrawer')?.classList.contains('open') || document.getElementById('mobileNavDrawer')?.classList.contains('open')) {
          closeAllDrawers();
        }
      }
    });

    document.addEventListener('click', (e) => {
      const catBtn = e.target.closest('.js-toggle-cat-menu');
      if (catBtn) {
        e.preventDefault();
        const wrap = catBtn.closest('.header-cat-wrap');
        const isOpen = wrap.classList.toggle('open');
        catBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        return;
      }
      if (!e.target.closest('.header-cat-wrap')) {
        document.querySelectorAll('.header-cat-wrap.open').forEach(w => {
          w.classList.remove('open');
          w.querySelector('.js-toggle-cat-menu')?.setAttribute('aria-expanded', 'false');
        });
      }
      const moreBtn = e.target.closest('.js-toggle-more');
      if (moreBtn) {
        e.preventDefault();
        const wrap = moreBtn.closest('.header-more-wrap');
        const isOpen = wrap.classList.toggle('open');
        moreBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        return;
      }
      if (!e.target.closest('.header-more-wrap')) {
        document.querySelectorAll('.header-more-wrap.open').forEach(w => {
          w.classList.remove('open');
          w.querySelector('.js-toggle-more')?.setAttribute('aria-expanded', 'false');
        });
      }
      if (!e.target.closest('.header-search') && searchDropdown) {
        searchDropdown.style.display = 'none';
      }

      const addBtn = e.target.closest('.js-add-cart, .js-qv-add');
      if (addBtn) {
        e.preventDefault();
        addToCart(addBtn.dataset.id, 1);
        document.getElementById('quickViewModal')?.classList.remove('open');
        return;
      }

      const buyBtn = e.target.closest('.js-buy-now, .js-qv-buy');
      if (buyBtn) {
        e.preventDefault();
        const p = findProductById(buyBtn.dataset.id);
        document.getElementById('quickViewModal')?.classList.remove('open');
        if (p) openOrderModal([{ id: p.id, name: p.name, price: p.price, thumbnail: p.thumbnail, qty: 1 }]);
        return;
      }

      const qvBtn = e.target.closest('.js-quick-view');
      if (qvBtn) {
        e.preventDefault();
        openQuickView(qvBtn.dataset.id);
        return;
      }

      if (e.target.closest('.js-open-cart')) {
        e.preventDefault();
        openCartDrawer();
        return;
      }

      if (e.target.closest('.js-open-mobile-nav')) {
        e.preventDefault();
        document.getElementById('mobileNavDrawer')?.classList.add('open');
        document.getElementById('drawerBackdrop')?.classList.add('open');
        return;
      }

      if (e.target.closest('.js-open-mobile-search')) {
        e.preventDefault();
        document.getElementById('mobileNavDrawer')?.classList.add('open');
        document.getElementById('drawerBackdrop')?.classList.add('open');
        setTimeout(() => document.getElementById('mobileSearchInput')?.focus(), 200);
        return;
      }

      if (e.target.id === 'drawerBackdrop' || e.target.id === 'closeCartDrawerBtn' || e.target.id === 'closeMobileNavBtn') {
        closeAllDrawers();
        return;
      }

      if (e.target.id === 'closeQuickViewBtn' || e.target.id === 'quickViewModal') {
        document.getElementById('quickViewModal')?.classList.remove('open');
        return;
      }

      if (e.target.id === 'closeOrderModalBtn' || e.target.id === 'orderModal') {
        document.getElementById('orderModal')?.classList.remove('open');
        return;
      }

      if (e.target.id === 'drawerCheckoutBtn') {
        closeAllDrawers();
        openOrderModal(null);
        return;
      }

      const qtyBtn = e.target.closest('.js-drawer-qty');
      if (qtyBtn) {
        updateCartQty(qtyBtn.dataset.id, parseInt(qtyBtn.dataset.delta, 10));
        return;
      }

      const remBtn = e.target.closest('.js-drawer-remove');
      if (remBtn) {
        removeFromCart(remBtn.dataset.id);
        return;
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target.name === 'modal_delivery') {
        recalcOrderModalTotal();
      }
    });

    document.getElementById('codOrderForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeOrderItems) return;
      const shouldClear = activeOrderItems.length === cart.length && JSON.stringify(activeOrderItems) === JSON.stringify(cart);
      const rec = completeOrder(
        document.getElementById('modalCustName').value.trim(),
        document.getElementById('modalCustPhone').value.trim(),
        document.getElementById('modalCustAddress').value.trim(),
        document.querySelector('input[name="modal_delivery"]:checked')?.value || 'dhaka',
        activeOrderItems,
        shouldClear,
        readPaymentValues('modal')
      );
      document.getElementById('orderModal')?.classList.remove('open');
      if (document.getElementById('cartPageRoot')) renderCartPage();
    });
  }

  window.DeshiRootsApp = {
    getProducts: () => uniqueProducts,
    getOrders: () => orders,
    saveOrders: (nextOrders) => {
      orders = Array.isArray(nextOrders) ? nextOrders : [];
      localStorage.setItem('organic_orders', JSON.stringify(orders));
    },
    getCustomProducts: () => {
      try { return JSON.parse(localStorage.getItem('deshiroots_custom_products') || '[]'); } catch { return []; }
    },
    saveCustomProducts: (list) => {
      localStorage.setItem('deshiroots_custom_products', JSON.stringify(list || []));
      initCatalog();
    },
    getProductOverrides: () => {
      try { return JSON.parse(localStorage.getItem('deshiroots_product_overrides') || '{}'); } catch { return {}; }
    },
    saveProductOverrides: (map) => {
      localStorage.setItem('deshiroots_product_overrides', JSON.stringify(map || {}));
      initCatalog();
    },
    getSettings: getShopSettings,
    saveSettings: (s) => {
      localStorage.setItem('deshiroots_settings', JSON.stringify(s || {}));
      initCatalog();
    },
    resetAdminStore: () => {
      localStorage.removeItem('deshiroots_custom_products');
      localStorage.removeItem('deshiroots_product_overrides');
      localStorage.removeItem('deshiroots_settings');
      initCatalog();
    },
    searchProducts: (q, list) => searchProducts(q, list),
    refreshCatalog: initCatalog,
    CATEGORY_NAMES,
    toBengaliDigits,
    escapeHTML,
    showToast
  };

  document.addEventListener('DOMContentLoaded', () => {
    initCatalog();
    updateDynamicCategoryCounts();
    injectModalsAndDrawers();
    updateCartUI();
    bindGlobalEvents();
    initHomePage();
    initShopPage();
    initProductDetailPage();
    renderCartPage();
    initCheckoutPage();
    initAccountPage();
  });
})();
