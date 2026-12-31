/* KM — صفحة الإدارة (مراجعة الإعلانات + الاشتراكات)
   البيانات بتيجي من السيرفر (Supabase) بالمفتاح السري اللي
   بيتخزن على الجهاز ده بس. */
const pluralAds = (n) => n === 1 ? 'إعلان واحد' : n === 2 ? 'إعلانين' : (n >= 3 && n <= 10) ? n + ' إعلانات' : n + ' إعلان';

(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n || 0).toLocaleString('en-US');
  const fullDate = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const PLANS = (window.KM_CONFIG && KM_CONFIG.plans) || {};

  const gate = document.getElementById('gate');
  const keygate = document.getElementById('keygate');
  const panel = document.getElementById('panel');
  const list = document.getElementById('list');
  const subsBox = document.getElementById('subs');
  const statsBox = document.getElementById('stats');
  const emptyEl = document.getElementById('aempty');
  const errEl = document.getElementById('err');
  const codeIn = document.getElementById('code');
  const kerr = document.getElementById('kerr');
  const secretIn = document.getElementById('secret');
  const saveSecret = document.getElementById('save-secret');
  const toastEl = document.getElementById('atoast');

  let tab = KMStore.PENDING;
  let rows = [];
  let sellers = [];
  let members = null;
  let counts = { pending: 0, approved: 0, rejected: 0, total: 0 };
  let busy = false;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._h);
    toastEl._h = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function show() {
    const signed = KMStore.isAdmin();
    const keyed = KMStore.hasSecret();
    gate.style.display = signed ? 'none' : 'block';
    keygate.style.display = (signed && !keyed) ? 'block' : 'none';
    panel.style.display = (signed && keyed) ? 'block' : 'none';
    if (!signed) codeIn.value = '';
    if (signed && keyed) refresh();
  }

  /* ---------- جلب البيانات من السيرفر ---------- */
  function refresh() {
    if (busy) return;
    busy = true;
    const isSubs = tab === 'subs';
    const isStats = tab === 'stats';
    Promise.all([
      KMStore.adminCounts(),
      (isSubs || isStats) ? KMStore.adminSellers() : Promise.resolve(null),
      isStats ? KMStore.membersCount() : Promise.resolve(null),
      (isSubs || isStats) ? Promise.resolve(null) : KMStore.adminList(tab)
    ]).then((res) => {
      counts = res[0] || counts;
      if (isSubs || isStats) sellers = res[1] || [];
      if (isStats) members = res[2];
      if (!isSubs && !isStats) rows = res[3] || [];
      busy = false;
      render();
    }).catch(() => {
      busy = false;
      toast('مش عارف أجيب البيانات — اتأكد من النت');
      render();
    });
  }

  function planChip(name) {
    const p = KMStore.planOf(name);
    if (!p.badge) return '';
    return `<span class="pl pl-${p.tier}">${esc(p.badge)}</span>`;
  }

  function rowHTML(a) {
    const st = a.status || KMStore.PENDING;
    const badge = st === KMStore.APPROVED ? 'منشور' : st === KMStore.REJECTED ? 'مرفوض' : 'مستني الموافقة';
    const owner = KMStore.ownerName(a);
    return `<article class="arow">
      <img src="${esc((a.imgs && a.imgs[0]) || 'img/logo.jpg')}" alt="">
      <div class="ainfo">
        <div class="arow-top">
          <span class="aprice">${num(a.price)} <span>ج.م</span></span>
          <span class="st st-${st}">${badge}</span>
        </div>
        <div class="atitle">${esc(a.title)}</div>
        <div class="ameta">${esc(owner)}${planChip(owner)} · ${esc(a.area ? a.area + '، ' + a.city : a.city)} · ${esc(fullDate(a.date))}</div>
        <div class="aacts">
          ${st !== KMStore.APPROVED ? `<button class="ab ok" data-ok="${esc(a.id)}">موافقة</button>` : ''}
          ${st !== KMStore.REJECTED ? `<button class="ab no" data-no="${esc(a.id)}">رفض</button>` : ''}
          <button class="ab" data-feat="${esc(a.id)}" title="${a.featured ? 'شيل التمييز' : 'خليه مميز'}" aria-label="${a.featured ? 'شيل التمييز' : 'خليه مميز'}">${a.featured ? '★' : '☆'}</button>
          <button class="ab del" data-del="${esc(a.id)}">حذف</button>
          <a class="ab view" href="ad.html?id=${encodeURIComponent(a.id)}" target="_blank" rel="noopener">عرض</a>
        </div>
      </div>
    </article>`;
  }

  function renderSubs() {
    if (!sellers.length) {
      subsBox.innerHTML = '<div class="empty">مفيش مستخدمين لسه</div>';
      return;
    }
    subsBox.innerHTML = sellers.map(r => {
      const p = KMStore.planOf(r.name);
      return `<div class="subrow">
        <div class="subname">
          <b>${esc(r.name)}</b>
          <span>${pluralAds(r.ads)} · ${esc(p.label)} · لحد ${p.maxPhotos} صور</span>
        </div>
        <select data-sub="${esc(r.name)}">
          ${Object.keys(PLANS).map(k => `<option value="${k}" ${k === r.tier ? 'selected' : ''}>${esc(PLANS[k].label)}</option>`).join('')}
        </select>
      </div>`;
    }).join('');
  }

  function renderStats() {
    const paid = sellers.filter(r => r.tier && r.tier !== 'free').length;
    const cards = [
      { k: 'الأعضاء', v: members == null ? '—' : num(members) },
      { k: 'كل الإعلانات', v: num(counts.total) },
      { k: 'موافق عليها', v: num(counts.approved) },
      { k: 'بائعين مميزين', v: num(paid) }
    ];
    const rowsHTML = sellers.length
      ? sellers.map(r => {
          const label = (PLANS[r.tier] && PLANS[r.tier].label) || 'مجاني';
          return `<div class="subrow">
            <div class="subname"><b>${esc(r.name)}</b><span>${pluralAds(r.ads)} · ${esc(label)}</span></div>
            <select data-statsub="${esc(r.name)}">
              ${Object.keys(PLANS).map(k => `<option value="${k}" ${k === r.tier ? 'selected' : ''}>${esc(PLANS[k].label)}</option>`).join('')}
            </select>
          </div>`;
        }).join('')
      : '<div class="empty">مفيش بائعين لسه</div>';

    statsBox.innerHTML = `<div class="statcards">
        ${cards.map(c => `<div class="statcard"><b>${c.v}</b><span>${esc(c.k)}</span></div>`).join('')}
      </div>
      <div class="stat-head"><b>البائعين</b><span>${sellers.length} بائع</span></div>
      <div class="sublist">${rowsHTML}</div>`;
  }

  function render() {
    document.getElementById('c-pending').textContent = counts.pending;
    document.getElementById('c-approved').textContent = counts.approved;
    document.getElementById('c-rejected').textContent = counts.rejected;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));

    const isSubs = tab === 'subs';
    const isStats = tab === 'stats';
    subsBox.style.display = isSubs ? 'block' : 'none';
    statsBox.style.display = isStats ? 'block' : 'none';
    list.style.display = (isSubs || isStats) ? 'none' : 'flex';

    if (isSubs) { emptyEl.style.display = 'none'; renderSubs(); return; }
    if (isStats) { emptyEl.style.display = 'none'; renderStats(); return; }

    list.innerHTML = rows.map(rowHTML).join('');
    emptyEl.style.display = rows.length ? 'none' : 'block';
    emptyEl.textContent = tab === KMStore.PENDING ? 'مفيش إعلانات مستنية الموافقة'
      : tab === KMStore.APPROVED ? 'مفيش إعلانات موافق عليها' : 'مفيش إعلانات مرفوضة';
  }

  /* ---------- الدخول ---------- */
  document.getElementById('enter').addEventListener('click', () => {
    if (KMStore.login(codeIn.value)) { errEl.textContent = ''; show(); }
    else errEl.textContent = 'الكود غلط، جرّب تاني.';
  });
  codeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') document.getElementById('enter').click(); });

  saveSecret.addEventListener('click', () => {
    const v = secretIn.value.trim();
    if (!v) { kerr.textContent = 'الصق المفتاح السري الأول'; return; }
    kerr.textContent = '';
    saveSecret.disabled = true;
    KMStore.checkSecret(v).then((ok) => {
      saveSecret.disabled = false;
      if (!ok) { kerr.textContent = 'المفتاح مش صح، جرّب تاني.'; return; }
      KMStore.setSecret(v);
      secretIn.value = '';
      toast('اتحفظ المفتاح على الجهاز ده');
      show();
    });
  });
  secretIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveSecret.click(); });

  document.getElementById('change-secret').addEventListener('click', () => {
    KMStore.clearSecret();
    show();
  });

  document.getElementById('logout').addEventListener('click', () => { KMStore.logout(); show(); toast('اتقفلت جلسة الإدارة'); });

  document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    rows = []; sellers = []; members = null;
    render();
    refresh();
  }));

  /* ---------- أزرار المراجعة ---------- */
  list.addEventListener('click', (e) => {
    const ok = e.target.closest('[data-ok]');
    const no = e.target.closest('[data-no]');
    const feat = e.target.closest('[data-feat]');
    const del = e.target.closest('[data-del]');

    if (ok) {
      KMStore.adminSet(ok.dataset.ok, { status: KMStore.APPROVED })
        .then(done => { toast(done ? 'الإعلان اتنشر' : 'مش اتحفظ'); refresh(); });
      return;
    }
    if (no) {
      KMStore.adminSet(no.dataset.no, { status: KMStore.REJECTED })
        .then(done => { toast(done ? 'الإعلان اترفض' : 'مش اتحفظ'); refresh(); });
      return;
    }
    if (feat) {
      const id = feat.dataset.feat;
      const cur = rows.find(a => a.id === id);
      const next = !(cur && cur.featured);
      KMStore.adminSet(id, { featured: next })
        .then(done => { toast(done ? (next ? 'الإعلان بقى مميز' : 'اتشال التمييز') : 'مش اتحفظ'); refresh(); });
      return;
    }
    if (del) {
      if (!confirm('تحذف الإعلان ده نهائيًا؟')) return;
      KMStore.adminRemove(del.dataset.del).then(done => { toast(done ? 'الإعلان اتحذف' : 'مش اتحذف'); refresh(); });
    }
  });

  statsBox.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-statsub]');
    if (!sel) return;
    KMStore.setTier(sel.dataset.statsub, sel.value).then(ok => {
      toast(ok ? 'اتغير اشتراك ' + sel.dataset.statsub : 'مش اتحفظ — اتأكد من المفتاح السري');
      refresh();
    });
  });

  subsBox.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-sub]');
    if (!sel) return;
    KMStore.setTier(sel.dataset.sub, sel.value).then(ok => {
      toast(ok ? 'اتغير اشتراك ' + sel.dataset.sub : 'مش اتحفظ — اتأكد من المفتاح السري');
      refresh();
    });
  });

  /* بنستنى البيانات الأول، وبعدين نظهر الشاشة المناسبة */
  if (KMStore.ready) KMStore.ready(show); else show();
})();
