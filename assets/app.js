/* KM — منطق الموقع المشترك */

/* ---------- أيقونات ---------- */
const ICONS = {
  car: '<svg viewBox="0 0 24 24"><path d="M5 16.5V13l1.8-4.2A2 2 0 0 1 8.6 7.5h6.8a2 2 0 0 1 1.8 1.3L19 13v3.5"/><path d="M3.5 13h17"/><circle cx="7.5" cy="16.8" r="1.6"/><circle cx="16.5" cy="16.8" r="1.6"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M10.5 5.6h3"/><circle cx="12" cy="18" r="0.9"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5"/><path d="M6 10v9.5h12V10"/><rect x="10" y="13.5" width="4" height="6"/></svg>',
  tshirt: '<svg viewBox="0 0 24 24"><path d="M8.5 4 12 6l3.5-2 4 2.6-2 3.2-1.6-.8v9.5H8.1V9l-1.6.8-2-3.2z"/></svg>',
  sofa: '<svg viewBox="0 0 24 24"><path d="M5 12V8.6A2.1 2.1 0 0 1 7.1 6.5h9.8A2.1 2.1 0 0 1 19 8.6V12"/><path d="M3.6 12.6a1.9 1.9 0 0 1 3.8 0V15h9.2v-2.4a1.9 1.9 0 0 1 3.8 0v4.2H3.6z"/><path d="M5.4 19v-2.2M18.6 19v-2.2"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s6.2-5.5 6.2-10.2A6.2 6.2 0 0 0 5.8 10.8C5.8 15.5 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.2"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 7.6a4 4 0 0 1 7 3.2C19 15.6 12 20 12 20z"/></svg>',
  heartFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 7.6a4 4 0 0 1 7 3.2C19 15.6 12 20 12 20z"/></svg>',
  call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.2-.3.5-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.5-.3.3c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2h9.4L17.5 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 11v5M12 8.2v.1"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 8.6h3l1.4-2h7.2L17 8.6h3v10.4H4z"/><circle cx="12" cy="13.4" r="3.2"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m8 8 4-4 4 4"/><path d="M5 14v5.5h14V14"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.8-5.6 7.2-5.6s6.3 2 7.2 5.6"/></svg>'
};
const I = (n) => ICONS[n] || '';

/* ---------- أدوات ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = (n) => Number(n || 0).toLocaleString('en-US');
const money = (n) => num(n) + ' <span>ج.م</span>';
const catOf = (id) => CATEGORIES.find(c => c.id === id) || { id, name: id, icon: 'grid', enabled: false };
const sellerOf = (k) => SELLERS[k] || { name: 'بائع', since: '2025' };
/* التخزين كله في assets/storage.js — الدوال دي مجرد اختصارات */
const localAds = () => KMStore.myAds();
const allAds = () => KMStore.publicAds();   /* اللي بيظهر للناس: الموافق عليه بس */
const pluralAds = (n) => n === 1 ? 'إعلان واحد' : n === 2 ? 'إعلانين' : (n >= 3 && n <= 10) ? n + ' إعلانات' : n + ' إعلان';
const adById = (id) => KMStore.byId(id);    /* أي إعلان (عشان صاحبه يشوف حالته) */
const isFav = (id) => KMStore.isFav(id);
const toggleFav = (id) => KMStore.toggleFav(id);

function planChip(ad) {
  const p = KMStore.planOf(KMStore.ownerName(ad));
  return p.badge ? `<span class="pl pl-${p.tier}">${esc(p.badge)}</span>` : '';
}

function statusChip(ad) {
  const s = ad.status || KMStore.PENDING;
  const label = s === KMStore.APPROVED ? 'منشور' : s === KMStore.REJECTED ? 'مرفوض' : 'مستني الموافقة';
  return `<span class="st st-${s}">${label}</span>`;
}

function relDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const now = new Date();
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  if (days <= 0) return 'النهاردة';
  if (days === 1) return 'امبارح';
  if (days < 11) return 'منذ ' + days + ' أيام';
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}

function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- كروت ---------- */
function adCard(ad, opts) {
  opts = opts || {};
  const c = catOf(ad.cat);
  const badge = ad.featured ? '<span class="badge">مميز</span>'
    : (c.enabled ? '' : '<span class="badge soon-b">' + esc(c.name) + '</span>');
  return `<a class="card" href="ad.html?id=${encodeURIComponent(ad.id)}">
    <div class="card-img">
      <img src="${esc(ad.imgs[0])}" alt="${esc(ad.title)}" loading="lazy">
      ${badge}
      <span class="fav ${isFav(ad.id) ? 'on' : ''}" role="button" tabindex="0" data-fav="${esc(ad.id)}" aria-label="حفظ في المفضلة">${isFav(ad.id) ? I('heartFill') : I('heart')}</span>
    </div>
    <div class="card-body">
      <div class="price">${money(ad.price)}</div>
      <p class="card-title">${esc(ad.title)}</p>
      <div class="c-seller">${esc(KMStore.ownerName(ad))}${planChip(ad)}</div>
      <div class="meta">${I('pin')}<span class="m-place">${esc(ad.area || ad.city)}</span><i class="dot"></i><span>${relDate(ad.date)}</span></div>
      ${opts.status ? statusChip(ad) : ''}
      ${opts.del ? `<span class="del" role="button" tabindex="0" data-del="${esc(ad.id)}">${I('trash')}حذف الإعلان</span>` : ''}
    </div>
  </a>`;
}

/* مفضلة + حذف (تفويض على مستوى الصفحة) */
document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-fav]');
  if (f) {
    e.preventDefault(); e.stopPropagation();
    const id = f.dataset.fav;
    const on = toggleFav(id);
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(el => {
      el.classList.toggle('on', on);
      el.innerHTML = on ? I('heartFill') : I('heart');
    });
    toast(on ? 'اتحفظ في المفضلة' : 'اتشال من المفضلة');
    if (document.body.dataset.page === 'favorites' && !on) {
      const card = f.closest('.card'); if (card) card.remove();
      const left = document.querySelectorAll('#grid .card').length;
      document.getElementById('count').textContent = pluralAds(left);
      if (!left) location.reload();
    }
    return;
  }
  const d = e.target.closest('[data-del]');
  if (d) {
    e.preventDefault(); e.stopPropagation();
    if (!confirm('تحذف الإعلان ده؟')) return;
    KMStore.remove(d.dataset.del);
    const card = d.closest('.card'); if (card) card.remove();
    const left = document.querySelectorAll('#grid .card').length;
    const cnt = document.getElementById('count'); if (cnt) cnt.textContent = pluralAds(left);
    if (!left) location.reload();
  }
});

/* ---------- الأقسام ---------- */
function catCardsHTML() {
  return CATEGORIES.map(c => {
    const on = c.enabled;
    return `<div class="cat ${on ? 'is-on' : 'is-off'}" data-cat="${c.id}" data-on="${on ? 1 : 0}"
      role="link" tabindex="0" aria-label="${esc(c.name)}${on ? '' : ' — قريبًا'}">
      ${on ? '' : '<span class="soon">قريبًا</span>'}
      <span class="cat-ic">${I(c.icon)}</span>
      <span class="cat-name">${esc(c.name)}</span>
    </div>`;
  }).join('');
}

function bindCats(root) {
  root.querySelectorAll('.cat').forEach(el => {
    const go = () => {
      if (el.dataset.on === '1') location.href = 'listings.html?cat=' + el.dataset.cat;
      else toast('قسم ' + catOf(el.dataset.cat).name + ' هيتفتح قريبًا');
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

/* ---------- الرئيسية ---------- */
function initHome() {
  const cats = document.getElementById('cats');
  if (cats) { cats.innerHTML = catCardsHTML(); bindCats(cats); }
  const ads = allAds();
  const isPrem = (a) => KMStore.tierOf(KMStore.ownerName(a)) === 'premium';
  const feat = ads.filter(a => a.featured || isPrem(a)).slice(0, 4);
  const latest = ads.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const fEl = document.getElementById('featured'), lEl = document.getElementById('latest');
  if (fEl) fEl.innerHTML = feat.map(a => adCard(a)).join('');
  if (lEl) lEl.innerHTML = latest.map(a => adCard(a)).join('');
}

/* ---------- الإعلانات + الفلاتر ---------- */
function initListings() {
  const p = new URLSearchParams(location.search);
  const q = (p.get('q') || '').trim();
  const catId = p.get('cat') || (q ? '' : 'clothes');
  const state = {
    q, cat: catId,
    city: p.get('city') || '',
    area: p.get('area') || '',
    sort: p.get('sort') || 'new',
    min: p.get('min') || '',
    max: p.get('max') || ''
  };

  const heading = document.getElementById('page-title');
  const c = catId ? catOf(catId) : null;
  heading.textContent = q ? 'نتايج البحث' : (c ? c.name : 'كل الإعلانات');

  const chips = document.getElementById('chips');
  chips.innerHTML = CATEGORIES.map(x => x.enabled
    ? `<button class="chip ${x.id === state.cat ? 'on' : ''}" data-cat="${x.id}">${esc(x.name)}</button>`
    : `<button class="chip off" disabled>${esc(x.name)}</button>`).join('');
  chips.querySelectorAll('.chip[data-cat]').forEach(b => b.addEventListener('click', () => {
    state.cat = b.dataset.cat; state.q = '';
    const u = new URL(location.href);
    u.searchParams.set('cat', state.cat); u.searchParams.delete('q');
    history.replaceState(null, '', u);
    chips.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    render();
  }));

  const citySel = document.getElementById('city');
  const areaSel = document.getElementById('area');
  const sortSel = document.getElementById('sort');
  const minI = document.getElementById('min'), maxI = document.getElementById('max');

  citySel.innerHTML = '<option value="">كل المحافظات</option>' + CITIES.map(x => `<option ${x === state.city ? 'selected' : ''}>${esc(x)}</option>`).join('');
  function fillAreas() {
    const list = state.city ? (AREAS[state.city] || []) : [].concat.apply([], Object.values(AREAS));
    areaSel.innerHTML = '<option value="">كل المناطق</option>' + list.map(x => `<option ${x === state.area ? 'selected' : ''}>${esc(x)}</option>`).join('');
  }
  fillAreas();
  sortSel.value = state.sort;
  minI.value = state.min; maxI.value = state.max;

  citySel.addEventListener('change', () => { state.city = citySel.value; state.area = ''; fillAreas(); sync(); render(); });
  areaSel.addEventListener('change', () => { state.area = areaSel.value; sync(); render(); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; sync(); render(); });
  let t;
  [minI, maxI].forEach(el => el.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { state.min = minI.value; state.max = maxI.value; sync(); render(); }, 350);
  }));

  const resetBtn = document.getElementById('reset');
  resetBtn.addEventListener('click', () => {
    state.city = ''; state.area = ''; state.min = ''; state.max = ''; state.sort = 'new'; state.q = '';
    citySel.value = ''; fillAreas(); sortSel.value = 'new'; minI.value = ''; maxI.value = '';
    sync(); render();
  });

  function sync() {
    const u = new URL(location.href);
    ['city', 'area', 'sort', 'min', 'max'].forEach(k => { state[k] ? u.searchParams.set(k, state[k]) : u.searchParams.delete(k); });
    state.q ? u.searchParams.set('q', state.q) : u.searchParams.delete('q');
    history.replaceState(null, '', u);
    const anyFilter = state.city || state.area || state.min || state.max || state.sort !== 'new' || state.q;
    resetBtn.style.display = anyFilter ? 'inline-flex' : 'none';
  }
  sync();

  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');

  function render() {
    let rows = allAds();
    if (state.q) {
      const n = state.q.toLowerCase();
      rows = rows.filter(a => (a.title + ' ' + a.desc + ' ' + catOf(a.cat).name + ' ' + a.city + ' ' + (a.area || '')).toLowerCase().includes(n));
    }
    if (state.cat) rows = rows.filter(a => a.cat === state.cat);
    if (state.city) rows = rows.filter(a => a.city === state.city);
    if (state.area) rows = rows.filter(a => a.area === state.area);
    if (state.min) rows = rows.filter(a => a.price >= Number(state.min));
    if (state.max) rows = rows.filter(a => a.price <= Number(state.max));
    if (state.sort === 'cheap') rows.sort((a, b) => a.price - b.price);
    else if (state.sort === 'expensive') rows.sort((a, b) => b.price - a.price);
    else rows.sort((a, b) => b.date.localeCompare(a.date));

    grid.innerHTML = rows.map(a => adCard(a)).join('');
    count.textContent = pluralAds(rows.length);
    empty.style.display = rows.length ? 'none' : 'block';
    grid.style.display = rows.length ? 'grid' : 'none';
  }
  render();
}

/* ---------- صفحة الإعلان ---------- */
function initAd() {
  const id = new URLSearchParams(location.search).get('id');
  const ad = adById(id);
  const root = document.getElementById('ad-root');
  if (!ad) {
    root.innerHTML = `<div class="wrap" style="padding-top:24px"><div class="empty"><b>الإعلان مش موجود</b>يمكن صاحبه شاله أو اللينك قديم.<br><br><a class="btn btn-orange" href="index.html" style="max-width:220px;margin:0 auto">رجوع للرئيسية</a></div></div>`;
    return;
  }
  const c = catOf(ad.cat);
  const s = ad.sellerName ? { name: ad.sellerName, since: '2026' } : sellerOf(ad.seller);
  document.title = ad.title + ' — KM';
  const url = location.origin + location.pathname + '?id=' + ad.id;
  const waText = encodeURIComponent('السلام عليكم، شفت إعلانك على KM: ' + ad.title + ' (' + num(ad.price) + ' ج.م)\n' + url);
  const wa = 'https://wa.me/201094123335?text=' + waText;

  root.innerHTML = `
    <div class="gallery">
      ${ad.imgs.length > 1 ? `
      <div class="spin" id="spin">
        <img class="spin-a" id="spin-a" src="${esc(ad.imgs[0])}" alt="${esc(ad.title)}" draggable="false">
        <img class="spin-b" id="spin-b" src="${esc(ad.imgs[1] || ad.imgs[0])}" alt="" draggable="false">
        <span class="spin-tag">360°</span>
        <span class="spin-hint">امسك الصورة واسحب عشان تلف المنتج</span>
      </div>` : `<div class="gal-main"><img id="gal-img" src="${esc(ad.imgs[0])}" alt="${esc(ad.title)}"></div>`}
      ${ad.imgs.length > 1 ? `<div class="gal-thumbs">${ad.imgs.map((src, i) => `<button class="${i === 0 ? 'on' : ''}" data-i="${i}"><img src="${esc(src)}" alt=""></button>`).join('')}</div>` : ''}
    </div>
    <div class="detail">
      ${ad.status && ad.status !== 'approved' ? `<div class="owner-note">${ad.status === 'rejected' ? 'الإعلان ده مرفوض ومش ظاهر للناس.' : 'الإعلان ده مستني موافقة الإدارة ومش ظاهر للناس.'}</div>` : ''}
      <div class="d-head">
        <div class="d-price">${money(ad.price)}</div>
        <span class="fav big ${isFav(ad.id) ? 'on' : ''}" role="button" tabindex="0" data-fav="${esc(ad.id)}" aria-label="حفظ في المفضلة">${isFav(ad.id) ? I('heartFill') : I('heart')}</span>
      </div>
      <h1 class="d-title">${esc(ad.title)}</h1>
      <div class="tags">
        <span class="tag">${I(c.icon)}${esc(c.name)}</span>
        <span class="tag">${I('pin')}${esc(ad.area ? ad.area + '، ' + ad.city : ad.city)}</span>
        <span class="tag o">${relDate(ad.date)}</span>
      </div>
      <p class="desc">${esc(ad.desc)}</p>
      <div class="seller">
        <div class="avatar">${esc(s.name.slice(0, 1))}</div>
        <div>
          <div class="s-name">${esc(s.name)}</div>
          <div class="s-sub">عضو من ${esc(s.since)} · بيبيع في ${esc(c.name)}</div>
        </div>
        <span class="verified">${I('check')}موثّق</span>
      </div>
      <div class="cta">
        <a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${I('wa')}واتساب</a>
        <a class="btn btn-call" href="tel:+201094123335">${I('call')}اتصال</a>
      </div>
      <div class="cta-row">
        <button class="btn btn-ghost" id="share-btn">${I('share')}شارك</button>
        <a class="btn btn-ghost" href="listings.html?cat=${encodeURIComponent(ad.cat)}">${I('grid')}نفس القسم</a>
      </div>
      <details class="safety">
        <summary>نصايح السلامة</summary>
        <p class="safety-lead">اقرأ نصايح السلامة دي عشان تتعامل بأمان</p>
        <ul>
          <li>اتقابل مع البائع أو المشتري في مكان عام وآمن زي مول أو محطة مترو أو كافيه</li>
          <li>عاين الحاجة كويس قبل ما تدفع</li>
          <li>ماتدفعش عربون ولا تحوّل فلوس قبل ما تشوف الحاجة بنفسك</li>
          <li>ماتشاركش بياناتك الشخصية ولا بيانات حسابك البنكي</li>
        </ul>
      </details>
    </div>`;

  /* ---------- عارض 360: اسحب الصورة تلف ---------- */
  (function initSpin() {
    const spin = document.getElementById('spin');
    if (!spin) return;
    const frames = ad.imgs, n = frames.length;
    const imgA = document.getElementById('spin-a'), imgB = document.getElementById('spin-b');
    const thumbs = Array.prototype.slice.call(root.querySelectorAll('.gal-thumbs button'));
    let pos = 0, dragging = false, startX = 0, startPos = 0;
    const step = n > 2 ? Math.max(9, 220 / (n - 1)) : 190;   /* بكسل لكل فريم */
    const norm = (v) => ((v % n) + n) % n;

    function paint() {
      const p = norm(pos), i = Math.floor(p), frac = p - i;
      const f1 = frames[i], f2 = frames[(i + 1) % n];
      if (imgA.getAttribute('src') !== f1) imgA.setAttribute('src', f1);
      if (imgB.getAttribute('src') !== f2) imgB.setAttribute('src', f2);
      imgB.style.opacity = frac.toFixed(3);
      const near = Math.round(p) % n;
      thumbs.forEach((t, k) => t.classList.toggle('on', k === near));
    }
    function down(e) {
      dragging = true;
      startX = e.touches ? e.touches[0].clientX : e.clientX;
      startPos = pos;
      spin.classList.add('grab');
    }
    function move(e) {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      pos = startPos + (x - startX) / step;
      paint();
      if (e.cancelable) e.preventDefault();
    }
    function up() { dragging = false; spin.classList.remove('grab'); }

    spin.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    spin.addEventListener('touchstart', down, { passive: true });
    spin.addEventListener('touchmove', move, { passive: false });
    spin.addEventListener('touchend', up);
    spin.addEventListener('touchcancel', up);
    thumbs.forEach((t, k) => t.addEventListener('click', () => { pos = k; paint(); }));
    paint();
  })();

  document.getElementById('share-btn').addEventListener('click', async () => {
    try {
      if (navigator.share) { await navigator.share({ title: ad.title, url }); return; }
      await navigator.clipboard.writeText(url); toast('اتنسخ لينك الإعلان');
    } catch (e) { toast('لينك الإعلان: ' + url); }
  });

  const more = allAds().filter(a => a.cat === ad.cat && a.id !== ad.id).slice(0, 4);
  if (more.length) {
    document.getElementById('more').innerHTML = more.map(a => adCard(a)).join('');
    document.getElementById('more-wrap').style.display = 'block';
  }
}

/* ---------- إضافة إعلان ---------- */
function initAdd() {
  const form = document.getElementById('ad-form');
  const catSel = document.getElementById('f-cat');
  const citySel = document.getElementById('f-city');
  const areaSel = document.getElementById('f-area');
  const fileIn = document.getElementById('f-imgs');
  const previews = document.getElementById('previews');
  const pick = document.getElementById('pick');
  const nameIn = document.getElementById('f-name');
  const planLine = document.getElementById('plan-line');
  const phLimit = document.getElementById('ph-limit');
  let photos = [];

  nameIn.value = KMStore.myName() || '';
  function currentName() { return (nameIn.value || '').trim() || KMStore.myName() || 'مستخدم KM'; }
  function refreshPlan() {
    const q = KMStore.quota(currentName());
    if (planLine) planLine.innerHTML = 'خطتك الحالية: <b>' + esc(q.plan.label) + '</b> · استخدمت ' + q.used + ' من ' + (q.plan.maxAds > 900 ? '∞' : q.plan.maxAds) + ' إعلان · لحد ' + q.plan.maxPhotos + ' صورة';
    if (phLimit) phLimit.textContent = 'لحد ' + q.plan.maxPhotos + ' صورة';
    return q;
  }
  nameIn.addEventListener('input', refreshPlan);
  refreshPlan();

  catSel.innerHTML = CATEGORIES.map(c => `<option value="${c.id}" ${c.enabled ? '' : 'disabled'}>${esc(c.name)}${c.enabled ? '' : ' (قريبًا)'}</option>`).join('');
  catSel.value = CATEGORIES.find(c => c.enabled).id;
  citySel.innerHTML = '<option value="">اختار المحافظة</option>' + CITIES.map(c => `<option>${esc(c)}</option>`).join('');
  areaSel.innerHTML = '<option value="">اختار المحافظة الأول</option>';

  citySel.addEventListener('change', () => {
    const list = AREAS[citySel.value] || [];
    areaSel.innerHTML = list.length
      ? '<option value="">اختار المنطقة</option>' + list.map(a => `<option>${esc(a)}</option>`).join('')
      : '<option value="">اختار المحافظة الأول</option>';
  });

  pick.addEventListener('click', () => fileIn.click());
  fileIn.addEventListener('change', async () => {
    const room = KMStore.planOf(currentName()).maxPhotos - photos.length;
    if (room <= 0) { toast('وصلت لأقصى عدد صور في خطتك'); return; }
    const files = Array.from(fileIn.files || []).slice(0, room);
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      photos.push(await shrink(f));
    }
    renderPreviews(); fileIn.value = '';
  });

  function renderPreviews() {
    previews.innerHTML = photos.map((src, i) => `<div class="pv"><img src="${src}" alt=""><button type="button" data-i="${i}" aria-label="حذف الصورة">×</button></div>`).join('');
    previews.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { photos.splice(+b.dataset.i, 1); renderPreviews(); }));
  }

  function shrink(file) {
    return new Promise(res => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 900, sc = Math.min(1, max / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          res(cv.toDataURL('image/jpeg', 0.72));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('f-title').value.trim();
    const price = Number(document.getElementById('f-price').value);
    const city = citySel.value;
    const area = areaSel.value;
    const cat = catSel.value;
    const desc = document.getElementById('f-desc').value.trim();
    if (!title) return toast('اكتب عنوان للإعلان');
    if (!price || price <= 0) return toast('اكتب سعر صحيح');
    if (!city) return toast('اختار المحافظة');
    if (!photos.length) return toast('ضيف صورة واحدة على الأقل');

    const nm = currentName();
    const q = KMStore.quota(nm);
    if (!q.ok) {
      return toast(q.plan.tier === 'free'
        ? 'وصلت لحد الإعلانات المجانية. للترقية تواصل مع الإدارة'
        : 'وصلت لحد إعلانات خطتك (' + q.plan.maxAds + '). للترقية تواصل مع الإدارة');
    }
    KMStore.setMyName(nm);

    const ad = {
      id: 'u' + Date.now(), title, price, cat, city, area,
      desc: desc || title,
      date: new Date().toISOString().slice(0, 10),
      featured: false,
      sellerName: nm,
      imgs: photos
    };
    try {
      KMStore.add(ad);
      toast('إعلانك اتبعت وهيظهر بعد موافقة الإدارة');
      setTimeout(() => location.href = 'myads.html', 1000);
    } catch (err) { toast('المساحة اتملت — جرّب صور أقل'); }
  });
}

/* ---------- المفضلة ---------- */
function initFavorites() {
  const rows = allAds().filter(a => isFav(a.id));
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  document.getElementById('count').textContent = rows.length + ' إعلان';
  if (!rows.length) { grid.style.display = 'none'; empty.style.display = 'block'; return; }
  grid.innerHTML = rows.map(a => adCard(a)).join('');
}

/* ---------- إعلاناتي ---------- */
function initMyAds() {
  const rows = KMStore.myAds().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  document.getElementById('count').textContent = rows.length + ' إعلان';
  if (!rows.length) { grid.style.display = 'none'; empty.style.display = 'block'; return; }
  grid.innerHTML = rows.map(a => adCard(a, { del: true, status: true })).join('');
}

/* ---------- تشغيل ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'home') initHome();
  if (page === 'listings') initListings();
  if (page === 'ad') initAd();
  if (page === 'add') initAdd();
  if (page === 'favorites') initFavorites();
  if (page === 'myads') initMyAds();
});
