/**
 * DeshiRoots — Admin Storefront Control Panel Engine
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const app = window.DeshiRootsApp;
    if (!app || !document.getElementById('adminKpiGrid')) return;

    const {
      getProducts, getOrders, saveOrders, getCustomProducts, saveCustomProducts,
      getProductOverrides, saveProductOverrides, getSettings, saveSettings,
      resetAdminStore, searchProducts, CATEGORY_NAMES, toBengaliDigits, escapeHTML, showToast
    } = app;

    const STATUS_OPTIONS = [
      'প্রসেসিং (ক্যাশ অন ডেলিভারি)',
      'নিশ্চিত করা হয়েছে',
      'ডেলিভারির পথে',
      'ডেলিভারি সম্পন্ন',
      'বাতিল'
    ];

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
        settings: 'adminTabSettings'
      };
      Object.entries(panels).forEach(([key, id]) => {
        const el = document.getElementById(id);
        if (!el) return;
        const isTarget = key === tabName;
        el.classList.toggle('active', isTarget);
        el.hidden = !isTarget;
      });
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
              <div style="width:${pct}%; height:100%; background:linear-gradient(90deg, var(--brand-forest), #9B3B18); border-radius:99px;"></div>
            </div>
          </div>
        `;
      }).join('');

      const orders = getOrders().slice(0, 5);
      document.getElementById('adminRecentOrders').innerHTML = orders.length === 0
        ? `<div style="text-align:center; padding:30px 12px; color:var(--ink-muted);">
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
    }

    function renderOrdersTable() {
      const q = (document.getElementById('adminOrderSearch')?.value || '').trim().toLowerCase();
      const statusFilter = document.getElementById('adminOrderStatusFilter')?.value || 'all';
      const orders = getOrders().filter(o => {
        if (statusFilter !== 'all' && o.status !== statusFilter) return false;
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
              <th>মোট</th>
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
                <td><strong>৳${o.grandTotal}</strong></td>
                <td>
                  <select class="admin-input js-order-status-select" data-order-id="${escapeHTML(o.orderId)}" aria-label="অর্ডার ${escapeHTML(o.orderId)} স্ট্যাটাস">
                    ${STATUS_OPTIONS.map(st => `<option value="${escapeHTML(st)}" ${o.status === st ? 'selected' : ''}>${escapeHTML(st)}</option>`).join('')}
                  </select>
                </td>
                <td>
                  <button type="button" class="btn-secondary js-del-order" data-order-id="${escapeHTML(o.orderId)}" style="padding:6px 12px; font-size:12px; color:#9B3B18; border-color:#9B3B18;">মুছুন</button>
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
      let list = getProducts();
      if (cat !== 'all') list = list.filter(p => (p.category_slugs || []).includes(cat));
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
                <td><img src="${escapeHTML(p.thumbnail)}" alt="${escapeHTML(p.name)}" style="width:46px; height:46px; object-fit:cover; border-radius:8px; background:var(--bg-oat);"></td>
                <td><a href="product-detail.html?id=${p.id}" style="font-weight:700; color:var(--brand-forest);">${escapeHTML(p.name)}</a></td>
                <td>${escapeHTML((p.categories && p.categories[0]) || '')}</td>
                <td>
                  <input type="number" class="admin-input js-inline-price" data-id="${p.id}" value="${p.price}" min="1" aria-label="${escapeHTML(p.name)} মূল্য" style="width:92px; padding:6px 8px;">
                </td>
                <td>
                  <button type="button" class="js-toggle-stock ${p.in_stock !== false ? 'admin-pill-in' : 'admin-pill-out'}" data-id="${p.id}">
                    ${p.in_stock !== false ? 'স্টকে আছে' : 'স্টক শেষ'}
                  </button>
                </td>
                <td style="white-space:nowrap;">
                  <button type="button" class="btn-secondary js-edit-prod" data-id="${p.id}" style="padding:6px 10px; font-size:12px;">এডিট</button>
                  <button type="button" class="btn-secondary js-del-prod" data-id="${p.id}" style="padding:6px 10px; font-size:12px; color:#9B3B18; border-color:#9B3B18;">মুছুন</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    function renderSettingsForm() {
      const s = getSettings();
      document.getElementById('setDhakaCharge').value = s.dhakaCharge;
      document.getElementById('setOutsideCharge').value = s.outsideCharge;
      document.getElementById('setFreeThreshold').value = s.freeThreshold;
    }

    function renderAll() {
      renderKPIs();
      renderOverview();
      renderOrdersTable();
      renderProductsTable();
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
        customer: { name: 'হামীম মাহমুদ (ডেমো)', phone: '01911125266', address: 'ধানমন্ডি, ঢাকা', area: 'ঢাকার ভিতরে' },
        items,
        subtotal,
        deliveryCharge,
        grandTotal: subtotal + deliveryCharge,
        status: STATUS_OPTIONS[0]
      });
      saveOrders(orders);
      renderAll();
      showToast(`নমুনা অর্ডার ${orderId} যোগ করা হয়েছে!`);
    }

    // Event bindings
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.js-admin-tab, .js-switch-admin-tab');
      if (tabBtn) {
        switchTab(tabBtn.dataset.tab);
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
        const custom = getCustomProducts().filter(x => String(x.id) !== id);
        saveCustomProducts(custom);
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
        const imgSel = document.getElementById('prodImgInput');
        if ([...imgSel.options].some(o => o.value === p.thumbnail)) imgSel.value = p.thumbnail;
        document.getElementById('adminProductModal').classList.add('open');
        return;
      }

      if (e.target.id === 'adminOpenNewProdBtn') {
        document.getElementById('adminProdModalHeading').textContent = 'নতুন পণ্য যোগ করুন';
        document.getElementById('adminProductForm').reset();
        document.getElementById('editProdId').value = '';
        document.getElementById('adminProductModal').classList.add('open');
        return;
      }

      if (e.target.id === 'closeAdminProdModal' || e.target.id === 'adminProductModal') {
        document.getElementById('adminProductModal').classList.remove('open');
        return;
      }

      if (e.target.id === 'adminResetStoreBtn') {
        resetAdminStore();
        renderAll();
        showToast('সব পণ্য ও সেটিংস ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে।');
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

    document.getElementById('adminOrderSearch')?.addEventListener('input', renderOrdersTable);
    document.getElementById('adminOrderStatusFilter')?.addEventListener('change', renderOrdersTable);
    document.getElementById('adminProdSearch')?.addEventListener('input', renderProductsTable);
    document.getElementById('adminProdCatFilter')?.addEventListener('change', renderProductsTable);

    document.getElementById('adminProductForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('editProdId').value.trim();
      const name = document.getElementById('prodNameInput').value.trim();
      const catSlug = document.getElementById('prodCatInput').value;
      const catName = CATEGORY_NAMES[catSlug] || catSlug;
      const price = Math.max(1, parseInt(document.getElementById('prodPriceInput').value, 10) || 100);
      const regPrice = Math.max(price, parseInt(document.getElementById('prodRegPriceInput').value, 10) || price);
      const img = document.getElementById('prodImgInput').value;
      const desc = document.getElementById('prodDescInput').value.trim() || 'DeshiRoots-এর ১০০% খাঁটি ও প্রাকৃতিক পণ্য।';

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
          short_description: desc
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
          short_description: desc,
          description: desc
        });
        saveCustomProducts(custom);
        showToast(`নতুন পণ্য "${name}" যোগ করা হয়েছে!`);
      }
      document.getElementById('adminProductModal').classList.remove('open');
      renderAll();
    });

    document.getElementById('adminSettingsForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      saveSettings({
        dhakaCharge: Math.max(0, parseInt(document.getElementById('setDhakaCharge').value, 10) || 0),
        outsideCharge: Math.max(0, parseInt(document.getElementById('setOutsideCharge').value, 10) || 0),
        freeThreshold: Math.max(0, parseInt(document.getElementById('setFreeThreshold').value, 10) || 0)
      });
      renderAll();
      showToast('ডেলিভারি চার্জ ও সেটিংস সংরক্ষণ করা হয়েছে!');
    });

    renderAll();
  });
})();
