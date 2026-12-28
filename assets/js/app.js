/**
 * DeshiRoots — Botanical Editorial E-Commerce Engine
 * Clean, offline-first, zero-404 interactive engine for all 6 pages.
 */
(function () {
  'use strict';

  const DEFAULT_SETTINGS = { dhakaCharge: 80, outsideCharge: 150, freeThreshold: 1500 };

  const DEFAULT_SITE_CONFIG = {
    brand: {
      hotline: '01963118484',
      whatsapp: '8801963118484',
      email: 'hmhameem84@gmail.com',
      address: 'হাউজ ২৪, রোড ৭, ধানমন্ডি, ঢাকা-১২০৯',
      hours: 'প্রতিদিন সকাল ৯:০০ – রাত ১০:০০ টা',
      footerDesc: 'আমাদের লক্ষ্য প্রতিটি পরিবারের কাছে প্রকৃতির বিশুদ্ধ, রাসায়নিকমুক্ত ও পুষ্টিকর খাদ্যপণ্য পৌঁছে দেওয়া।'
    },
    payment: {
      bkash: '01963118484',
      nagad: '01963118484',
      rocket: '01963118484-8',
      upay: '01963118484',
      bankInfo: 'Dutch-Bangla Bank • A/C Name: DeshiRoots • A/C: 115-110-0048291 (Dhanmondi Branch)'
    },
    announcement: {
      enabled: false,
      text: '৳১৫০০+ অর্ডারে সারা দেশে সম্পূর্ণ ফ্রি হোম ডেলিভারি!'
    },
    homepage: {
      promoBanner: {
        visible: true,
        image: 'assets/images/home-promo-banner.jpg',
        href: 'shop.html',
        alt: 'DeshiRoots — খাঁটি স্বাদে সুস্থ পরিবার'
      },
      dealsSection: {
        visible: true,
        eyebrow: 'বিশেষ মূল্য ছাড়',
        title: 'চলমান ডিসকাউন্ট অফার'
      },
      heroSlides: [
        {
          image: 'assets/images/hero-podium-trio.jpg?v=6',
          alt: 'DeshiRoots বিশুদ্ধ ঘি, কালমি খেজুর ও কাজু বাদাম',
          side: 'সুস্থতার স্পর্শ',
          customHeadline: '',
          ctaText: 'কালেকশন দেখুন →',
          ctaHref: 'shop.html',
          links: [
            { href: 'shop.html?category=ghee', title: 'বিশুদ্ধ গাওয়া ঘি দেখুন' },
            { href: 'shop.html?category=dates', title: 'অর্গানিক কালমি খেজুর দেখুন' },
            { href: 'shop.html?category=nuts', title: 'প্রিমিয়াম কাজু বাদাম দেখুন' }
          ]
        },
        {
          image: 'assets/images/hero-podium-slide2.jpg?v=6',
          alt: 'DeshiRoots সরিষার তেল, খাঁটি মধু ও মোরিঙ্গা চা',
          side: 'প্রশান্তির সকাল',
          customHeadline: '',
          ctaText: 'কালেকশন দেখুন →',
          ctaHref: 'shop.html',
          links: [
            { href: 'shop.html?category=honey', title: 'খাঁটি মধু দেখুন' },
            { href: 'shop.html?category=oil', title: 'প্রাকৃতিক তেল দেখুন' },
            { href: 'shop.html?category=herbs', title: 'ভেষজ ও হারবাল চা দেখুন' }
          ]
        },
        {
          image: 'assets/images/hero-podium-bag.jpg?v=4',
          alt: 'DeshiRoots ক্রাফট ব্যাগে বিশুদ্ধ ঘি, সরিষার তেল, মধু, কাজু বাদাম, আজওয়া খেজুর ও হারবাল চা',
          side: 'নিরাপদ ঘরের খাবার',
          customHeadline: '',
          ctaText: 'কালেকশন দেখুন →',
          ctaHref: 'shop.html',
          links: [
            { href: 'shop.html?category=ghee', title: 'বিশুদ্ধ ঘি ও সরিষার তেল দেখুন' },
            { href: 'shop.html?category=honey', title: 'খাঁটি মধু ও আজওয়া খেজুর দেখুন' },
            { href: 'shop.html?category=nuts', title: 'কাজু বাদাম ও হারবাল চা দেখুন' }
          ]
        }
      ]
    }
  };

  function getSiteConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem('deshiroots_site_config') || '{}');
      const hp = saved.homepage || {};
      const defaultSlides = DEFAULT_SITE_CONFIG.homepage.heroSlides;
      const savedSlides = Array.isArray(hp.heroSlides) && hp.heroSlides.length ? hp.heroSlides : defaultSlides;
      return {
        brand: { ...DEFAULT_SITE_CONFIG.brand, ...(saved.brand || {}) },
        payment: { ...DEFAULT_SITE_CONFIG.payment, ...(saved.payment || {}) },
        announcement: { ...DEFAULT_SITE_CONFIG.announcement, ...(saved.announcement || {}) },
        homepage: {
          promoBanner: { ...DEFAULT_SITE_CONFIG.homepage.promoBanner, ...(hp.promoBanner || {}) },
          dealsSection: { ...DEFAULT_SITE_CONFIG.homepage.dealsSection, ...(hp.dealsSection || {}) },
          heroSlides: defaultSlides.map((def, idx) => {
            const s = savedSlides[idx] || {};
            return {
              ...def,
              ...s,
              links: Array.isArray(s.links) && s.links.length === 3 ? s.links : def.links
            };
          })
        }
      };
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG));
    }
  }

  function sanitizeUrl(url, fallback = 'assets/images/1-3-1.webp') {
    const raw = String(url || '').trim();
    if (!raw) return fallback;
    if (/^(javascript|vbscript|data):/i.test(raw)) return fallback;
    if (/^https?:\/\//i.test(raw) || /^[a-z0-9_./?=&%-]+$/i.test(raw)) return raw;
    return fallback;
  }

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
  let WHATSAPP_NUMBER = getSiteConfig().brand.whatsapp || '8801963118484';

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
    const img = sanitizeUrl(p.thumbnail || (p.images && p.images[0]) || 'assets/images/1-3-1.webp');
    const pid = encodeURIComponent(p.id);
    const pidEsc = escapeHTML(p.id);
    const catSlug = (p.category_slugs && p.category_slugs[0]) || 'all';
    const inStock = p.in_stock !== false;
    const discountBadge = !inStock
      ? `<span class="badge-discount" style="background:#525C54;">স্টক শেষ</span>`
      : (p.on_sale && p.discount_percent > 0 ? `<span class="badge-discount">-${p.discount_percent}%</span>` : '');
    const regularHtml = p.on_sale && p.regular_price > p.price
      ? `<span class="price-regular">৳${p.regular_price}</span>`
      : '';

    return `
      <article class="product-card" data-id="${pidEsc}" data-category="${escapeHTML(catSlug)}">
        <div class="product-thumb-wrap">
          ${discountBadge}
          <button type="button" class="btn-quick-view js-quick-view" data-id="${pidEsc}" title="দ্রুত দেখুন" aria-label="দ্রুত দেখুন">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <a href="product-detail.html?id=${pid}" aria-label="${escapeHTML(p.name)} বিস্তারিত দেখুন">
            <img src="${escapeHTML(img)}" alt="${escapeHTML(p.name)}" loading="lazy">
          </a>
        </div>
        <div class="product-body">
          <h3 class="product-title">
            <a href="product-detail.html?id=${pid}">${escapeHTML(p.name)}</a>
          </h3>
          <div class="product-price-row">
            <span class="price-current">৳${p.price}</span>
            ${regularHtml}
          </div>
          <div class="product-actions">
            ${inStock ? `
              <button type="button" class="btn-add-cart js-add-cart" data-id="${pidEsc}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span>কার্টে রাখুন</span></button>
              <button type="button" class="btn-buy-now js-buy-now" data-id="${pidEsc}">অর্ডার করুন</button>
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
          <li><a href="shop.html?category=herbs" style="display:block; padding:8px 10px; border-radius:8px;">ভেষজ পণ্য</a></li>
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
        <div class="modal-box" style="max-width:740px; max-height:92vh; overflow-y:auto; overscroll-behavior:contain;">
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
        <img src="${escapeHTML(sanitizeUrl(item.thumbnail))}" alt="${escapeHTML(item.name)}" style="width:62px; height:62px; object-fit:cover; border-radius:8px; background:var(--bg-oat);">
        <div style="flex:1; min-width:0;">
          <div style="font-weight:700; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(item.name)}</div>
          <div style="font-size:13px; color:var(--brand-forest); font-weight:700; margin:2px 0 6px;">৳${item.price} &times; ${item.qty} = ৳${item.price * item.qty}</div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="js-drawer-qty" data-id="${escapeHTML(item.id)}" data-delta="-1" aria-label="পরিমাণ কমান" style="width:36px; height:36px; border-radius:6px; border:1px solid var(--border-subtle); background:var(--bg-oat); cursor:pointer; font-weight:700;">-</button>
            <span style="font-size:13px; font-weight:700;">${item.qty}</span>
            <button type="button" class="js-drawer-qty" data-id="${escapeHTML(item.id)}" data-delta="1" aria-label="পরিমাণ বাড়ান" style="width:36px; height:36px; border-radius:6px; border:1px solid var(--border-subtle); background:var(--bg-oat); cursor:pointer; font-weight:700;">+</button>
          </div>
        </div>
        <button type="button" class="js-drawer-remove" data-id="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.name)} সরান" style="background:none; border:none; color:var(--accent-terracotta); font-size:20px; width:44px; height:44px; cursor:pointer; padding:4px;" title="মুছুন"><span aria-hidden="true">&times;</span></button>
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
    const img = sanitizeUrl(p.thumbnail || (p.images && p.images[0]) || 'assets/images/1-3-1.webp');
    const pidEsc = escapeHTML(p.id);
    const pidUrl = encodeURIComponent(p.id);

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1.15fr; gap:24px; align-items:center;" class="quickview-responsive">
        <div style="background:var(--bg-oat); border-radius:var(--radius-md); overflow:hidden; aspect-ratio:1/1;">
          <img src="${escapeHTML(img)}" alt="${escapeHTML(p.name)}" style="width:100%; height:100%; object-fit:cover;">
        </div>
        <div>
          <h2 style="font-family:var(--font-display); font-size:22px; color:var(--brand-forest); margin-bottom:10px;">${escapeHTML(p.name)}</h2>
          <div style="display:flex; align-items:baseline; gap:10px; margin-bottom:12px;">
            <span style="font-size:24px; font-weight:800; color:var(--brand-forest);">৳${p.price}</span>
            ${p.on_sale && p.regular_price > p.price ? `<span style="text-decoration:line-through; color:var(--ink-muted);">৳${p.regular_price}</span>` : ''}
          </div>
          <p style="font-size:14px; color:var(--ink-secondary); margin-bottom:18px;">${escapeHTML(p.short_description || '')}</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-primary js-qv-add" data-id="${pidEsc}" style="padding:10px 20px; font-size:14px;">+ কার্টে রাখুন</button>
            <button type="button" class="btn-buy-now js-qv-buy" data-id="${pidEsc}" style="padding:10px 20px; font-size:14px; border-radius:var(--radius-pill);">অর্ডার করুন</button>
            <a href="product-detail.html?id=${pidUrl}" class="btn-secondary" style="padding:10px 18px; font-size:14px;">বিস্তারিত</a>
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

  function getPaymentMeta() {
    const pay = getSiteConfig().payment;
    return {
      cod: { label: 'ক্যাশ অন ডেলিভারি', info: 'পণ্য হাতে পেয়ে যাচাই করে ডেলিভারিম্যানকে নগদ মূল্য পরিশোধ করুন।' },
      bkash: { label: 'বিকাশ (bKash)', info: `বিকাশ মার্চেন্ট/পার্সোনাল নম্বর: ${pay.bkash} (Send Money / Payment করে নিচে তথ্য দিন)`, numLabel: 'আপনার বিকাশ নম্বর *', numPlaceholder: '01XXXXXXXXX', trxLabel: 'বিকাশ TrxID *', trxPlaceholder: 'যেমন: BGH7X92K1' },
      nagad: { label: 'নগদ (Nagad)', info: `নগদ নম্বর: ${pay.nagad} (Send Money / Payment করে নিচে তথ্য দিন)`, numLabel: 'আপনার নগদ নম্বর *', numPlaceholder: '01XXXXXXXXX', trxLabel: 'নগদ TrxID *', trxPlaceholder: 'যেমন: 72H8K91P' },
      rocket: { label: 'রকেট (Rocket)', info: `রকেট নম্বর: ${pay.rocket} (Send Money করে নিচে তথ্য দিন)`, numLabel: 'আপনার রকেট নম্বর *', numPlaceholder: '01XXXXXXXXXX', trxLabel: 'রকেট TrxID *', trxPlaceholder: 'যেমন: RKT49201A' },
      upay: { label: 'উপায় (Upay)', info: `উপায় নম্বর: ${pay.upay} (Send Money করে নিচে তথ্য দিন)`, numLabel: 'আপনার উপায় নম্বর *', numPlaceholder: '01XXXXXXXXX', trxLabel: 'উপায় TrxID *', trxPlaceholder: 'যেমন: UPY83102B' },
      bank: { label: 'ব্যাংক অ্যাকাউন্ট', info: pay.bankInfo, numLabel: 'ব্যাংক অ্যাকাউন্ট / নাম *', numPlaceholder: 'অ্যাকাউন্ট নম্বর বা প্রেরকের নাম', trxLabel: 'রেফারেন্স / Trx নম্বর *', trxPlaceholder: 'যেমন: DBBL-89421' }
    };
  }

  function lockPageScroll() {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  function unlockPageScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  function closeOrderModal() {
    const om = document.getElementById('orderModal');
    if (om) om.classList.remove('open');
    unlockPageScroll();
  }

  function renderPaymentSelector(containerEl, prefix) {
    if (!containerEl) return;
    const radioName = `${prefix}_payment`;
    containerEl.innerHTML = `
      <div class="pay-methods-stack">
        <label class="pay-option-card pay-option-cod-row">
          <input type="radio" name="${radioName}" value="cod" checked>
          <span class="pay-option-badge-cod">COD</span>
          <span>ক্যাশ অন ডেলিভারি</span>
        </label>
        <div class="pay-methods-row">
          <label class="pay-option-card pay-option-logo-only" title="বিকাশ (bKash)" aria-label="বিকাশ">
            <input type="radio" name="${radioName}" value="bkash">
            <img src="assets/images/pay-bkash.svg" alt="bKash" class="pay-option-logo">
          </label>
          <label class="pay-option-card pay-option-logo-only" title="নগদ (Nagad)" aria-label="নগদ">
            <input type="radio" name="${radioName}" value="nagad">
            <img src="assets/images/pay-nagad.svg" alt="Nagad" class="pay-option-logo">
          </label>
          <label class="pay-option-card pay-option-logo-only" title="রকেট (Rocket)" aria-label="রকেট">
            <input type="radio" name="${radioName}" value="rocket">
            <img src="assets/images/pay-rocket.png" alt="Rocket" class="pay-option-logo">
          </label>
          <label class="pay-option-card pay-option-logo-only" title="উপায় (Upay)" aria-label="উপায়">
            <input type="radio" name="${radioName}" value="upay">
            <img src="assets/images/pay-upay.png" alt="Upay" class="pay-option-logo">
          </label>
          <label class="pay-option-card pay-option-logo-only" title="ব্যাংক অ্যাকাউন্ট" aria-label="ব্যাংক অ্যাকাউন্ট">
            <input type="radio" name="${radioName}" value="bank">
            <img src="assets/images/pay-bank.png" alt="Bank" class="pay-option-logo">
          </label>
        </div>
      </div>
      <div id="${prefix}PayDetails" class="pay-details-panel">
        <div id="${prefix}PayInfo" class="pay-details-info">${escapeHTML(getPaymentMeta().cod.info)}</div>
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
        const metaMap = getPaymentMeta();
        const meta = metaMap[radio.value] || metaMap.cod;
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
    const metaMap = getPaymentMeta();
    const meta = metaMap[method] || metaMap.cod;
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

    const formEl = document.getElementById('codOrderForm');
    const successEl = document.getElementById('orderModalSuccess');
    if (formEl) formEl.style.display = 'block';
    if (successEl) successEl.remove();

    recalcOrderModalTotal();
    modal.classList.add('open');
    lockPageScroll();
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

    const waNum = getSiteConfig().brand.whatsapp || WHATSAPP_NUMBER;
    record.waUrl = `https://wa.me/${encodeURIComponent(waNum)}?text=${encodeURIComponent(waText)}`;
    showToast(`অর্ডার ${orderId} সফলভাবে সম্পন্ন হয়েছে!`);
    return record;
  }

  function isValidOrderPhone(raw) {
    const digits = normalizeBengaliDigits(raw || '').replace(/[^\d]/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  // --- Homepage Logic ---
  function initHomePage() {
    const categoryRowsRoot = document.getElementById('homeCategoryRows');
    const showcaseGrid = document.getElementById('homeShowcaseGrid');
    if (!categoryRowsRoot && !showcaseGrid) return;

    // Hero Carousel (3 distinct Terracotta Studio slides)
    const siteHp = getSiteConfig().homepage;
    const slides = document.querySelectorAll('.hero-carousel-slide');
    const dots = document.querySelectorAll('.js-hero-dot');
    const heroEyebrow = document.getElementById('heroEyebrow');
    const heroTitle = document.getElementById('heroTitle');
    const heroSideVertical = document.getElementById('heroSideVertical');
    const heroSubtitle = document.getElementById('heroSubtitle');
    const heroHotspots = document.getElementById('heroHotspots');
    const heroPrimaryCta = document.getElementById('heroPrimaryCta');

    // Apply live hero slide images if configured
    slides.forEach((imgEl, i) => {
      const cfgSlide = siteHp.heroSlides[i];
      if (cfgSlide && cfgSlide.image) {
        imgEl.src = sanitizeUrl(cfgSlide.image, imgEl.getAttribute('src'));
        if (cfgSlide.alt) imgEl.alt = cfgSlide.alt;
      }
    });

    // Apply live Promo Banner config
    const promoLink = document.querySelector('.home-promo-banner-link');
    const promoSection = promoLink?.closest('.section-block');
    if (promoSection && siteHp.promoBanner) {
      promoSection.style.display = siteHp.promoBanner.visible === false ? 'none' : '';
      if (promoLink) {
        promoLink.href = sanitizeUrl(siteHp.promoBanner.href, 'shop.html');
        const promoImg = promoLink.querySelector('img');
        if (promoImg) {
          promoImg.src = sanitizeUrl(siteHp.promoBanner.image, 'assets/images/home-promo-banner.jpg');
          if (siteHp.promoBanner.alt) promoImg.alt = siteHp.promoBanner.alt;
        }
      }
    }

    // Apply live Deals Section config
    const dealsSectionEl = document.getElementById('deals-section');
    if (dealsSectionEl && siteHp.dealsSection) {
      dealsSectionEl.style.display = siteHp.dealsSection.visible === false ? 'none' : '';
      const eyEl = dealsSectionEl.querySelector('.section-eyebrow');
      const tiEl = dealsSectionEl.querySelector('.section-title');
      if (eyEl && siteHp.dealsSection.eyebrow) eyEl.textContent = siteHp.dealsSection.eyebrow;
      if (tiEl && siteHp.dealsSection.title) tiEl.textContent = siteHp.dealsSection.title;
    }

    const swishSvg = `<svg class="art-swish" viewBox="0 0 360 36" fill="none" aria-hidden="true"><path d="M12 18C78 32 162 6 264 16C302 20 336 14 350 6" stroke="#9B3B18" stroke-width="5" stroke-linecap="round"/><circle cx="336" cy="24" r="5" fill="#B37412"/><circle cx="352" cy="18" r="3.8" fill="#1B3B2B"/></svg>`;

    const DEFAULT_TITLES = [
      `<span class="art-line art-top"><span class="f-bold w-md c-forest">শুদ্ধ</span> <span class="f-callig w-md c-clay">খাবারের</span> <span class="f-bold w-sm c-amber">স্বাদে</span></span><span class="art-line art-mid"><span class="f-bold w-lg c-clay">সুন্দর</span> <span class="f-callig w-md c-forest">হোক</span></span><span class="art-line art-bot"><span class="f-bold w-sm c-amber">প্রতিদিনের</span> <span class="f-callig w-lg c-forest brush-ul">আয়োজন</span></span>${swishSvg}`,
      `<span class="art-line art-top"><span class="f-bold w-lg c-forest">রান্নায়</span> <span class="f-callig w-md c-amber">ফিরে</span></span><span class="art-line art-mid"><span class="f-bold w-md c-clay">আসুক</span> <span class="f-callig w-lg c-forest">স্বাদের</span></span><span class="art-line art-bot"><span class="f-callig w-xl c-clay brush-ul">পূর্ণতা</span></span>${swishSvg}`,
      `<span class="art-line art-top"><span class="f-bold w-md c-forest">মুহূর্তগুলোও</span></span><span class="art-line art-mid"><span class="f-bold w-md c-amber">হয়ে</span> <span class="f-callig w-lg c-clay">উঠুক</span></span><span class="art-line art-bot"><span class="f-callig w-xl c-forest brush-ul">অসাধারণ</span></span>${swishSvg}`
    ];

    const HERO_SLIDES_DATA = siteHp.heroSlides.map((s, idx) => {
      const customHeadline = (s.customHeadline || '').trim();
      const titleHtml = customHeadline
        ? `<span class="art-line art-top"><span class="f-bold w-lg c-forest">${escapeHTML(customHeadline)}</span></span>${swishSvg}`
        : DEFAULT_TITLES[idx] || DEFAULT_TITLES[0];
      return {
        title: titleHtml,
        side: s.side || '',
        ctaText: s.ctaText || 'কালেকশন দেখুন →',
        ctaHref: sanitizeUrl(s.ctaHref, 'shop.html'),
        links: Array.isArray(s.links) ? s.links : []
      };
    });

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
        if (heroEyebrow && data.eyebrow) heroEyebrow.textContent = data.eyebrow;
        if (heroTitle) heroTitle.innerHTML = data.title;
        if (heroSideVertical && data.side) heroSideVertical.textContent = data.side;
        if (heroSubtitle && data.subtitle) heroSubtitle.textContent = data.subtitle;
        if (heroPrimaryCta) {
          heroPrimaryCta.textContent = data.ctaText;
          heroPrimaryCta.href = data.ctaHref;
        }
        if (heroHotspots) {
          heroHotspots.innerHTML = data.links.map(l =>
            `<a href="${escapeHTML(sanitizeUrl(l.href, 'shop.html'))}" class="pedestal-hotspot" title="${escapeHTML(l.title)}" aria-label="${escapeHTML(l.title)}"></a>`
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

    setSlide(0);
    startAutoPlay();

    // Serial Category Rows (1 category per 4-card horizontal row + View All button below 4th card)
    const HOME_CATEGORY_ORDER = ['ghee', 'oil', 'honey', 'dates', 'nuts', 'herbs', 'spices', 'wellness'];
    const HOME_CATEGORY_TITLES = {
      ghee: ['বিশুদ্ধ', 'ঘি'],
      oil: ['ঘানিভাঙা', 'তেল'],
      honey: ['প্রাকৃতিক', 'মধু'],
      dates: ['প্রিমিয়াম', 'খেজুর'],
      nuts: ['বাছাইকৃত', 'বাদাম'],
      herbs: ['টাটকা', 'ভেষজ'],
      spices: ['সুবাসিত', 'মসলা'],
      wellness: ['স্বাস্থ্যকর', 'সুস্থতা']
    };
    if (categoryRowsRoot) {
      categoryRowsRoot.innerHTML = HOME_CATEGORY_ORDER.map((catSlug, rowIdx) => {
        const allInCat = uniqueProducts.filter(p => (p.category_slugs || []).includes(catSlug));
        if (allInCat.length === 0) return '';
        const dir = rowIdx % 2 === 0 ? 'rtl' : 'ltr';
        let trackItems = [...allInCat];
        while (trackItems.length < 6) {
          trackItems = trackItems.concat(allInCat);
        }
        const [adj, noun] = HOME_CATEGORY_TITLES[catSlug] || ['', CATEGORY_NAMES[catSlug] || catSlug];
        const headingText = adj ? `${adj} ${noun}` : noun;
        return `
          <div class="category-row-block" data-category="${catSlug}" data-carousel-dir="${dir}">
            <div class="category-row-header">
              <div class="category-row-title-wrap">
                <h3 class="category-row-title">${adj ? `<span class="cat-adj">${escapeHTML(adj)}</span> ` : ''}${escapeHTML(noun)}</h3>
              </div>
            </div>
            <div class="home-carousel-viewport">
              <div class="home-carousel-track" data-row-cat="${catSlug}">
                ${trackItems.map(renderProductCard).join('')}
              </div>
            </div>
            <div class="category-row-footer">
              <a href="shop.html?category=${catSlug}" class="section-link category-row-viewall" aria-label="${escapeHTML(headingText)} সবগুলো দেখুন">সবগুলো দেখুন →</a>
            </div>
          </div>
        `;
      }).join('');

      // Staggered 2s Alternating Right-to-Left & Left-to-Right Track Carousel (no fade/hiding, never simultaneous)
      if (Array.isArray(window.__homeCatCarouselTimers)) {
        window.__homeCatCarouselTimers.forEach(t => { clearTimeout(t); clearInterval(t); });
      }
      window.__homeCatCarouselTimers = [];

      const slideCategoryRow = (block) => {
        const dir = block.dataset.carouselDir;
        const track = block.querySelector('.home-carousel-track');
        if (!track || track.children.length < 5) return;

        const firstCard = track.firstElementChild;
        const gap = parseFloat(getComputedStyle(track).gap) || 16;
        const stepPx = firstCard.getBoundingClientRect().width + gap;

        if (dir === 'rtl') {
          track.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
          track.style.transform = `translateX(-${stepPx}px)`;
          setTimeout(() => {
            track.style.transition = 'none';
            track.appendChild(track.firstElementChild);
            track.style.transform = 'translateX(0)';
          }, 670);
        } else {
          track.style.transition = 'none';
          track.insertBefore(track.lastElementChild, track.firstElementChild);
          track.style.transform = `translateX(-${stepPx}px)`;
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              track.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
              track.style.transform = 'translateX(0)';
            });
          });
        }
      };

      document.querySelectorAll('.category-row-block[data-carousel-dir]').forEach((block, idx) => {
        const startDelay = 750 + idx * 750;
        const initTimer = setTimeout(() => {
          slideCategoryRow(block);
          const intervalTimer = setInterval(() => slideCategoryRow(block), 2000);
          window.__homeCatCarouselTimers.push(intervalTimer);
        }, startDelay);
        window.__homeCatCarouselTimers.push(initTimer);
      });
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

      const PAGE_SIZE = state.category === 'all' ? 12 : 6;
      const total = list.length;
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      state.page = Math.min(Math.max(1, state.page), totalPages);

      const pageItems = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
      const countEl = document.getElementById('shopResultCount');
      if (countEl) {
        countEl.textContent = total === 0 ? 'কোনো পণ্য পাওয়া যায়নি' : '';
      }

      shopGrid.innerHTML = pageItems.length > 0
        ? renderSculptedBentoGrid(pageItems, 'shop')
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
          chips.push(`<span class="filter-chip">ক্যাটাগরি: ${escapeHTML(CATEGORY_NAMES[state.category] || state.category)} <button type="button" data-clear="category">&times;</button></span>`);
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
    const images = [...new Set(rawImages.filter(Boolean).map(src => sanitizeUrl(src)))];
    if (images.length === 0) images.push('assets/images/1-3-1.webp');
    const catName = (p.categories && p.categories[0]) || 'অর্গানিক';
    const catSlug = (p.category_slugs && p.category_slugs[0]) || 'all';
    syncTopNavCategory(catSlug);
    const liveWa = encodeURIComponent(getSiteConfig().brand.whatsapp || WHATSAPP_NUMBER);
    const approvedReviewsCount = (() => {
      try {
        const all = JSON.parse(localStorage.getItem('deshiroots_reviews') || '[]');
        return all.filter(r => String(r.productId) === String(p.id) && r.approved !== false).length;
      } catch { return 0; }
    })();

    pdpRoot.innerHTML = `
      <div class="pdp-grid" style="padding-top:8px;">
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

          <a href="https://wa.me/${liveWa}?text=${encodeURIComponent(`আসসালামু আলাইকুম, আমি "${p.name}" (৳${p.price}) পণ্যটি অর্ডার করতে চাই।`)}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="width:100%; margin-bottom:22px; gap:8px;">
            <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#25D366"/><path fill="#FFFFFF" d="M23.5 8.4A10.5 10.5 0 0 0 6.9 21.1L5.4 26.6l5.6-1.5a10.5 10.5 0 0 0 5 .3 10.5 10.5 0 0 0 7.5-17Zm-7.5 16a8.7 8.7 0 0 1-4.4-1.2l-.3-.2-3.3.9.9-3.2-.2-.3a8.7 8.7 0 1 1 7.3 4Zm4.8-6.5c-.3-.1-1.6-.8-1.8-.9-.3-.1-.4-.1-.6.1s-.7.9-.9 1.1c-.1.2-.3.2-.6.1a7.2 7.2 0 0 1-2.1-1.3 8 8 0 0 1-1.5-1.8c-.1-.3 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5s0-.3 0-.5c-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3a3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.2.1-1.3-.1-.1-.2-.2-.5-.3Z"/></svg>
            WhatsApp-এ সরাসরি অর্ডার করুন
          </a>

          <div class="pdp-trust-seals" style="display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px; padding:11px 16px; border-radius:10px; background:#1B2420; color:#F7F5EE; border:1px solid rgba(255,255,255,0.12); box-shadow:0 3px 10px rgba(0,0,0,0.08); font-size:13.5px; font-weight:600; letter-spacing:0.01em;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8FD1A6" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
              <span>১০০% খাঁটি ও ভেজালমুক্ত পণ্য</span>
            </div>
            <div style="display:flex; align-items:center; gap:12px; padding:11px 16px; border-radius:10px; background:#24211E; color:#F7F5EE; border:1px solid rgba(255,255,255,0.12); box-shadow:0 3px 10px rgba(0,0,0,0.08); font-size:13.5px; font-weight:600; letter-spacing:0.01em;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F0B36E" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="m9 12 2 2 4-4"/></svg>
              <span>১০০% মানি-ব্যাক গ্যারান্টি</span>
            </div>
            <div style="display:flex; align-items:center; gap:12px; padding:11px 16px; border-radius:10px; background:#1E2529; color:#F7F5EE; border:1px solid rgba(255,255,255,0.12); box-shadow:0 3px 10px rgba(0,0,0,0.08); font-size:13.5px; font-weight:600; letter-spacing:0.01em;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#93C5FD" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
              <span>৳${toBengaliDigits(FREE_SHIPPING_THRESHOLD)}+ অর্ডারে সারা দেশে ফ্রি হোম ডেলিভারি</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Product Tabs -->
      <div style="margin-top:36px; background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:28px;">
        <div class="category-tabs" style="margin-bottom:18px; border-bottom:1px solid var(--border-subtle); padding-bottom:12px;">
          <button type="button" class="tab-btn active js-pdp-tab" data-tab="desc">বিস্তারিত বিবরণ</button>
          <button type="button" class="tab-btn js-pdp-tab" data-tab="delivery">ডেলিভারি ও পেমেন্ট</button>
          <button type="button" class="tab-btn js-pdp-tab" data-tab="reviews">রিভিউ (${toBengaliDigits((p.review_count || 0) + approvedReviewsCount)})</button>
        </div>
        <div id="pdpTabContent" style="white-space:pre-line; font-size:15px; color:var(--ink-secondary); line-height:1.75;">${escapeHTML(p.description || p.short_description || '')}</div>
      </div>

      <!-- Related Products -->
      <div style="margin-top:54px;">
        <h2 class="section-title" style="margin-bottom:24px;">অনুরূপ আরও পণ্য</h2>
        <div class="products-grid sculpt-bento-grid">
          ${(() => {
            const catRelated = uniqueProducts.filter(x => x.id !== p.id && (x.category_slugs || []).some(c => (p.category_slugs || []).includes(c)));
            const rest = uniqueProducts.filter(x => x.id !== p.id && !catRelated.includes(x));
            return renderSculptedBentoGrid([...catRelated, ...rest].slice(0, 6), 'rel');
          })()}
        </div>
      </div>
    `;

    // Thumbnail clicks
    pdpRoot.querySelectorAll('.pdp-thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('pdpMainImg').src = sanitizeUrl(btn.dataset.src);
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
    function getProductReviews() {
      try {
        const all = JSON.parse(localStorage.getItem('deshiroots_reviews') || '[]');
        return all.filter(r => String(r.productId) === String(p.id) && r.approved !== false);
      } catch {
        return [];
      }
    }
    function renderPdpReviewsTab() {
      const revs = getProductReviews();
      const listHtml = revs.length
        ? revs.map(r => `
            <div style="padding:12px 14px; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-oat); margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong style="color:var(--brand-forest);">${escapeHTML(r.name)}</strong>
                <span style="color:var(--accent-honey); font-weight:700;">${'★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)))}</span>
              </div>
              <p style="margin:0; font-size:14px; color:var(--ink-secondary);">${escapeHTML(r.comment)}</p>
            </div>
          `).join('')
        : `<p style="color:var(--ink-muted); margin-bottom:16px;">এই পণ্যের জন্য এখনো কোনো কাস্টমার রিভিউ যুক্ত করা হয়নি।</p>`;
      tabContent.innerHTML = `
        <div>${listHtml}</div>
        <form id="pdpReviewForm" style="margin-top:16px; padding-top:16px; border-top:1px solid var(--border-subtle); display:grid; gap:10px; max-width:480px;">
          <strong style="color:var(--brand-forest);">আপনার রিভিউ দিন</strong>
          <input type="text" id="pdpRevName" required placeholder="আপনার নাম" class="admin-input">
          <select id="pdpRevRating" class="admin-input">
            <option value="5">★★★★★ (৫ স্টার)</option>
            <option value="4">★★★★☆ (৪ স্টার)</option>
            <option value="3">★★★☆☆ (৩ স্টার)</option>
          </select>
          <textarea id="pdpRevComment" rows="2" required placeholder="পণ্যটি সম্পর্কে আপনার মতামত লিখুন..." class="admin-input"></textarea>
          <button type="submit" class="btn-primary" style="justify-self:start; padding:9px 18px; font-size:13.5px;">রিভিউ জমা দিন</button>
        </form>
      `;
      document.getElementById('pdpReviewForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        let all = [];
        try { all = JSON.parse(localStorage.getItem('deshiroots_reviews') || '[]'); } catch { all = []; }
        all.unshift({
          id: 'REV-' + Date.now(),
          productId: p.id,
          productName: p.name,
          name: document.getElementById('pdpRevName').value.trim(),
          rating: Number(document.getElementById('pdpRevRating').value) || 5,
          comment: document.getElementById('pdpRevComment').value.trim(),
          approved: true,
          date: new Date().toISOString()
        });
        localStorage.setItem('deshiroots_reviews', JSON.stringify(all));
        const revTabBtn = pdpRoot.querySelector('.js-pdp-tab[data-tab="reviews"]');
        if (revTabBtn) revTabBtn.textContent = `রিভিউ (${toBengaliDigits((p.review_count || 0) + getProductReviews().length)})`;
        showToast('ধন্যবাদ! আপনার রিভিউ যোগ করা হয়েছে।');
        renderPdpReviewsTab();
      });
    }

    pdpRoot.querySelectorAll('.js-pdp-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        pdpRoot.querySelectorAll('.js-pdp-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn.dataset.tab === 'desc') {
          tabContent.textContent = p.description || p.short_description || '';
        } else if (btn.dataset.tab === 'delivery') {
          tabContent.innerHTML = `<strong>ডেলিভারি তথ্য:</strong>\n• ঢাকার ভিতরে: ২৪-৪৮ ঘণ্টার মধ্যে হোম ডেলিভারি (চার্জ ৳${toBengaliDigits(SHIPPING_DHAKA)})\n• ঢাকার বাইরে: ২-৪ কার্যদিবসের মধ্যে কুরিয়ার/হোম ডেলিভারি (চার্জ ৳${toBengaliDigits(SHIPPING_OUTSIDE)})\n• ৳${toBengaliDigits(FREE_SHIPPING_THRESHOLD)} বা তার বেশি অর্ডারে সারা দেশে সম্পূর্ণ ফ্রি ডেলিভারি!\n• ক্যাশ অন ডেলিভারি সুবিধা: পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করুন।`;
        } else {
          renderPdpReviewsTab();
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
              <img src="${escapeHTML(sanitizeUrl(item.thumbnail))}" alt="${escapeHTML(item.name)}" style="width:76px; height:76px; object-fit:cover; border-radius:var(--radius-sm); background:var(--bg-oat);">
              <div style="flex:1; min-width:160px;">
                <a href="product-detail.html?id=${encodeURIComponent(item.id)}" style="font-weight:700; font-size:16px; color:var(--brand-forest);">${escapeHTML(item.name)}</a>
                <div style="color:var(--ink-muted); font-size:14px;">একক মূল্য: ৳${item.price}</div>
              </div>
              <div class="qty-stepper">
                <button type="button" class="js-drawer-qty" data-id="${escapeHTML(item.id)}" data-delta="-1">-</button>
                <input type="number" value="${item.qty}" readonly>
                <button type="button" class="js-drawer-qty" data-id="${escapeHTML(item.id)}" data-delta="1">+</button>
              </div>
              <div style="font-weight:800; font-size:17px; color:var(--brand-forest); min-width:80px; text-align:right;">৳${item.price * item.qty}</div>
              <button type="button" class="js-drawer-remove" data-id="${escapeHTML(item.id)}" style="background:none; border:none; color:var(--accent-terracotta); font-size:22px; cursor:pointer;">&times;</button>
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
            <span>${isFree ? 'ফ্রি ডেলিভারি!' : `ঢাকা ৳${toBengaliDigits(SHIPPING_DHAKA)} / বাইরে ৳${toBengaliDigits(SHIPPING_OUTSIDE)}`}</span>
          </div>
          <a href="checkout.html" class="btn-primary" style="width:100%;">চেকআউটে এগিয়ে যান →</a>
        </div>
      </div>
    `;
  }

  const SCULPT_SLOTS = [
    { x: 0.0, y: 0.01, w: 262.56, h: 314.31, d: 'M 225.43 314.17 L 12.38 314.31 L 9.38 313.42 L 6.38 311.93 L 3.14 308.69 L 0.89 304.19 L 0.61 302.69 L 0.14 301.94 L 0.00 300.44 L 0.01 13.87 L 0.89 10.87 L 2.39 7.87 L 4.13 5.94 L 4.70 4.87 L 7.88 2.38 L 9.38 1.64 L 14.63 0.00 L 208.18 0.00 L 214.18 1.64 L 217.18 3.75 L 220.42 7.12 L 221.16 8.62 L 222.80 13.87 L 222.81 192.41 L 222.95 193.91 L 223.55 195.41 L 223.56 198.42 L 224.16 199.92 L 224.31 202.17 L 224.91 203.67 L 225.20 205.92 L 227.16 211.17 L 227.45 212.67 L 230.91 219.42 L 231.21 220.92 L 232.42 222.42 L 233.45 224.67 L 237.95 231.42 L 240.44 234.11 L 241.94 236.30 L 249.87 244.18 L 251.26 244.93 L 253.94 247.41 L 259.94 251.36 L 262.42 256.18 L 262.56 256.93 L 262.42 262.18 L 260.93 265.18 L 259.19 267.75 L 256.19 270.87 L 255.44 272.25 L 253.19 274.62 L 252.44 276.00 L 250.70 277.93 L 248.92 280.94 L 247.19 282.87 L 245.45 285.44 L 243.67 289.19 L 242.45 290.69 L 235.69 304.19 L 234.95 305.69 L 234.66 307.19 L 232.93 309.76 L 231.00 311.69 L 227.68 313.42 L 226.18 313.71 Z' },
    { x: 242.32, y: 0.0, w: 271.55, h: 267.05, d: 'M 260.68 266.92 L 259.93 267.05 L 258.43 266.46 L 255.43 266.17 L 251.68 263.92 L 241.93 254.32 L 240.11 253.19 L 236.68 249.81 L 234.86 248.69 L 231.74 245.68 L 230.36 244.93 L 225.42 240.95 L 216.42 234.95 L 212.67 233.17 L 211.17 231.95 L 199.17 225.95 L 197.67 225.66 L 193.92 223.70 L 190.16 222.66 L 187.91 221.45 L 186.41 221.16 L 181.16 219.20 L 178.91 218.91 L 175.91 217.70 L 173.66 217.41 L 170.66 216.20 L 167.66 215.91 L 166.91 215.45 L 164.66 215.16 L 163.16 214.56 L 159.41 214.54 L 157.91 213.95 L 154.16 213.79 L 151.90 213.06 L 145.90 213.04 L 143.65 212.31 L 127.15 212.31 L 124.90 213.04 L 118.90 213.06 L 116.65 213.79 L 113.65 213.81 L 111.39 214.54 L 108.39 214.56 L 106.14 215.29 L 103.14 215.45 L 102.39 215.91 L 100.14 216.20 L 99.39 216.66 L 97.14 216.95 L 96.39 217.41 L 94.14 217.70 L 91.14 218.91 L 88.89 219.20 L 83.64 221.16 L 82.14 221.45 L 78.39 223.41 L 74.64 224.45 L 59.63 231.95 L 58.13 233.17 L 54.38 234.95 L 52.45 236.68 L 49.88 238.42 L 46.88 239.91 L 43.88 240.20 L 42.38 240.80 L 40.88 240.80 L 39.38 240.20 L 36.38 239.91 L 30.37 236.92 L 25.87 233.92 L 23.62 231.95 L 22.56 231.43 L 19.44 228.43 L 17.62 227.30 L 14.25 223.93 L 11.86 220.18 L 10.12 218.25 L 8.38 215.68 L 3.89 206.68 L 3.60 205.17 L 2.39 202.17 L 2.10 199.92 L 1.64 199.17 L 1.35 196.17 L 0.75 194.67 L 0.73 191.67 L 0.00 189.42 L 0.00 14.63 L 1.64 9.38 L 2.38 7.88 L 4.87 4.50 L 7.87 2.39 L 10.87 0.89 L 13.12 0.61 L 14.62 0.01 L 256.18 0.00 L 257.68 0.14 L 258.43 0.61 L 260.68 0.89 L 261.43 1.36 L 262.93 1.65 L 265.50 3.38 L 267.81 5.63 L 270.67 10.88 L 270.95 13.88 L 271.55 15.38 L 271.55 256.19 L 270.67 259.19 L 269.17 262.19 L 268.18 263.31 L 263.68 266.17 L 261.43 266.46 Z' },
    { x: 533.38, y: 0.01, w: 222.81, h: 314.31, d: 'M 211.18 314.17 L 12.38 314.31 L 9.38 313.42 L 5.63 311.18 L 4.13 309.76 L 2.40 307.19 L 2.11 305.69 L 0.89 303.44 L 0.61 301.94 L 0.14 301.19 L 0.00 299.69 L 0.01 14.62 L 0.61 13.12 L 0.89 10.87 L 3.14 6.37 L 5.31 4.12 L 7.88 2.38 L 10.88 0.89 L 13.13 0.60 L 14.63 0.00 L 208.93 0.00 L 210.43 0.60 L 212.68 0.89 L 215.68 2.38 L 217.61 4.12 L 218.68 4.70 L 220.42 7.12 L 222.66 11.62 L 222.81 13.12 L 222.80 301.19 L 221.16 306.44 L 219.05 309.44 L 216.43 311.93 L 213.43 313.42 L 211.93 313.71 Z' },
    { x: 776.45, y: 0.0, w: 222.8, h: 688.66, d: 'M 211.17 688.52 L 12.37 688.66 L 9.37 687.77 L 7.87 687.03 L 3.75 683.79 L 0.89 678.54 L 0.60 677.04 L 0.14 676.29 L 0.00 13.13 L 0.89 10.13 L 3.00 6.38 L 6.37 3.14 L 10.87 0.89 L 15.37 0.00 L 208.92 0.01 L 214.17 1.64 L 215.99 2.63 L 219.42 6.06 L 221.90 10.13 L 222.80 14.63 L 222.79 675.54 L 221.90 678.54 L 219.04 683.79 L 214.92 687.03 Z' },
    { x: 242.31, y: 231.81, w: 271.57, h: 456.85, d: 'M 259.19 456.71 L 12.38 456.85 L 7.13 454.46 L 3.75 451.23 L 3.15 450.48 L 2.86 448.98 L 0.89 445.23 L 0.74 442.22 L 0.14 440.72 L 0.00 439.22 L 0.75 435.47 L 0.74 433.97 L 0.14 432.47 L 0.00 430.97 L 0.14 428.72 L 0.74 427.22 L 0.74 404.72 L 0.14 403.22 L 0.00 400.96 L 0.14 399.46 L 0.60 398.71 L 0.34 397.21 L 0.74 395.71 L 0.75 394.21 L 0.61 391.96 L 0.01 390.46 L 0.00 328.20 L 0.14 325.95 L 0.74 324.45 L 0.75 273.43 L 0.34 271.18 L 0.74 269.68 L 0.75 265.93 L 0.61 263.68 L 0.01 262.18 L 0.14 260.68 L 0.73 259.18 L 0.14 257.68 L 0.00 256.18 L 0.00 128.65 L 0.14 127.15 L 0.74 125.65 L 0.76 119.65 L 1.49 117.40 L 1.51 114.39 L 2.24 112.14 L 2.39 109.14 L 2.86 108.39 L 3.01 106.14 L 3.61 104.64 L 3.89 101.64 L 5.11 98.64 L 5.40 96.39 L 6.61 94.14 L 6.90 91.89 L 7.36 91.14 L 7.65 89.64 L 8.86 87.39 L 9.15 85.89 L 10.36 83.64 L 10.65 82.14 L 17.39 68.63 L 18.62 67.13 L 21.90 61.13 L 25.13 56.31 L 26.63 54.70 L 29.63 50.31 L 32.63 47.20 L 33.38 45.81 L 43.14 36.00 L 44.95 34.88 L 48.39 31.50 L 50.20 30.37 L 52.57 28.12 L 56.21 25.87 L 58.89 23.39 L 61.14 22.36 L 64.89 19.64 L 67.14 18.61 L 68.64 17.39 L 80.65 11.39 L 82.15 11.10 L 88.15 8.39 L 89.65 8.10 L 97.15 5.39 L 99.40 5.10 L 100.15 4.64 L 102.40 4.35 L 103.15 3.89 L 105.40 3.60 L 106.15 3.14 L 108.40 2.85 L 109.15 2.39 L 112.15 2.10 L 113.65 1.50 L 117.40 1.48 L 119.65 0.75 L 124.91 0.73 L 127.16 0.00 L 144.41 0.00 L 146.66 0.73 L 151.91 0.75 L 154.16 1.48 L 157.91 1.50 L 160.17 2.23 L 163.17 2.39 L 163.92 2.85 L 169.17 3.89 L 172.17 5.10 L 174.42 5.39 L 181.92 8.10 L 183.42 8.39 L 185.67 9.60 L 187.17 9.89 L 189.42 11.10 L 190.92 11.39 L 202.93 17.39 L 206.68 20.11 L 208.93 21.14 L 215.68 25.64 L 220.61 29.62 L 222.00 30.37 L 226.18 34.50 L 228.43 36.00 L 234.81 42.38 L 235.93 44.19 L 240.81 49.13 L 241.94 50.95 L 244.19 53.31 L 246.20 56.63 L 247.94 58.56 L 249.67 61.13 L 250.70 63.38 L 253.42 67.13 L 256.70 73.88 L 257.92 75.39 L 260.17 79.89 L 261.21 83.64 L 263.17 87.39 L 263.46 88.89 L 265.42 94.14 L 266.46 99.39 L 267.67 102.39 L 267.96 104.64 L 268.42 105.39 L 268.71 107.64 L 269.17 108.39 L 269.33 111.39 L 270.06 113.64 L 270.08 117.40 L 270.81 119.65 L 270.83 127.90 L 271.56 130.15 L 271.57 442.22 L 270.67 446.73 L 269.18 449.73 L 267.61 451.98 L 266.37 452.73 L 263.69 455.21 L 259.94 456.25 Z' },
    { x: 0.0, y: 334.59, w: 222.81, h: 433.59, d: 'M 121.16 433.45 L 102.40 433.59 L 100.15 432.86 L 96.40 432.84 L 94.15 432.11 L 91.15 432.09 L 89.65 431.49 L 87.40 431.20 L 86.65 430.74 L 83.65 430.45 L 80.65 429.24 L 78.39 428.95 L 70.89 426.24 L 69.39 425.95 L 64.14 423.24 L 62.64 422.95 L 58.14 420.70 L 56.64 419.48 L 54.39 418.45 L 52.89 417.23 L 50.64 416.20 L 46.14 413.20 L 44.20 411.47 L 42.82 410.72 L 40.45 408.47 L 39.07 407.72 L 35.63 404.34 L 33.82 403.22 L 31.51 400.96 L 28.51 397.96 L 27.38 396.15 L 24.38 393.03 L 22.13 389.39 L 19.64 386.71 L 15.14 379.96 L 8.40 366.46 L 8.11 364.96 L 6.90 362.71 L 5.11 356.70 L 4.64 355.95 L 4.36 354.45 L 3.89 353.70 L 3.61 351.45 L 3.14 350.70 L 2.86 347.70 L 2.39 346.95 L 2.11 343.95 L 1.64 343.20 L 1.36 340.20 L 0.76 338.70 L 0.74 334.95 L 0.14 333.45 L 0.00 331.95 L 0.01 13.87 L 0.89 10.87 L 2.39 7.87 L 5.31 4.12 L 9.38 1.64 L 10.88 1.35 L 13.88 0.14 L 208.93 0.00 L 211.93 0.89 L 217.18 3.75 L 219.67 6.37 L 221.91 10.87 L 222.20 12.37 L 222.66 13.12 L 222.81 332.70 L 222.66 334.20 L 222.06 335.70 L 222.05 338.70 L 221.45 340.20 L 221.30 343.20 L 220.70 344.70 L 220.41 347.70 L 219.95 348.45 L 219.66 350.70 L 216.95 358.20 L 216.66 360.45 L 216.20 361.20 L 215.91 362.71 L 214.70 364.96 L 214.41 366.46 L 209.16 376.96 L 207.94 378.46 L 206.91 380.71 L 202.41 387.46 L 200.44 389.71 L 198.42 393.03 L 192.05 399.46 L 190.92 401.28 L 188.67 402.84 L 184.49 406.97 L 183.10 407.72 L 176.99 412.97 L 174.42 414.23 L 172.17 416.20 L 168.42 417.98 L 164.67 420.70 L 160.16 422.95 L 158.66 423.24 L 156.41 424.45 L 154.91 424.74 L 148.91 427.45 L 147.41 427.74 L 146.66 428.20 L 144.41 428.49 L 141.41 429.70 L 139.16 429.99 L 136.16 431.20 L 133.16 431.49 L 131.66 432.09 L 128.66 432.11 L 126.41 432.84 L 122.66 432.86 Z' },
    { x: 533.38, y: 334.59, w: 223.56, h: 433.59, d: 'M 118.90 433.45 L 103.90 433.59 L 101.65 432.86 L 97.15 432.84 L 94.90 432.11 L 90.40 431.95 L 89.65 431.49 L 84.40 430.45 L 81.40 429.24 L 76.14 428.20 L 75.39 427.74 L 73.89 427.45 L 71.64 426.24 L 70.14 425.95 L 67.89 424.74 L 66.39 424.45 L 64.14 423.24 L 62.64 422.95 L 59.64 421.46 L 58.14 420.23 L 52.14 416.95 L 45.39 412.45 L 43.45 410.72 L 42.07 409.97 L 39.70 407.72 L 38.32 406.97 L 36.38 405.09 L 26.26 394.96 L 25.13 393.15 L 22.88 390.78 L 22.13 389.39 L 20.39 387.46 L 17.39 382.96 L 16.36 380.71 L 15.14 379.21 L 14.11 376.96 L 12.89 375.46 L 9.15 367.96 L 8.86 366.46 L 7.65 364.21 L 6.61 360.45 L 5.39 358.20 L 5.11 356.70 L 4.64 355.95 L 4.36 353.70 L 3.14 350.70 L 2.86 347.70 L 2.26 346.20 L 2.11 343.20 L 1.64 342.45 L 1.36 339.45 L 0.76 337.95 L 0.74 332.70 L 0.14 331.20 L 0.00 329.70 L 0.01 13.87 L 0.89 10.87 L 3.75 5.62 L 7.13 2.38 L 13.13 0.14 L 208.93 0.00 L 211.93 0.89 L 217.18 3.75 L 219.43 6.05 L 221.17 8.62 L 222.66 12.37 L 222.81 138.40 L 223.56 142.15 L 222.81 145.90 L 222.81 228.42 L 223.21 230.67 L 222.81 232.92 L 223.40 235.92 L 222.95 236.67 L 222.81 238.17 L 222.81 334.95 L 222.66 336.45 L 222.06 337.95 L 221.91 340.95 L 221.45 341.70 L 221.16 344.70 L 220.56 346.20 L 220.41 348.45 L 219.95 349.20 L 219.66 352.20 L 216.20 361.96 L 215.91 363.46 L 211.70 371.71 L 211.41 373.21 L 210.19 374.71 L 208.41 378.46 L 207.19 379.96 L 206.16 382.21 L 201.66 388.96 L 199.92 390.89 L 198.80 392.71 L 192.42 399.15 L 190.92 401.34 L 189.42 402.70 L 188.35 403.22 L 184.49 406.97 L 183.10 407.72 L 179.99 410.72 L 170.67 416.95 L 168.42 417.98 L 166.92 419.20 L 157.91 423.70 L 156.41 423.99 L 152.66 425.95 L 151.16 426.24 L 148.91 427.45 L 146.66 427.74 L 141.41 429.70 L 139.16 429.99 L 138.41 430.45 L 136.16 430.74 L 135.41 431.20 L 132.41 431.49 L 130.91 432.09 L 127.91 432.11 L 125.66 432.84 L 120.41 432.86 Z' },
    { x: 0.0, y: 708.18, w: 513.87, h: 315.07, d: 'M 501.50 314.92 L 13.88 315.07 L 9.38 314.17 L 4.88 311.18 L 3.38 309.76 L 0.89 304.94 L 0.01 301.94 L 0.00 50.63 L 0.14 49.13 L 1.64 45.38 L 4.13 42.20 L 6.38 40.65 L 9.38 39.76 L 16.13 39.90 L 19.13 41.39 L 21.06 43.13 L 22.45 43.88 L 27.38 48.75 L 29.20 49.88 L 31.57 52.13 L 34.88 54.14 L 37.13 56.12 L 41.64 59.12 L 43.89 60.15 L 45.39 61.37 L 52.14 64.65 L 53.64 65.87 L 55.14 66.62 L 56.64 67.36 L 58.14 67.65 L 61.89 69.62 L 63.39 69.90 L 65.64 71.12 L 67.14 71.40 L 72.39 73.37 L 74.64 73.65 L 77.64 74.87 L 79.89 75.15 L 80.65 75.62 L 82.90 75.90 L 83.65 76.37 L 86.65 76.65 L 87.40 77.12 L 90.40 77.40 L 91.90 78.00 L 96.40 78.02 L 98.65 78.75 L 109.15 78.77 L 110.65 79.17 L 112.15 78.77 L 125.66 78.75 L 127.16 78.15 L 130.91 78.00 L 133.16 77.27 L 136.16 77.12 L 136.91 76.65 L 139.16 76.37 L 139.91 75.90 L 142.91 75.62 L 145.91 74.40 L 148.16 74.12 L 155.66 71.40 L 157.16 71.12 L 159.41 69.90 L 163.17 68.86 L 164.67 68.12 L 176.67 62.12 L 178.17 60.90 L 184.17 57.62 L 189.42 53.39 L 192.74 51.38 L 195.86 48.38 L 197.24 47.63 L 201.43 43.51 L 203.68 42.00 L 208.55 37.13 L 209.68 35.31 L 213.43 31.44 L 214.18 30.06 L 216.43 27.69 L 217.18 26.31 L 218.92 24.37 L 223.42 17.62 L 224.45 15.37 L 225.67 13.87 L 226.70 11.62 L 228.20 9.37 L 231.81 5.62 L 235.18 3.14 L 236.68 2.85 L 238.93 1.64 L 240.44 1.35 L 241.19 0.89 L 332.71 0.74 L 334.96 0.33 L 336.46 0.73 L 337.96 0.73 L 339.46 0.33 L 340.96 0.73 L 361.22 0.74 L 362.72 0.60 L 364.22 0.00 L 365.72 0.14 L 367.22 0.73 L 369.47 0.33 L 371.72 0.73 L 373.22 0.15 L 373.97 0.15 L 374.72 0.60 L 376.22 0.74 L 500.00 0.74 L 501.50 0.89 L 502.25 1.35 L 503.75 1.64 L 506.75 3.13 L 509.17 4.87 L 509.75 5.94 L 511.49 7.87 L 512.98 10.87 L 513.27 13.12 L 513.87 14.62 L 513.87 301.94 L 512.98 304.94 L 511.49 307.94 L 509.75 310.51 L 506.75 312.68 L 503.75 314.17 L 502.25 314.46 Z' },
    { x: 533.38, y: 708.17, w: 465.86, h: 315.08, d: 'M 453.49 314.93 L 13.88 315.08 L 12.38 314.93 L 11.63 314.47 L 10.13 314.18 L 7.13 312.69 L 4.13 310.51 L 2.86 307.95 L 1.65 306.45 L 0.01 300.45 L 0.00 49.89 L 0.14 48.39 L 1.64 44.64 L 5.31 40.88 L 7.13 39.90 L 15.38 39.90 L 18.70 41.63 L 22.56 45.39 L 23.95 46.14 L 27.06 49.14 L 28.45 49.89 L 31.13 52.37 L 36.38 55.65 L 38.63 57.62 L 44.64 60.90 L 46.14 62.13 L 58.14 68.12 L 59.64 68.41 L 65.64 71.12 L 67.14 71.41 L 72.39 73.37 L 74.64 73.66 L 77.64 74.87 L 79.89 75.16 L 80.65 75.62 L 82.90 75.91 L 83.65 76.37 L 86.65 76.66 L 87.40 77.12 L 90.40 77.41 L 91.15 77.88 L 95.65 78.03 L 97.90 78.76 L 109.90 78.78 L 111.40 79.18 L 112.90 78.78 L 124.16 78.76 L 126.41 78.03 L 130.16 78.01 L 131.66 77.41 L 134.66 77.26 L 136.16 76.66 L 139.16 76.37 L 139.91 75.91 L 142.16 75.62 L 145.16 74.41 L 150.41 73.37 L 155.66 71.41 L 157.16 71.12 L 159.41 69.91 L 160.92 69.62 L 164.67 67.66 L 166.17 67.37 L 169.17 65.88 L 170.67 64.66 L 175.17 62.88 L 176.67 61.65 L 182.67 58.37 L 189.42 53.87 L 191.36 52.14 L 192.74 51.39 L 195.11 49.14 L 196.92 48.01 L 212.68 32.20 L 215.68 27.81 L 218.16 25.13 L 224.17 16.13 L 225.95 12.38 L 229.56 7.13 L 232.62 4.13 L 235.18 2.39 L 238.93 0.89 L 280.95 0.74 L 282.45 0.14 L 283.95 0.00 L 285.45 0.14 L 286.20 0.60 L 286.95 0.60 L 288.45 0.01 L 290.70 0.01 L 292.20 0.60 L 293.70 0.34 L 295.95 0.75 L 297.45 0.61 L 298.20 0.15 L 298.95 0.15 L 300.45 0.74 L 316.95 0.74 L 319.20 0.02 L 320.71 0.60 L 322.21 0.34 L 324.46 0.75 L 452.74 0.75 L 454.24 0.89 L 458.74 3.14 L 461.74 5.31 L 463.48 7.88 L 464.97 10.88 L 465.86 13.88 L 465.86 301.95 L 464.97 304.95 L 462.11 310.20 L 457.99 313.43 L 454.24 314.47 Z' }
  ];

  const PRODUCT_SLOT_INDICES = [0, 1, 2, 4, 5, 6];
  const SCULPT_AD_BANNERS = [
    { src: 'assets/images/ad-banner-ghee.jpg?v=2', alt: 'DeshiRoots পাবনার খাঁটি গাওয়া ঘি', href: 'shop.html?category=ghee' },
    { src: 'assets/images/ad-banner-combo.jpg?v=2', alt: 'DeshiRoots সুস্থ পরিবারের খাঁটি পছন্দ', href: 'shop.html' },
    { src: 'assets/images/ad-banner-oil.jpg?v=2', alt: 'DeshiRoots ঘানি ভাঙ্গা সরিষার তেল', href: 'shop.html?category=oil' },
    { src: 'assets/images/ad-banner-honey.jpg?v=2', alt: 'DeshiRoots সুন্দরবনের খাঁটি মধু', href: 'shop.html?category=honey' }
  ];
  const SCULPT_WIDE_BANNERS = [
    { src: 'assets/images/promo-wide-1.jpg', alt: 'DeshiRoots প্রতিদিনের শুদ্ধ আয়োজন', href: 'shop.html' },
    { src: 'assets/images/promo-wide-2.jpg', alt: 'DeshiRoots প্রকৃতির খাঁটি সব একসাথে', href: 'shop.html?view=bestseller' },
    { src: 'assets/images/promo-wide-3.jpg', alt: 'DeshiRoots খাঁটি স্বাদে সুস্থ পরিবার', href: 'shop.html' }
  ];
  let sculptAdTimer = null;

  function mirrorPathX(d, w) {
    return d.replace(/([ML])\s*([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)/g, (_, cmd, x, y) => {
      return `${cmd} ${(w - parseFloat(x)).toFixed(2)} ${y}`;
    });
  }

  function renderSculptSlotWrapper(slot, idx, clipId, innerHtml, extraClass = '', clickAttr = '', isMirrored = false) {
    const rawX = isMirrored ? Math.max(0, 1000 - slot.x - slot.w) : slot.x;
    const pathD = isMirrored ? mirrorPathX(slot.d, slot.w) : slot.d;
    const leftPct = (rawX / 1000 * 100).toFixed(3);
    const topPct = (slot.y / 772 * 100).toFixed(3);
    const widthPct = (slot.w / 1000 * 100).toFixed(3);
    const heightPct = (slot.h / 772 * 100).toFixed(3);
    return `
      <article class="sculpt-card ${extraClass}" data-slot="${idx}"
        style="left:${leftPct}%; top:${topPct}%; width:${widthPct}%; height:${heightPct}%; clip-path:url(#${clipId});"
        ${clickAttr}>
        <svg width="0" height="0" style="position:absolute;" aria-hidden="true">
          <defs>
            <clipPath id="${clipId}" clipPathUnits="objectBoundingBox">
              <path d="${pathD}" transform="scale(${(1 / slot.w).toFixed(6)}, ${(1 / slot.h).toFixed(6)})"/>
            </clipPath>
          </defs>
        </svg>
        ${innerHtml}
        <svg class="sculpt-border-svg" viewBox="0 0 ${slot.w} ${slot.h}" preserveAspectRatio="none" aria-hidden="true">
          <path d="${pathD}" fill="none" stroke="rgba(212, 175, 90, 0.85)" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
        </svg>
      </article>
    `;
  }

  function renderSculptedBentoGrid(items, prefix = 'sb') {
    if (!items || !items.length) return '';
    let html = '';
    for (let i = 0; i < items.length; i += 6) {
      const chunkIdx = Math.floor(i / 6);
      const isMirrored = chunkIdx % 2 === 1;
      const chunk = items.slice(i, i + 6);
      const cardsHtml = [];

      // 6 Product Slots: [0, 1, 2, 4, 5, 6]
      chunk.forEach((p, pIdx) => {
        const idx = PRODUCT_SLOT_INDICES[pIdx];
        const slot = SCULPT_SLOTS[idx];
        const badgeText = (p.on_sale && p.discount_percent > 0) ? `-${p.discount_percent}%` : '';
        const clipId = `${prefix}Clip_${i}_${idx}`;
        const safeThumb = escapeHTML(sanitizeUrl(p.thumbnail));
        const safeId = escapeHTML(p.id);
        const inner = `
          <div class="sculpt-card-media">
            <img class="sculpt-card-bg" src="${safeThumb}" alt="${escapeHTML(p.name)}" loading="lazy">
            ${badgeText ? `<span class="sculpt-badge sculpt-badge-top">${escapeHTML(badgeText)}</span>` : ''}
          </div>
          <div class="sculpt-card-white-body">
            <h3 class="sculpt-title">${escapeHTML(p.name)}</h3>
            <div class="sculpt-footer">
              <span class="sculpt-price">৳${p.price}</span>
              <div class="sculpt-footer-actions">
                <button type="button" class="sculpt-icon-cart-btn js-add-cart" data-id="${safeId}" ${!p.in_stock ? 'disabled' : ''} aria-label="কার্টে রাখুন" title="কার্টে রাখুন">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                </button>
                <button type="button" class="sculpt-order-btn js-buy-now" data-id="${safeId}" ${!p.in_stock ? 'disabled' : ''}>${p.in_stock ? 'অর্ডার করুন' : 'স্টক শেষ'}</button>
              </div>
            </div>
          </div>
        `;
        cardsHtml.push(renderSculptSlotWrapper(slot, idx, clipId, inner, 'js-sculpt-link', `data-id="${safeId}"`, isMirrored));
      });

      // Slot 3: Fast 1-second Advertising Banner Carousel (Right in block 1, Left in block 2)
      {
        const idx = 3;
        const slot = SCULPT_SLOTS[idx];
        const clipId = `${prefix}Clip_${i}_3`;
        const slides = SCULPT_AD_BANNERS.map((b, bIdx) =>
          `<a href="${b.href}" class="sculpt-ad-slide ${bIdx === 0 ? 'active' : ''}" aria-label="${escapeHTML(b.alt)}"><img src="${b.src}" alt="${escapeHTML(b.alt)}"></a>`
        ).join('');
        const inner = `
          <div class="sculpt-ad-carousel" data-ad-carousel>${slides}</div>
        `;
        cardsHtml.push(renderSculptSlotWrapper(slot, idx, clipId, inner, 'sculpt-ad-card', '', isMirrored));
      }

      const wideSlides = SCULPT_WIDE_BANNERS.map((b, bIdx) =>
        `<a href="${b.href}" class="sculpt-wide-slide ${bIdx === 0 ? 'active' : ''}" aria-label="${escapeHTML(b.alt)}"><img src="${b.src}" alt="${escapeHTML(b.alt)}"></a>`
      ).join('');

      html += `
        <div class="sculpt-bento-block${isMirrored ? ' mirrored' : ''}">${cardsHtml.join('')}</div>
        <div class="sculpt-full-wide-banner">
          <div class="sculpt-wide-carousel" data-wide-carousel>${wideSlides}</div>
        </div>
      `;
    }

    if (sculptAdTimer) clearInterval(sculptAdTimer);
    setTimeout(() => {
      const carousels = document.querySelectorAll('[data-ad-carousel], [data-wide-carousel]');
      if (!carousels.length) return;
      let step = 0;
      sculptAdTimer = setInterval(() => {
        step++;
        document.querySelectorAll('[data-ad-carousel]').forEach(box => {
          const slides = box.querySelectorAll('.sculpt-ad-slide');
          if (!slides.length) return;
          const activeIdx = step % slides.length;
          slides.forEach((s, idx) => s.classList.toggle('active', idx === activeIdx));
        });
        if (step % 4 === 0) {
          const wideStep = Math.floor(step / 4);
          document.querySelectorAll('[data-wide-carousel]').forEach(box => {
            const slides = box.querySelectorAll('.sculpt-wide-slide');
            if (!slides.length) return;
            const activeIdx = wideStep % slides.length;
            slides.forEach((s, idx) => s.classList.toggle('active', idx === activeIdx));
          });
        }
      }, 800);
    }, 50);

    return html;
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
                <span><strong>ঢাকার ভিতরে</strong> (৳${toBengaliDigits(SHIPPING_DHAKA)})</span>
              </label>
              <label style="border:1.5px solid var(--border-subtle); padding:12px; border-radius:var(--radius-sm); cursor:pointer; display:flex; align-items:center; gap:8px;">
                <input type="radio" name="chk_delivery" value="outside">
                <span><strong>ঢাকার বাইরে</strong> (৳${toBengaliDigits(SHIPPING_OUTSIDE)})</span>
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
      const phoneInput = document.getElementById('chkPhone');
      if (!isValidOrderPhone(phoneInput.value)) {
        showToast('সঠিক মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)');
        phoneInput.focus();
        return;
      }
      const rec = completeOrder(
        document.getElementById('chkName').value.trim(),
        phoneInput.value.trim(),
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
          <p style="font-weight:700; color:var(--accent-terracotta); margin-bottom:20px;">অর্ডার আইডি: ${escapeHTML(rec.orderId)} • মোট: ৳${rec.grandTotal} • ${escapeHTML(rec.payment.label)}</p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <a href="track-order.html?order=${encodeURIComponent(rec.orderId)}" class="btn-primary">অর্ডার ট্র্যাক করুন</a>
            <a href="${sanitizeUrl(rec.waUrl, '#')}" target="_blank" rel="noopener noreferrer" class="btn-secondary">WhatsApp-এ রসিদ পাঠান</a>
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
            <a href="https://wa.me/${encodeURIComponent(getSiteConfig().brand.whatsapp || WHATSAPP_NUMBER)}?text=${encodeURIComponent(`আসসালামু আলাইকুম, আমি আমার অর্ডার ${o.orderId} সম্পর্কে জানতে চাই।`)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-terracotta); font-weight:700; font-size:13px;">WhatsApp সাপোর্ট →</a>
          </div>
        </div>
      `).join('');
    };

    if (profForm) {
      try {
        const prof = JSON.parse(localStorage.getItem('organic_profile_v1') || localStorage.getItem('deshiroots_profile') || '{}');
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
        localStorage.setItem('organic_profile_v1', JSON.stringify(prof));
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
                  <div style="font-size:12px; color:var(--ink-muted);"><strong style="color:var(--brand-forest);">৳${p.price}</strong></div>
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

      if (e.target.id === 'drawerBackdrop' || e.target.closest('#closeCartDrawerBtn') || e.target.closest('#closeMobileNavBtn')) {
        closeAllDrawers();
        return;
      }

      if (e.target.closest('#closeQuickViewBtn') || e.target.id === 'quickViewModal') {
        document.getElementById('quickViewModal')?.classList.remove('open');
        return;
      }

      if (e.target.closest('#closeOrderModalBtn') || e.target.id === 'orderModal') {
        closeOrderModal();
        return;
      }

      if (e.target.closest('#drawerCheckoutBtn')) {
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

      const sculptCard = e.target.closest('.sculpt-card.js-sculpt-link');
      if (sculptCard && !e.target.closest('button, a')) {
        const pid = sculptCard.dataset.id;
        if (pid) window.location.href = `product-detail.html?id=${encodeURIComponent(pid)}`;
        return;
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target.name === 'modal_delivery') {
        const formEl = document.getElementById('codOrderForm');
    const successEl = document.getElementById('orderModalSuccess');
    if (formEl) formEl.style.display = 'block';
    if (successEl) successEl.remove();

    recalcOrderModalTotal();
      }
    });

    document.getElementById('codOrderForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeOrderItems) return;
      const phoneInput = document.getElementById('modalCustPhone');
      if (!isValidOrderPhone(phoneInput?.value)) {
        showToast('সঠিক মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)');
        phoneInput?.focus();
        return;
      }
      const shouldClear = activeOrderItems.length === cart.length && JSON.stringify(activeOrderItems) === JSON.stringify(cart);
      const rec = completeOrder(
        document.getElementById('modalCustName').value.trim(),
        phoneInput.value.trim(),
        document.getElementById('modalCustAddress').value.trim(),
        document.querySelector('input[name="modal_delivery"]:checked')?.value || 'dhaka',
        activeOrderItems,
        shouldClear,
        readPaymentValues('modal')
      );
      if (document.getElementById('cartPageRoot')) renderCartPage();

      const formEl = document.getElementById('codOrderForm');
      if (formEl) {
        formEl.style.display = 'none';
        document.getElementById('orderModalSuccess')?.remove();
        const successDiv = document.createElement('div');
        successDiv.id = 'orderModalSuccess';
        successDiv.style.cssText = 'padding:32px 24px; text-align:center;';
        successDiv.innerHTML = `
          <div style="width:58px; height:58px; border-radius:50%; background:rgba(27,77,62,0.12); color:var(--brand-forest); display:inline-flex; align-items:center; justify-content:center; margin-bottom:14px;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </div>
          <h3 style="font-family:var(--font-display); font-size:22px; color:var(--brand-forest); margin-bottom:6px;">ধন্যবাদ, ${escapeHTML(rec.customer.name)}!</h3>
          <p style="font-size:15px; color:var(--ink-secondary); margin-bottom:14px;">আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে।</p>
          <div style="background:var(--bg-oat); border:1px solid var(--border-subtle); border-radius:12px; padding:14px 16px; text-align:left; font-size:14px; margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span>অর্ডার আইডি:</span><strong style="color:var(--accent-terracotta);">${escapeHTML(rec.orderId)}</strong></div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span>মোবাইল নম্বর:</span><strong>${escapeHTML(rec.customer.phone)}</strong></div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span>পেমেন্ট:</span><strong>${escapeHTML(rec.payment.label)}</strong></div>
            <div style="display:flex; justify-content:space-between; font-size:15px; border-top:1px solid var(--border-subtle); padding-top:8px; margin-top:6px;"><span>সর্বমোট প্রদেয়:</span><strong style="color:var(--brand-forest);">৳${rec.grandTotal}</strong></div>
          </div>
          <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
            <a href="track-order.html?order=${encodeURIComponent(rec.orderId)}" class="btn-primary" style="padding:11px 22px;">অর্ডার ট্র্যাক করুন →</a>
            <a href="${sanitizeUrl(rec.waUrl, '#')}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding:11px 18px;">WhatsApp-এ রসিদ পাঠান</a>
          </div>
        `;
        formEl.parentElement.appendChild(successDiv);
      }
    });
  }

  function applyLiveSiteConfig() {
    const cfg = getSiteConfig();
    const settings = getShopSettings();
    WHATSAPP_NUMBER = cfg.brand.whatsapp || '8801963118484';

    // 1. Optional Announcement Bar on storefront
    const isAdminPage = Boolean(document.getElementById('adminAppRoot') || document.getElementById('adminAuthGate'));
    const existingBar = document.getElementById('siteAnnouncementBar');
    if (!isAdminPage && cfg.announcement && cfg.announcement.enabled && cfg.announcement.text) {
      let bar = existingBar;
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'siteAnnouncementBar';
        bar.style.cssText = 'background:var(--brand-forest); color:#FAF7F2; text-align:center; padding:8px 16px; font-size:13.5px; font-weight:600; border-bottom:1px solid rgba(255,255,255,0.12);';
        document.body.insertBefore(bar, document.body.firstChild);
      }
      bar.textContent = cfg.announcement.text;
    } else if (existingBar) {
      existingBar.remove();
    }

    // 2. Sync Modal Delivery Labels
    const dhakaSpan = document.querySelector('input[name="modal_delivery"][value="dhaka"]')?.nextElementSibling;
    if (dhakaSpan) dhakaSpan.innerHTML = `<strong>ঢাকার ভিতরে</strong> (৳${toBengaliDigits(settings.dhakaCharge)})`;
    const outsideSpan = document.querySelector('input[name="modal_delivery"][value="outside"]')?.nextElementSibling;
    if (outsideSpan) outsideSpan.innerHTML = `<strong>ঢাকার বাইরে</strong> (৳${toBengaliDigits(settings.outsideCharge)})`;

    // 3. Sync Footer on all storefront pages
    const footerDesc = document.querySelector('.footer-brand-desc');
    if (footerDesc && cfg.brand.footerDesc) footerDesc.textContent = cfg.brand.footerDesc;

    document.querySelectorAll('.site-footer .footer-links a[href^="tel:"]').forEach(a => {
      a.href = `tel:${cfg.brand.hotline.replace(/[^\d+]/g, '')}`;
      a.textContent = cfg.brand.hotline;
    });

    document.querySelectorAll('.site-footer a[href*="wa.me/"], .contact-card a[href*="wa.me/"]').forEach(a => {
      a.href = `https://wa.me/${encodeURIComponent(WHATSAPP_NUMBER)}`;
    });

    document.querySelectorAll('.site-footer .footer-links li').forEach(li => {
      const txt = li.textContent || '';
      if (txt.includes('ঢাকার ভিতরে ডেলিভারি:')) {
        li.textContent = `ঢাকার ভিতরে ডেলিভারি: ৳${toBengaliDigits(settings.dhakaCharge)}`;
      } else if (txt.includes('ঢাকার বাইরে ডেলিভারি:')) {
        li.textContent = `ঢাকার বাইরে ডেলিভারি: ৳${toBengaliDigits(settings.outsideCharge)}`;
      } else if (txt.includes('ফ্রি ডেলিভারি:')) {
        li.textContent = `ফ্রি ডেলিভারি: ৳${toBengaliDigits(settings.freeThreshold)}+ অর্ডারে`;
      }
    });

    // 4. Sync Contact Page details
    const contactCard = document.querySelector('.contact-card');
    if (contactCard) {
      const telLink = contactCard.querySelector('a[href^="tel:"]');
      if (telLink) {
        telLink.href = `tel:${cfg.brand.hotline.replace(/[^\d+]/g, '')}`;
        telLink.textContent = cfg.brand.hotline;
        const hoursEl = telLink.parentElement?.querySelector('p');
        if (hoursEl && cfg.brand.hours) hoursEl.textContent = cfg.brand.hours;
      }
      const mailLink = contactCard.querySelector('a[href^="mailto:"]');
      if (mailLink && cfg.brand.email) {
        const cleanEmail = String(cfg.brand.email).replace(/[\r\n\s]/g, '');
        mailLink.href = `mailto:${cleanEmail}`;
        mailLink.textContent = cleanEmail;
      }
      contactCard.querySelectorAll('.contact-info-item').forEach(item => {
        const strong = item.querySelector('strong');
        if (strong && strong.textContent.includes('ঢাকা ডিস্ট্রিবিউশন হাব')) {
          const span = item.querySelector('span');
          if (span && cfg.brand.address) span.textContent = cfg.brand.address;
        }
      });
    }

    // 5. Sync Contact FAQ delivery charges if present
    const firstFaq = document.querySelector('#faq .faq-item p');
    if (firstFaq && firstFaq.textContent.includes('ঢাকার ভেতরে সাধারণত')) {
      firstFaq.textContent = `ঢাকার ভেতরে সাধারণত ২৪–৪৮ ঘণ্টার মধ্যে (চার্জ ৳${toBengaliDigits(settings.dhakaCharge)}) এবং ঢাকার বাইরে সারা দেশে ২–৪ কর্মদিবসের মধ্যে (চার্জ ৳${toBengaliDigits(settings.outsideCharge)}) ডেলিভারি পৌঁছে দেওয়া হয়। ৳${toBengaliDigits(settings.freeThreshold)} বা তার বেশি অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি।`;
    }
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
    getSiteConfig: getSiteConfig,
    saveSiteConfig: (cfg) => {
      localStorage.setItem('deshiroots_site_config', JSON.stringify(cfg || {}));
      applyLiveSiteConfig();
    },
    getDefaultSiteConfig: () => JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG)),
    getInquiries: () => {
      try { return JSON.parse(localStorage.getItem('deshiroots_inquiries_v1') || '[]'); } catch { return []; }
    },
    saveInquiries: (list) => {
      localStorage.setItem('deshiroots_inquiries_v1', JSON.stringify(Array.isArray(list) ? list : []));
    },
    getReviews: () => {
      try { return JSON.parse(localStorage.getItem('deshiroots_reviews') || '[]'); } catch { return []; }
    },
    saveReviews: (list) => {
      localStorage.setItem('deshiroots_reviews', JSON.stringify(Array.isArray(list) ? list : []));
    },
    resetAdminStore: () => {
      localStorage.removeItem('deshiroots_custom_products');
      localStorage.removeItem('deshiroots_product_overrides');
      localStorage.removeItem('deshiroots_settings');
      localStorage.removeItem('deshiroots_site_config');
      initCatalog();
      applyLiveSiteConfig();
    },
    searchProducts: (q, list) => searchProducts(q, list),
    refreshCatalog: initCatalog,
    sanitizeUrl,
    CATEGORY_NAMES,
    toBengaliDigits,
    escapeHTML,
    showToast
  };

  document.addEventListener('DOMContentLoaded', () => {
    initCatalog();
    updateDynamicCategoryCounts();
    injectModalsAndDrawers();
    applyLiveSiteConfig();
    updateCartUI();
    bindGlobalEvents();
    initHomePage();
    initShopPage();
    initProductDetailPage();
    renderCartPage();
    initCheckoutPage();
    initAccountPage();

    // Cross-tab live sync from Admin Panel -> Storefront
    const isAdminPage = Boolean(document.getElementById('adminAppRoot') || document.getElementById('adminAuthGate'));
    if (!isAdminPage) {
      window.addEventListener('storage', (e) => {
        if (!e.key) return;
        if (e.key === 'deshiroots_site_config' || e.key === 'deshiroots_settings') {
          initCatalog();
          applyLiveSiteConfig();
          initHomePage();
          renderCartPage();
          initCheckoutPage();
        } else if (e.key === 'deshiroots_custom_products' || e.key === 'deshiroots_product_overrides') {
          initCatalog();
          updateDynamicCategoryCounts();
          initHomePage();
          initShopPage();
          initProductDetailPage();
        } else if (e.key === 'organic_orders') {
          try { orders = JSON.parse(localStorage.getItem('organic_orders') || '[]'); } catch { orders = []; }
          initAccountPage();
        }
      });
    }
  });
})();
