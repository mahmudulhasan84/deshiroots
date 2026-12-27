/**
 * DeshiRoots — Complete Storefront Control Panel Engine
 */
(function () {
  'use strict';

  const AUTH_SALT = 'DeshiRoots_Admin_2026_';
  const DEFAULT_PASS_HASH = '8524885411935a4295039f27516790b8c2b3d50362d52fe1be5de39d7bedcc03';
  const CRED_KEY = 'deshiroots_admin_cred_v1';
  const SESSION_KEY = 'deshiroots_admin_session_v1';
  const LOCK_KEY = 'deshiroots_admin_lock_v1';
  const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

  async function sha256Hex(text) {
    const enc = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function getStoredHash() {
    try {
      const saved = JSON.parse(localStorage.getItem(CRED_KEY) || 'null');
      if (saved && typeof saved.hash === 'string' && /^[a-f0-9]{64}$/i.test(saved.hash)) {
        return saved.hash;
      }
    } catch {}
    return DEFAULT_PASS_HASH;
  }

  function isSessionValid() {
    try {
      const sess = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!sess || !sess.exp || Date.now() > sess.exp) {
        sessionStorage.removeItem(SESSION_KEY);
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function createSession() {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ok: true, exp: Date.now() + SESSION_TTL_MS }));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function getLockState() {
    try {
      return JSON.parse(localStorage.getItem(LOCK_KEY) || '{"fails":0,"until":0}');
    } catch {
      return { fails: 0, until: 0 };
    }
  }

  function setLockState(state) {
    localStorage.setItem(LOCK_KEY, JSON.stringify(state));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const app = window.DeshiRootsApp;
    const authGate = document.getElementById('adminAuthGate');
    const mainShell = document.getElementById('main-content');
    const signOutBtn = document.getElementById('adminSignOutBtn');
    const authError = document.getElementById('adminAuthError');
    const loginForm = document.getElementById('adminLoginForm');
    if (!app || !authGate || !mainShell) return;

    const {
      getProducts, getOrders, saveOrders, getCustomProducts, saveCustomProducts,
      getProductOverrides, saveProductOverrides, getSettings, saveSettings,
      getSiteConfig, saveSiteConfig, getDefaultSiteConfig,
      getInquiries, saveInquiries, getReviews, saveReviews,
      resetAdminStore, searchProducts, sanitizeUrl, CATEGORY_NAMES, toBengaliDigits, escapeHTML, showToast
    } = app;

    const STATUS_OPTIONS = [
      'প্রসেসিং (ক্যাশ অন ডেলিভারি)',
      'নিশ্চিত করা হয়েছে',
      'প্যাকিং চলছে',
      'ডেলিভারির পথে',
      'ডেলিভারি সম্পন্ন',
      'বাতিল'
    ];

    let initialized = false;

    function showAuthGate() {
      authGate.hidden = false;
      authGate.style.display = 'flex';
      mainShell.hidden = true;
      mainShell.style.display = 'none';
      if (signOutBtn) signOutBtn.hidden = true;
    }

    function showWorkspace() {
      authGate.hidden = true;
      authGate.style.display = 'none';
      mainShell.hidden = false;
      mainShell.style.display = '';
      if (signOutBtn) signOutBtn.hidden = false;
      if (!initialized) {
        bindWorkspaceEvents();
        initialized = true;
      }
      renderAll();
    }

    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const lock = getLockState();
      if (lock.until && Date.now() < lock.until) {
        const secs = Math.ceil((lock.until - Date.now()) / 1000);
        authError.textContent = `অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ${toBengaliDigits(secs)} সেকেন্ড পর আবার চেষ্টা করুন।`;
        authError.hidden = false;
        return;
      }

      const pass = document.getElementById('adminPasswordInput').value;
      const hash = await sha256Hex(AUTH_SALT + pass);
      if (hash === getStoredHash()) {
        setLockState({ fails: 0, until: 0 });
        authError.hidden = true;
        document.getElementById('adminPasswordInput').value = '';
        createSession();
        showWorkspace();
      } else {
        const fails = (lock.fails || 0) + 1;
        const until = fails >= 5 ? Date.now() + 30000 : 0;
        setLockState({ fails: fails >= 5 ? 0 : fails, until });
        authError.textContent = until
          ? '৫ বার ভুল পাসওয়ার্ড দেওয়ায় ৩০ সেকেন্ডের জন্য লক করা হয়েছে।'
          : `ভুল পাসওয়ার্ড! (${toBengaliDigits(5 - fails)} বার বাকি)`;
        authError.hidden = false;
      }
    });

    signOutBtn?.addEventListener('click', () => {
      clearSession();
      showAuthGate();
      showToast('অ্যাডমিন প্যানেল থেকে সাইন আউট করা হয়েছে।');
    });

    function switchTab(tabName) {
      document.querySelectorAll('.js-admin-tab').forEach(btn => {
        const active = btn.dataset.tab === tabName;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const panels = {
        overview: 'adminTabOverview',
        orders: 'adminTabOrders',
        products: 'adminTabProducts',
        homepage: 'adminTabHomepage',
        customers: 'adminTabCustomers',
        settings: 'adminTabSettings',
        security: 'adminTabSecurity'
      };
      Object.entries(panels).forEach(([key, id]) => {
        const el = document.getElementById(id);
        if (!el) return;
        const isTarget = key === tabName;
        el.classList.toggle('active', isTarget);
        el.hidden = !isTarget;
      });
    }

    function updateNavCounts() {
      const orders = getOrders();
      const products = getProducts();
      const unreadMsgs = getInquiries().filter(m => !m.resolved).length;
      const oEl = document.getElementById('navCountOrders');
      const pEl = document.getElementById('navCountProducts');
      const mEl = document.getElementById('navCountMessages');
      if (oEl) oEl.textContent = toBengaliDigits(orders.length);
      if (pEl) pEl.textContent = toBengaliDigits(products.length);
      if (mEl) mEl.textContent = toBengaliDigits(unreadMsgs);
    }

    function renderKPIs() {
      const products = getProducts();
      const orders = getOrders();
      const inStockCount = products.filter(p => p.in_stock !== false).length;
      const totalSales = orders
        .filter(o => o.status !== 'বাতিল')
        .reduce((s, o) => s + (Number(o.grandTotal) || 0), 0);
      const pendingOrders = orders.filter(o =>
        o.status !== 'ডেলিভারি সম্পন্ন' && o.status !== 'বাতিল'
      ).length;

      document.getElementById('adminKpiGrid').innerHTML = `
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">মোট পণ্য (স্টকে ${toBengaliDigits(inStockCount)})</div>
          <div class="admin-kpi-value">${toBengaliDigits(products.length)}টি</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">মোট অর্ডার</div>
          <div class="admin-kpi-value">${toBengaliDigits(orders.length)}টি</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">মোট বিক্রয় মূল্য</div>
          <div class="admin-kpi-value" style="color:var(--accent-terracotta);">৳${totalSales}</div>
        </div>
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">চলমান অর্ডার</div>
          <div class="admin-kpi-value">${toBengaliDigits(pendingOrders)}টি</div>
        </div>
      `;
    }

    function renderOverview() {
      const products = getProducts();
      const cats = ['ghee', 'oil', 'honey', 'dates', 'nuts', 'herbs', 'spices', 'wellness'];
      const maxCount = Math.max(1, ...cats.map(c => products.filter(p => (p.category_slugs || []).includes(c)).length));

      document.getElementById('adminCategoryBars').innerHTML = cats.map(c => {
        const list = products.filter(p => (p.category_slugs || []).includes(c));
        const pct = Math.round((list.length / maxCount) * 100);
        const avg = list.length ? Math.round(list.reduce((s, x) => s + x.price, 0) / list.length) : 0;
        return `
          <div style="margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700; margin-bottom:4px;">
              <span>${escapeHTML(CATEGORY_NAMES[c])}</span>
              <span style="color:var(--ink-muted);">${toBengaliDigits(list.length)}টি পণ্য • গড় মূল্য ৳${avg}</span>
            </div>
            <div style="height:8px; background:var(--bg-oat); border-radius:99px; overflow:hidden;">
              <div style="width:${pct}%; height:100%; background:var(--brand-forest); border-radius:99px;"></div>
            </div>
          </div>
        `;
      }).join('');

      const orders = getOrders().slice(0, 5);
      document.getElementById('adminRecentOrders').innerHTML = orders.length === 0
        ? `<div style="text-align:center; padding:26px 12px; color:var(--ink-muted);">
             <p style="margin-bottom:12px;">এখনো কোনো অর্ডার আসেনি।</p>
             <button type="button" class="btn-secondary js-create-demo-order" style="padding:8px 16px; font-size:13px;">+ নমুনা অর্ডার তৈরি করুন</button>
           </div>`
        : orders.map(o => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-subtle); gap:8px;">
              <div>
                <strong style="color:var(--brand-forest); font-size:14px;">${escapeHTML(o.orderId)}</strong> — <span style="font-size:13px;">${escapeHTML(o.customer?.name || '')}</span>
                <div style="font-size:12px; color:var(--ink-muted);">${escapeHTML(o.status)}</div>
              </div>
              <strong style="color:var(--accent-terracotta);">৳${o.grandTotal}</strong>
            </div>
          `).join('');

      const inquiries = getInquiries().slice(0, 3);
      const recInqEl = document.getElementById('adminRecentInquiries');
      if (recInqEl) {
        recInqEl.innerHTML = inquiries.length === 0
          ? `<p style="color:var(--ink-muted); padding:10px 0;">কোনো কাস্টমার বার্তা আসেনি।</p>`
          : inquiries.map(m => `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-subtle); gap:12px; flex-wrap:wrap;">
                <div>
                  <strong style="color:var(--brand-forest);">${escapeHTML(m.name)}</strong> <span style="font-size:12px; color:var(--ink-muted);">(${escapeHTML(m.phone)}) • ${escapeHTML(m.subject)}</span>
                  <div style="font-size:13.5px; color:var(--ink-secondary); margin-top:2px;">${escapeHTML(m.message)}</div>
                </div>
                <span class="${m.resolved ? 'admin-pill-in' : 'admin-pill-out'}">${m.resolved ? 'সমাধান হয়েছে' : 'অপঠিত'}</span>
              </div>
            `).join('');
      }
    }

    function renderOrdersTable() {
      const q = (document.getElementById('adminOrderSearch')?.value || '').trim().toLowerCase();
      const statusFilter = document.getElementById('adminOrderStatusFilter')?.value || 'all';
      const orders = getOrders().filter(o => {
        if (statusFilter !== 'all' && !(o.status || '').includes(statusFilter)) return false;
        if (q) {
          const blob = `${o.orderId} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.customer?.address || ''}`.toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      });

      const wrap = document.getElementById('adminOrdersTableWrap');
      if (orders.length === 0) {
        wrap.innerHTML = `<p style="text-align:center; padding:36px 16px; color:var(--ink-muted);">কোনো অর্ডার পাওয়া যায়নি। টেস্ট করতে "+ নমুনা অর্ডার" বাটনে ক্লিক করুন।</p>`;
        return;
      }

      wrap.innerHTML = `
        <table class="admin-table">
          <thead>
            <tr>
              <th>অর্ডার আইডি</th>
              <th>ক্রেতা ও ঠিকানা</th>
              <th>পণ্যসমূহ</th>
              <th>মোট ও পেমেন্ট</th>
              <th>স্ট্যাটাস পরিবর্তন</th>
              <th>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td><strong>${escapeHTML(o.orderId)}</strong><br><span style="font-size:12px; color:var(--ink-muted);">${escapeHTML(o.date || '')}</span></td>
                <td><strong>${escapeHTML(o.customer?.name || '')}</strong><br><span style="font-size:12px;">${escapeHTML(o.customer?.phone || '')} • ${escapeHTML(o.customer?.address || '')}</span></td>
                <td style="font-size:13px;">${(o.items || []).map(i => `${escapeHTML(i.name)} &times;${i.qty}`).join('<br>')}</td>
                <td><strong>৳${o.grandTotal}</strong><br><span style="font-size:11.5px; color:var(--ink-muted);">${escapeHTML(o.payment?.label || 'COD')}</span></td>
                <td>
                  <select class="admin-input js-order-status-select" data-order-id="${escapeHTML(o.orderId)}" aria-label="অর্ডার ${escapeHTML(o.orderId)} স্ট্যাটাস">
                    ${STATUS_OPTIONS.map(st => `<option value="${escapeHTML(st)}" ${o.status === st ? 'selected' : ''}>${escapeHTML(st)}</option>`).join('')}
                    ${!STATUS_OPTIONS.includes(o.status) ? `<option value="${escapeHTML(o.status)}" selected>${escapeHTML(o.status)}</option>` : ''}
                  </select>
                </td>
                <td style="white-space:nowrap;">
                  <button type="button" class="btn-secondary js-view-order" data-order-id="${escapeHTML(o.orderId)}" style="padding:6px 10px; font-size:12px;">বিস্তারিত</button>
                  <button type="button" class="btn-secondary js-del-order" data-order-id="${escapeHTML(o.orderId)}" style="padding:6px 10px; font-size:12px; color:#9B3B18; border-color:#9B3B18;">মুছুন</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    function renderProductsTable() {
      const q = (document.getElementById('adminProdSearch')?.value || '').trim();
      const cat = document.getElementById('adminProdCatFilter')?.value || 'all';
      const stockFilter = document.getElementById('adminProdStockFilter')?.value || 'all';
      let list = getProducts();
      if (cat !== 'all') list = list.filter(p => (p.category_slugs || []).includes(cat));
      if (stockFilter === 'in') list = list.filter(p => p.in_stock !== false);
      if (stockFilter === 'out') list = list.filter(p => p.in_stock === false);
      if (q) list = searchProducts(q, list);

      const wrap = document.getElementById('adminProductsTableWrap');
      if (list.length === 0) {
        wrap.innerHTML = `<p style="text-align:center; padding:36px 16px; color:var(--ink-muted);">কোনো পণ্য পাওয়া যায়নি।</p>`;
        return;
      }

      wrap.innerHTML = `
        <table class="admin-table">
          <thead>
            <tr>
              <th>ছবি</th>
              <th>পণ্যের নাম</th>
              <th>ক্যাটাগরি</th>
              <th>মূল্য (৳)</th>
              <th>স্টক</th>
              <th>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(p => `
              <tr>
                <td><img src="${escapeHTML(sanitizeUrl(p.thumbnail))}" alt="${escapeHTML(p.name)}" style="width:46px; height:46px; object-fit:cover; border-radius:8px; background:var(--bg-oat);"></td>
                <td><a href="product-detail.html?id=${encodeURIComponent(p.id)}" target="_blank" rel="noopener noreferrer" style="font-weight:700; color:var(--brand-forest);">${escapeHTML(p.name)}</a></td>
                <td>${escapeHTML((p.categories && p.categories[0]) || '')}</td>
                <td>
                  <input type="number" class="admin-input js-inline-price" data-id="${escapeHTML(p.id)}" value="${p.price}" min="1" aria-label="${escapeHTML(p.name)} মূল্য" style="width:92px; padding:6px 8px;">
                </td>
                <td>
                  <button type="button" class="js-toggle-stock ${p.in_stock !== false ? 'admin-pill-in' : 'admin-pill-out'}" data-id="${escapeHTML(p.id)}">
                    ${p.in_stock !== false ? 'স্টকে আছে' : 'স্টক শেষ'}
                  </button>
                </td>
                <td style="white-space:nowrap;">
                  <button type="button" class="btn-secondary js-edit-prod" data-id="${escapeHTML(p.id)}" style="padding:6px 10px; font-size:12px;">এডিট</button>
                  <button type="button" class="btn-secondary js-del-prod" data-id="${escapeHTML(p.id)}" style="padding:6px 10px; font-size:12px; color:#9B3B18; border-color:#9B3B18;">মুছুন</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    function renderHomepageForm() {
      const cfg = getSiteConfig();
      const hp = cfg.homepage;
      document.getElementById('hpAnnounceEnabled').checked = Boolean(cfg.announcement?.enabled);
      document.getElementById('hpAnnounceText').value = cfg.announcement?.text || '';
      document.getElementById('hpPromoVisible').checked = hp.promoBanner?.visible !== false;
      document.getElementById('hpPromoImage').value = hp.promoBanner?.image || '';
      document.getElementById('hpPromoHref').value = hp.promoBanner?.href || 'shop.html';
      document.getElementById('hpDealsVisible').checked = hp.dealsSection?.visible !== false;
      document.getElementById('hpDealsEyebrow').value = hp.dealsSection?.eyebrow || '';
      document.getElementById('hpDealsTitle').value = hp.dealsSection?.title || '';

      const slidesRoot = document.getElementById('adminHeroSlidesContainer');
      if (slidesRoot) {
        slidesRoot.innerHTML = (hp.heroSlides || []).map((s, idx) => `
          <div class="admin-slide-box" data-slide-idx="${idx}">
            <h3>স্লাইড ${toBengaliDigits(idx + 1)}</h3>
            <div class="admin-form-grid">
              <div class="admin-field">
                <label for="slideImg${idx}">স্লাইড ছবির পাথ</label>
                <input type="text" id="slideImg${idx}" class="admin-input" value="${escapeHTML(s.image || '')}">
              </div>
              <div class="admin-field">
                <label for="slideCtaText${idx}">CTA বাটন টেক্সট</label>
                <input type="text" id="slideCtaText${idx}" class="admin-input" value="${escapeHTML(s.ctaText || '')}">
              </div>
            </div>
            <div class="admin-form-grid">
              <div class="admin-field">
                <label for="slideHeadline${idx}">কাস্টম শিরোনাম (খালি রাখলে ডিফল্ট ক্যালিগ্রাফি)</label>
                <input type="text" id="slideHeadline${idx}" class="admin-input" value="${escapeHTML(s.customHeadline || '')}" placeholder="ঐচ্ছিক কাস্টম শিরোনাম...">
              </div>
              <div class="admin-field">
                <label for="slideCtaHref${idx}">CTA বাটন লিঙ্ক</label>
                <input type="text" id="slideCtaHref${idx}" class="admin-input" value="${escapeHTML(s.ctaHref || 'shop.html')}">
              </div>
            </div>
          </div>
        `).join('');
      }
    }

    function renderCustomersTab() {
      // Subtab 1: Inquiries
      const inquiries = getInquiries();
      const inqRoot = document.getElementById('adminSubInquiries');
      if (inqRoot) {
        inqRoot.innerHTML = inquiries.length === 0
          ? `<p style="text-align:center; padding:32px; color:var(--ink-muted);">যোগাযোগ পেজ থেকে এখনো কোনো বার্তা আসেনি।</p>`
          : `<table class="admin-table">
               <thead><tr><th>প্রেরক</th><th>বিষয় ও বার্তা</th><th>অবস্থা</th><th>অ্যাকশন</th></tr></thead>
               <tbody>
                 ${inquiries.map((m, idx) => `
                   <tr>
                     <td><strong>${escapeHTML(m.name)}</strong><br><span style="font-size:12px; color:var(--ink-muted);">${escapeHTML(m.phone)}</span></td>
                     <td><strong>${escapeHTML(m.subject)}</strong><br><span style="font-size:13px; color:var(--ink-secondary);">${escapeHTML(m.message)}</span></td>
                     <td>
                       <button type="button" class="js-toggle-inquiry ${m.resolved ? 'admin-pill-in' : 'admin-pill-out'}" data-idx="${idx}">
                         ${m.resolved ? 'সমাধান হয়েছে' : 'অপঠিত'}
                       </button>
                     </td>
                     <td>
                       <button type="button" class="btn-secondary js-del-inquiry" data-idx="${idx}" style="padding:6px 10px; font-size:12px; color:#9B3B18; border-color:#9B3B18;">মুছুন</button>
                     </td>
                   </tr>
                 `).join('')}
               </tbody>
             </table>`;
      }

      // Subtab 2: Customers aggregated from orders
      const orders = getOrders();
      const custMap = new Map();
      orders.forEach(o => {
        const key = (o.customer?.phone || o.customer?.name || 'guest').trim();
        const prev = custMap.get(key) || { name: o.customer?.name || '', phone: o.customer?.phone || '', address: o.customer?.address || '', count: 0, spent: 0 };
        prev.count += 1;
        if (o.status !== 'বাতিল') prev.spent += Number(o.grandTotal) || 0;
        custMap.set(key, prev);
      });
      const custRoot = document.getElementById('adminSubCustomers');
      if (custRoot) {
        const list = [...custMap.values()];
        custRoot.innerHTML = list.length === 0
          ? `<p style="text-align:center; padding:32px; color:var(--ink-muted);">এখনো কোনো ক্রেতার তথ্য নেই।</p>`
          : `<table class="admin-table">
               <thead><tr><th>নাম</th><th>মোবাইল</th><th>ঠিকানা</th><th>অর্ডার</th><th>মোট ক্রয়</th></tr></thead>
               <tbody>
                 ${list.map(c => `
                   <tr>
                     <td><strong>${escapeHTML(c.name)}</strong></td>
                     <td>${escapeHTML(c.phone)}</td>
                     <td>${escapeHTML(c.address)}</td>
                     <td>${toBengaliDigits(c.count)}টি</td>
                     <td><strong>৳${c.spent}</strong></td>
                   </tr>
                 `).join('')}
               </tbody>
             </table>`;
      }

      // Subtab 3: Reviews
      const reviews = getReviews();
      const revRoot = document.getElementById('adminSubReviews');
      if (revRoot) {
        revRoot.innerHTML = reviews.length === 0
          ? `<p style="text-align:center; padding:32px; color:var(--ink-muted);">এখনো কোনো পণ্যের রিভিউ নেই। প্রোডাক্ট ডিটেইল পেজ থেকে গ্রাহক রিভিউ দিলে এখানে দেখাবে।</p>`
          : `<table class="admin-table">
               <thead><tr><th>পণ্য</th><th>গ্রাহক</th><th>রেটিং ও মন্তব্য</th><th>স্ট্যাটাস</th><th>অ্যাকশন</th></tr></thead>
               <tbody>
                 ${reviews.map((r, idx) => `
                   <tr>
                     <td><strong>${escapeHTML(r.productName || String(r.productId))}</strong></td>
                     <td>${escapeHTML(r.name)}</td>
                     <td><span style="color:var(--accent-honey);">${'★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)))}</span><br><span style="font-size:13px;">${escapeHTML(r.comment)}</span></td>
                     <td>
                       <button type="button" class="js-toggle-review ${r.approved !== false ? 'admin-pill-in' : 'admin-pill-out'}" data-idx="${idx}">
                         ${r.approved !== false ? 'প্রকাশিত' : 'লুকানো'}
                       </button>
                     </td>
                     <td><button type="button" class="btn-secondary js-del-review" data-idx="${idx}" style="padding:6px 10px; font-size:12px; color:#9B3B18; border-color:#9B3B18;">মুছুন</button></td>
                   </tr>
                 `).join('')}
               </tbody>
             </table>`;
      }
    }

    function renderSettingsForm() {
      const s = getSettings();
      const cfg = getSiteConfig();
      document.getElementById('setDhakaCharge').value = s.dhakaCharge;
      document.getElementById('setOutsideCharge').value = s.outsideCharge;
      document.getElementById('setFreeThreshold').value = s.freeThreshold;

      document.getElementById('setHotline').value = cfg.brand.hotline || '';
      document.getElementById('setWhatsapp').value = cfg.brand.whatsapp || '';
      document.getElementById('setEmail').value = cfg.brand.email || '';
      document.getElementById('setHours').value = cfg.brand.hours || '';
      document.getElementById('setAddress').value = cfg.brand.address || '';
      document.getElementById('setFooterDesc').value = cfg.brand.footerDesc || '';

      document.getElementById('setBkash').value = cfg.payment.bkash || '';
      document.getElementById('setNagad').value = cfg.payment.nagad || '';
      document.getElementById('setRocket').value = cfg.payment.rocket || '';
      document.getElementById('setUpay').value = cfg.payment.upay || '';
      document.getElementById('setBankInfo').value = cfg.payment.bankInfo || '';
    }

    function renderAll() {
      updateNavCounts();
      renderKPIs();
      renderOverview();
      renderOrdersTable();
      renderProductsTable();
      renderHomepageForm();
      renderCustomersTab();
      renderSettingsForm();
    }

    function addDemoOrder() {
      const prods = getProducts();
      const p1 = prods.find(p => (p.category_slugs || []).includes('ghee')) || prods[0];
      const p2 = prods.find(p => (p.category_slugs || []).includes('honey')) || prods[1] || prods[0];
      const orders = getOrders();
      const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      const items = [
        { id: p1.id, name: p1.name, price: p1.price, thumbnail: p1.thumbnail, qty: 1 },
        { id: p2.id, name: p2.name, price: p2.price, thumbnail: p2.thumbnail, qty: 1 }
      ];
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const settings = getSettings();
      const deliveryCharge = subtotal >= settings.freeThreshold ? 0 : settings.dhakaCharge;
      orders.unshift({
        orderId,
        date: new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        customer: { name: 'হামীম মাহমুদ (ডেমো)', phone: '01963118484', address: 'ধানমন্ডি, ঢাকা', area: 'ঢাকার ভিতরে' },
        items,
        subtotal,
        deliveryCharge,
        grandTotal: subtotal + deliveryCharge,
        payment: { method: 'cod', label: 'ক্যাশ অন ডেলিভারি', senderNumber: '', trxId: '' },
        status: STATUS_OPTIONS[0]
      });
      saveOrders(orders);
      renderAll();
      showToast(`নমুনা অর্ডার ${orderId} যোগ করা হয়েছে!`);
    }

    function bindWorkspaceEvents() {
      document.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.js-admin-tab, .js-switch-admin-tab');
        if (tabBtn) {
          switchTab(tabBtn.dataset.tab);
          return;
        }

        const subBtn = e.target.closest('.js-cust-subtab');
        if (subBtn) {
          document.querySelectorAll('.js-cust-subtab').forEach(b => b.classList.toggle('active', b === subBtn));
          document.getElementById('adminSubInquiries').hidden = subBtn.dataset.subtab !== 'inquiries';
          document.getElementById('adminSubCustomers').hidden = subBtn.dataset.subtab !== 'customers';
          document.getElementById('adminSubReviews').hidden = subBtn.dataset.subtab !== 'reviews';
          return;
        }

        if (e.target.id === 'adminAddDemoOrderBtn' || e.target.closest('.js-create-demo-order')) {
          addDemoOrder();
          return;
        }

        if (e.target.id === 'adminExportOrdersBtn') {
          const blob = new Blob([JSON.stringify(getOrders(), null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'deshiroots-orders.json';
          a.click();
          showToast('অর্ডার তালিকা JSON ডাউনলোড শুরু হয়েছে।');
          return;
        }

        const viewOrder = e.target.closest('.js-view-order');
        if (viewOrder) {
          const ord = getOrders().find(o => o.orderId === viewOrder.dataset.orderId);
          if (!ord) return;
          document.getElementById('adminOrderDetailBody').innerHTML = `
            <div style="display:grid; gap:10px; font-size:14px;">
              <div><strong>অর্ডার আইডি:</strong> ${escapeHTML(ord.orderId)} (${escapeHTML(ord.date || '')})</div>
              <div><strong>ক্রেতা:</strong> ${escapeHTML(ord.customer?.name || '')} • ${escapeHTML(ord.customer?.phone || '')}</div>
              <div><strong>ঠিকানা:</strong> ${escapeHTML(ord.customer?.address || '')} (${escapeHTML(ord.customer?.area || '')})</div>
              <div><strong>পেমেন্ট:</strong> ${escapeHTML(ord.payment?.label || 'COD')} ${ord.payment?.senderNumber ? `• নম্বর: ${escapeHTML(ord.payment.senderNumber)}` : ''} ${ord.payment?.trxId ? `• TrxID: ${escapeHTML(ord.payment.trxId)}` : ''}</div>
              <div style="border-top:1px solid var(--border-subtle); padding-top:10px;">
                <strong>পণ্যসমূহ:</strong>
                ${(ord.items || []).map(i => `<div style="display:flex; justify-content:space-between; margin-top:4px;"><span>${escapeHTML(i.name)} &times; ${i.qty}</span><strong>৳${i.price * i.qty}</strong></div>`).join('')}
              </div>
              <div style="border-top:1px solid var(--border-subtle); padding-top:8px; display:flex; justify-content:space-between;">
                <span>ডেলিভারি চার্জ:</span><strong>৳${ord.deliveryCharge || 0}</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:17px; color:var(--brand-forest);">
                <strong>সর্বমোট:</strong><strong>৳${ord.grandTotal}</strong>
              </div>
            </div>
          `;
          document.getElementById('adminOrderDetailModal').classList.add('open');
          return;
        }

        if (e.target.id === 'closeAdminOrderDetailModal' || e.target.id === 'adminOrderDetailModal') {
          document.getElementById('adminOrderDetailModal').classList.remove('open');
          return;
        }

        const delOrder = e.target.closest('.js-del-order');
        if (delOrder) {
          const oid = delOrder.dataset.orderId;
          saveOrders(getOrders().filter(o => o.orderId !== oid));
          renderAll();
          showToast(`অর্ডার ${oid} মুছে ফেলা হয়েছে।`);
          return;
        }

        const stockBtn = e.target.closest('.js-toggle-stock');
        if (stockBtn) {
          const id = stockBtn.dataset.id;
          const p = getProducts().find(x => String(x.id) === String(id));
          if (!p) return;
          const overrides = getProductOverrides();
          overrides[String(id)] = { ...(overrides[String(id)] || {}), in_stock: !(p.in_stock !== false) };
          saveProductOverrides(overrides);
          renderAll();
          showToast(`"${p.name}"-এর স্টক স্ট্যাটাস আপডেট হয়েছে।`);
          return;
        }

        const delProd = e.target.closest('.js-del-prod');
        if (delProd) {
          const id = String(delProd.dataset.id);
          saveCustomProducts(getCustomProducts().filter(x => String(x.id) !== id));
          const overrides = getProductOverrides();
          overrides[id] = { ...(overrides[id] || {}), deleted: true };
          saveProductOverrides(overrides);
          renderAll();
          showToast('পণ্যটি তালিকা থেকে সরানো হয়েছে।');
          return;
        }

        const editProd = e.target.closest('.js-edit-prod');
        if (editProd) {
          const p = getProducts().find(x => String(x.id) === String(editProd.dataset.id));
          if (!p) return;
          document.getElementById('adminProdModalHeading').textContent = 'পণ্য সম্পাদনা করুন';
          document.getElementById('editProdId').value = p.id;
          document.getElementById('prodNameInput').value = p.name;
          document.getElementById('prodCatInput').value = (p.category_slugs && p.category_slugs[0]) || 'ghee';
          document.getElementById('prodPriceInput').value = p.price;
          document.getElementById('prodRegPriceInput').value = p.regular_price || p.price;
          document.getElementById('prodDescInput').value = p.short_description || '';
          document.getElementById('prodFullDescInput').value = p.description || '';
          document.getElementById('prodImgPreset').value = '';
          document.getElementById('prodImgInput').value = p.thumbnail || 'assets/images/dr-khalisha-honey.jpg';
          document.getElementById('prodImgPreview').src = sanitizeUrl(p.thumbnail);
          document.getElementById('adminProductModal').classList.add('open');
          return;
        }

        if (e.target.id === 'adminOpenNewProdBtn') {
          document.getElementById('adminProdModalHeading').textContent = 'নতুন পণ্য যোগ করুন';
          document.getElementById('adminProductForm').reset();
          document.getElementById('editProdId').value = '';
          document.getElementById('prodImgPreset').value = '';
          document.getElementById('prodImgInput').value = 'assets/images/dr-khalisha-honey.jpg';
          document.getElementById('prodImgPreview').src = 'assets/images/dr-khalisha-honey.jpg';
          document.getElementById('adminProductModal').classList.add('open');
          return;
        }

        if (e.target.id === 'closeAdminProdModal' || e.target.id === 'adminProductModal') {
          document.getElementById('adminProductModal').classList.remove('open');
          return;
        }

        const toggleInq = e.target.closest('.js-toggle-inquiry');
        if (toggleInq) {
          const list = getInquiries();
          const idx = Number(toggleInq.dataset.idx);
          if (list[idx]) {
            list[idx].resolved = !list[idx].resolved;
            saveInquiries(list);
            renderAll();
          }
          return;
        }

        const delInq = e.target.closest('.js-del-inquiry');
        if (delInq) {
          const list = getInquiries();
          list.splice(Number(delInq.dataset.idx), 1);
          saveInquiries(list);
          renderAll();
          showToast('বার্তাটি মুছে ফেলা হয়েছে।');
          return;
        }

        const toggleRev = e.target.closest('.js-toggle-review');
        if (toggleRev) {
          const list = getReviews();
          const idx = Number(toggleRev.dataset.idx);
          if (list[idx]) {
            list[idx].approved = list[idx].approved === false;
            saveReviews(list);
            renderCustomersTab();
          }
          return;
        }

        const delRev = e.target.closest('.js-del-review');
        if (delRev) {
          const list = getReviews();
          list.splice(Number(delRev.dataset.idx), 1);
          saveReviews(list);
          renderCustomersTab();
          showToast('রিভিউটি মুছে ফেলা হয়েছে।');
          return;
        }

        if (e.target.id === 'adminResetHomepageBtn') {
          const cfg = getSiteConfig();
          cfg.homepage = getDefaultSiteConfig().homepage;
          cfg.announcement = getDefaultSiteConfig().announcement;
          saveSiteConfig(cfg);
          renderHomepageForm();
          showToast('হোমপেজ ও ব্যানার ডিফল্টে ফিরিয়ে আনা হয়েছে।');
          return;
        }

        if (e.target.id === 'adminResetStoreBtn' || e.target.id === 'adminSecurityResetBtn') {
          resetAdminStore();
          renderAll();
          showToast('সব পণ্য ও সেটিংস ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে।');
          return;
        }

        if (e.target.id === 'adminFullBackupBtn') {
          const payload = {
            exportedAt: new Date().toISOString(),
            orders: getOrders(),
            customProducts: getCustomProducts(),
            productOverrides: getProductOverrides(),
            settings: getSettings(),
            siteConfig: getSiteConfig(),
            inquiries: getInquiries(),
            reviews: getReviews()
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `deshiroots-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          showToast('সম্পূর্ণ স্টোর ব্যাকআপ ডাউনলোড হচ্ছে।');
        }
      });

      document.addEventListener('change', (e) => {
        const sel = e.target.closest('.js-order-status-select');
        if (sel) {
          const oid = sel.dataset.orderId;
          const orders = getOrders().map(o => o.orderId === oid ? { ...o, status: sel.value } : o);
          saveOrders(orders);
          renderKPIs();
          renderOverview();
          showToast(`অর্ডার ${oid}-এর স্ট্যাটাস "${sel.value}" করা হয়েছে।`);
          return;
        }

        const priceIn = e.target.closest('.js-inline-price');
        if (priceIn) {
          const id = String(priceIn.dataset.id);
          const val = Math.max(1, parseInt(priceIn.value, 10) || 1);
          const overrides = getProductOverrides();
          overrides[id] = { ...(overrides[id] || {}), price: val };
          saveProductOverrides(overrides);
          renderKPIs();
          renderOverview();
          showToast(`মূল্য ৳${val} হিসেবে সংরক্ষণ করা হয়েছে।`);
        }
      });

      document.getElementById('prodImgPreset')?.addEventListener('change', (e) => {
        if (e.target.value) {
          document.getElementById('prodImgInput').value = e.target.value;
          document.getElementById('prodImgPreview').src = sanitizeUrl(e.target.value);
        }
      });

      document.getElementById('prodImgInput')?.addEventListener('input', (e) => {
        document.getElementById('prodImgPreview').src = sanitizeUrl(e.target.value);
      });

      document.getElementById('adminOrderSearch')?.addEventListener('input', renderOrdersTable);
      document.getElementById('adminOrderStatusFilter')?.addEventListener('change', renderOrdersTable);
      document.getElementById('adminProdSearch')?.addEventListener('input', renderProductsTable);
      document.getElementById('adminProdCatFilter')?.addEventListener('change', renderProductsTable);
      document.getElementById('adminProdStockFilter')?.addEventListener('change', renderProductsTable);

      document.getElementById('adminProductForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('editProdId').value.trim();
        const name = document.getElementById('prodNameInput').value.trim();
        const catSlug = document.getElementById('prodCatInput').value;
        const catName = CATEGORY_NAMES[catSlug] || catSlug;
        const price = Math.max(1, parseInt(document.getElementById('prodPriceInput').value, 10) || 100);
        const regPrice = Math.max(price, parseInt(document.getElementById('prodRegPriceInput').value, 10) || price);
        const img = sanitizeUrl(document.getElementById('prodImgInput').value.trim());
        const shortDesc = document.getElementById('prodDescInput').value.trim() || 'DeshiRoots-এর ১০০% খাঁটি ও প্রাকৃতিক পণ্য।';
        const fullDesc = document.getElementById('prodFullDescInput').value.trim() || shortDesc;

        if (editId) {
          const overrides = getProductOverrides();
          overrides[editId] = {
            ...(overrides[editId] || {}),
            name,
            price,
            regular_price: regPrice,
            categories: [catName],
            category_slugs: [catSlug],
            thumbnail: img,
            images: [img],
            short_description: shortDesc,
            description: fullDesc
          };
          saveProductOverrides(overrides);
          showToast(`"${name}" সফলভাবে আপডেট হয়েছে!`);
        } else {
          const custom = getCustomProducts();
          const newId = Date.now();
          custom.unshift({
            id: newId,
            name,
            slug: 'custom-' + newId,
            price,
            regular_price: regPrice,
            on_sale: regPrice > price,
            discount_percent: regPrice > price ? Math.round(((regPrice - price) / regPrice) * 100) : 0,
            categories: [catName],
            category_slugs: [catSlug],
            images: [img],
            thumbnail: img,
            rating: 5.0,
            review_count: 1,
            in_stock: true,
            short_description: shortDesc,
            description: fullDesc
          });
          saveCustomProducts(custom);
          showToast(`নতুন পণ্য "${name}" যোগ করা হয়েছে!`);
        }
        document.getElementById('adminProductModal').classList.remove('open');
        renderAll();
      });

      document.getElementById('adminHomepageForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const cfg = getSiteConfig();
        cfg.announcement = {
          enabled: document.getElementById('hpAnnounceEnabled').checked,
          text: document.getElementById('hpAnnounceText').value.trim()
        };
        cfg.homepage.promoBanner = {
          ...cfg.homepage.promoBanner,
          visible: document.getElementById('hpPromoVisible').checked,
          image: sanitizeUrl(document.getElementById('hpPromoImage').value.trim(), 'assets/images/home-promo-banner.jpg'),
          href: sanitizeUrl(document.getElementById('hpPromoHref').value.trim(), 'shop.html')
        };
        cfg.homepage.dealsSection = {
          visible: document.getElementById('hpDealsVisible').checked,
          eyebrow: document.getElementById('hpDealsEyebrow').value.trim(),
          title: document.getElementById('hpDealsTitle').value.trim()
        };
        cfg.homepage.heroSlides = (cfg.homepage.heroSlides || []).map((s, idx) => ({
          ...s,
          image: sanitizeUrl(document.getElementById(`slideImg${idx}`)?.value.trim(), s.image),
          ctaText: document.getElementById(`slideCtaText${idx}`)?.value.trim() || s.ctaText,
          ctaHref: sanitizeUrl(document.getElementById(`slideCtaHref${idx}`)?.value.trim(), 'shop.html'),
          customHeadline: document.getElementById(`slideHeadline${idx}`)?.value.trim() || ''
        }));
        saveSiteConfig(cfg);
        showToast('হোমপেজ ও ব্যানার সেটিংস লাইভ আপডেট হয়েছে!');
      });

      document.getElementById('adminSettingsForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        saveSettings({
          dhakaCharge: Math.max(0, parseInt(document.getElementById('setDhakaCharge').value, 10) || 0),
          outsideCharge: Math.max(0, parseInt(document.getElementById('setOutsideCharge').value, 10) || 0),
          freeThreshold: Math.max(0, parseInt(document.getElementById('setFreeThreshold').value, 10) || 0)
        });
        const cfg = getSiteConfig();
        cfg.brand = {
          hotline: document.getElementById('setHotline').value.trim(),
          whatsapp: document.getElementById('setWhatsapp').value.replace(/[^\d]/g, ''),
          email: document.getElementById('setEmail').value.trim(),
          hours: document.getElementById('setHours').value.trim(),
          address: document.getElementById('setAddress').value.trim(),
          footerDesc: document.getElementById('setFooterDesc').value.trim()
        };
        cfg.payment = {
          bkash: document.getElementById('setBkash').value.trim(),
          nagad: document.getElementById('setNagad').value.trim(),
          rocket: document.getElementById('setRocket').value.trim(),
          upay: document.getElementById('setUpay').value.trim(),
          bankInfo: document.getElementById('setBankInfo').value.trim()
        };
        saveSiteConfig(cfg);
        renderAll();
        showToast('ডেলিভারি চার্জ, যোগাযোগ ও পেমেন্ট সেটিংস সংরক্ষণ হয়েছে!');
      });

      document.getElementById('adminChangePassForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cur = document.getElementById('secCurrentPass').value;
        const nextP = document.getElementById('secNewPass').value;
        const confP = document.getElementById('secConfirmPass').value;
        const curHash = await sha256Hex(AUTH_SALT + cur);
        if (curHash !== getStoredHash()) {
          showToast('বর্তমান পাসওয়ার্ডটি সঠিক নয়!');
          return;
        }
        if (nextP.length < 6 || nextP !== confP) {
          showToast('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে এবং উভয় ঘরে মিলতে হবে।');
          return;
        }
        const newHash = await sha256Hex(AUTH_SALT + nextP);
        localStorage.setItem(CRED_KEY, JSON.stringify({ hash: newHash }));
        e.target.reset();
        showToast('অ্যাডমিন পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!');
      });

      document.getElementById('adminRestoreFileInput')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result || '{}'));
            if (!data || typeof data !== 'object') throw new Error('Invalid JSON');
            if (Array.isArray(data.orders)) {
              saveOrders(data.orders.filter(o => o && typeof o === 'object' && o.orderId));
            }
            if (Array.isArray(data.customProducts)) {
              const cleanCustom = data.customProducts
                .filter(p => p && typeof p === 'object' && p.name)
                .map(p => ({
                  ...p,
                  thumbnail: sanitizeUrl(p.thumbnail),
                  images: Array.isArray(p.images) ? p.images.map(u => sanitizeUrl(u)) : [sanitizeUrl(p.thumbnail)],
                  price: Math.max(1, Number(p.price) || 1),
                  regular_price: Math.max(1, Number(p.regular_price) || Number(p.price) || 1)
                }));
              saveCustomProducts(cleanCustom);
            }
            if (data.productOverrides && typeof data.productOverrides === 'object' && !Array.isArray(data.productOverrides)) {
              const cleanOv = {};
              Object.entries(data.productOverrides).forEach(([k, v]) => {
                if (v && typeof v === 'object') {
                  const nextV = { ...v };
                  if (nextV.thumbnail) nextV.thumbnail = sanitizeUrl(nextV.thumbnail);
                  if (Array.isArray(nextV.images)) nextV.images = nextV.images.map(u => sanitizeUrl(u));
                  cleanOv[String(k)] = nextV;
                }
              });
              saveProductOverrides(cleanOv);
            }
            if (data.settings && typeof data.settings === 'object') {
              saveSettings({
                dhakaCharge: Math.max(0, Number(data.settings.dhakaCharge) || 0),
                outsideCharge: Math.max(0, Number(data.settings.outsideCharge) || 0),
                freeThreshold: Math.max(0, Number(data.settings.freeThreshold) || 0)
              });
            }
            if (data.siteConfig && typeof data.siteConfig === 'object') {
              const sc = data.siteConfig;
              const defSc = getDefaultSiteConfig();
              if (sc.brand && sc.brand.whatsapp) sc.brand.whatsapp = String(sc.brand.whatsapp).replace(/[^\d]/g, '');
              if (sc.homepage?.promoBanner) {
                sc.homepage.promoBanner.image = sanitizeUrl(sc.homepage.promoBanner.image, defSc.homepage.promoBanner.image);
                sc.homepage.promoBanner.href = sanitizeUrl(sc.homepage.promoBanner.href, 'shop.html');
              }
              if (Array.isArray(sc.homepage?.heroSlides)) {
                sc.homepage.heroSlides = sc.homepage.heroSlides.map((s, idx) => ({
                  ...(defSc.homepage.heroSlides[idx] || {}),
                  ...s,
                  image: sanitizeUrl(s?.image, defSc.homepage.heroSlides[idx]?.image || 'assets/images/hero-podium-trio.jpg'),
                  ctaHref: sanitizeUrl(s?.ctaHref, 'shop.html')
                }));
              }
              saveSiteConfig(sc);
            }
            if (Array.isArray(data.inquiries)) {
              saveInquiries(data.inquiries.filter(m => m && typeof m === 'object' && m.name));
            }
            if (Array.isArray(data.reviews)) {
              saveReviews(data.reviews.filter(r => r && typeof r === 'object' && r.name));
            }
            renderAll();
            showToast('ব্যাকআপ থেকে সব ডেটা রিস্টোর করা হয়েছে!');
          } catch {
            showToast('অবৈধ JSON ব্যাকআপ ফাইল!');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    if (isSessionValid()) {
      showWorkspace();
    } else {
      showAuthGate();
    }
  });
})();
