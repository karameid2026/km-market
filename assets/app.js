/* كرم ميديا — منطق الموقع المشترك */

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
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="11" height="11" rx="2.2"/><path d="M9 20h9a2 2 0 0 0 2-2V9"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="6.4"/><path d="m16 16 4 4"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.8-5.6 7.2-5.6s6.3 2 7.2 5.6"/></svg>'
};
const I = (n) => ICONS[n] || '';

/* ---------- أدوات ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = (n) => Number(n || 0).toLocaleString('ar-EG');
const AR_D = '٠١٢٣٤٥٦٧٨٩';
const arNum = (v) => String(v).replace(/[0-9]/g, d => AR_D[+d]);
const money = (n) => num(n) + ' <span>ج.م</span>';
/* صورة بديلة بحتة (KM) لأي إعلان من غير صورة — مش اللوجو القديم */
const PH = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><rect width='240' height='240' fill='#0B2A5B'/><text x='120' y='150' font-family='Cairo,Arial,sans-serif' font-size='76' font-weight='900' fill='#F0B429' text-anchor='middle'>KM</text></svg>");
const imgOf = (a, i) => { const arr = (a && a.imgs) || []; const v = arr[i || 0]; return (typeof v === 'string' && v) ? v : PH; };
const catOf = (id) => CATEGORIES.find(c => c.id === id) || { id, name: 'أخرى', icon: 'grid', enabled: false };
const sellerOf = (k) => SELLERS[k] || { name: 'بائع', since: '2026' };
/* التخزين كله في assets/storage.js — الدوال دي مجرد اختصارات */
const localAds = () => KMStore.myAds();
const allAds = () => KMStore.publicAds();   /* اللي بيظهر للناس: الموافق عليه بس */
const pluralAds = (n) => n === 1 ? 'إعلان واحد' : n === 2 ? 'إعلانين' : (n >= 3 && n <= 10) ? n + ' إعلانات' : n + ' إعلان';
const adById = (id) => KMStore.byId(id);    /* أي إعلان (عشان صاحبه يشوف حالته) */
const isFav = (id) => KMStore.isFav(id);
const toggleFav = (id) => KMStore.toggleFav(id);

const COND_LABEL = { new: 'جديد', used: 'مستعمل' };
const condOf = (ad) => (ad && ad.cond === 'new' ? 'new' : 'used');
const WA_NUMBER = '201094123335';

/* ---------- أرقام التليفون ----------
   بنخزّن الرقم بصيغة محلية موحّدة 01xxxxxxxxx،
   وبنعرضه/بنستخدمه بصيغة دولية 20xxxxxxxxxx. */
function phoneNorm(v) {
  let s = String(v == null ? '' : v).replace(/[^\d+]/g, '');
  s = s.replace(/^\+/, '');
  if (s.indexOf('00') === 0) s = s.slice(2);          /* 0020… */
  if (s.indexOf('20') === 0 && s.length >= 12) s = s.slice(2);   /* 20… */
  if (/^0?1\d{9}$/.test(s)) return '0' + s.replace(/^0/, '');
  return '';
}
function phoneIntl(v) {                /* 2010xxxxxxx للواتساب والاتصال */
  const l = phoneNorm(v);
  return l ? '20' + l.slice(1) : '';
}
function phonePretty(v) {              /* +20 101 234 5678 */
  const l = phoneNorm(v);
  return l ? '+20 ' + l.slice(1, 4) + ' ' + l.slice(4, 7) + ' ' + l.slice(7) : '';
}

/* ---------- مودال تأكيد بشكل الموقع ---------- */
function kmConfirm(opts) {
  opts = opts || {};
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'km-modal';
    wrap.innerHTML = `<div class="km-modal-box">
      <h3>${esc(opts.title || 'متأكد؟')}</h3>
      <p>${esc(opts.text || '')}</p>
      <div class="km-modal-btns">
        <button class="km-modal-ok" type="button">${esc(opts.ok || 'تمام')}</button>
        <button class="km-modal-no" type="button">${esc(opts.no || 'إلغاء')}</button>
      </div></div>`;
    document.body.appendChild(wrap);
    const done = (v) => { wrap.remove(); resolve(v); };
    wrap.querySelector('.km-modal-ok').addEventListener('click', () => done(true));
    wrap.querySelector('.km-modal-no').addEventListener('click', () => done(false));
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) done(false); });
  });
}

/* ---------- بحث متسامح ----------
   بيتجاهل التشكيل وحروف الألف والياء والتاء المربوطة،
   وبيسمح بغلطة حرف أو حرفين، وبيشتغل بالكلمة الناقصة كمان. */
function normAr(s) {
  let t = String(s == null ? '' : s).toLowerCase();
  t = t.replace(/[\u064B-\u0652\u0670\u0640]/g, '');          /* تشكيل وتطويل */
  t = t.replace(/[أإآٱ]/g, 'ا')
       .replace(/ى/g, 'ي')
       .replace(/ئ/g, 'ي')
       .replace(/ؤ/g, 'و')
       .replace(/ة/g, 'ه');
  t = t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  t = t.replace(/[^\u0621-\u064Aa-z0-9 ]+/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  if (Math.abs(m - n) > 2) return 3;
  let prev = new Array(n + 1), cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    const tmp = prev; prev = cur; cur = tmp;
  }
  return prev[n];
}

/* قد إيه الكلمة اللي كتبها المستخدم قريبة من كلمة في الإعلان */
function tokMatch(qt, at) {
  if (!qt || !at) return 0;
  if (at === qt) return 3;
  if (at.indexOf(qt) === 0) return 2.4;
  if (qt.length >= 3 && at.indexOf(qt) > 0) return 2;
  if (at.length >= 3 && qt.indexOf(at) === 0) return 1.7;
  if (qt.length >= 4 && lev(qt, at) <= 1) return 1.5;
  if (qt.length >= 6 && lev(qt, at) <= 2) return 1;
  return 0;
}

/* كلمات بنفس المعنى — عشان البحث يلاقي حتى لو المستخدم كتب كلمة تانية */
const SYN_GROUPS = [
  ['سياره', 'سيارات', 'عربيه', 'عربيات', 'عربيتين', 'car', 'cars'],
  ['موبايل', 'موبايلات', 'تليفون', 'تليفونات', 'هاتف', 'هواتف', 'phone', 'phones'],
  ['عقار', 'عقارات', 'شقه', 'شقق', 'عماره', 'فيلا', 'بيت'],
  ['ملابس', 'هدوم', 'لبس', 'ازياء', 'clothes'],
  ['اثاث', 'عفش', 'موبيليا', 'furniture'],
  ['جديد', 'جديده', 'زيرو'],
  ['مستعمل', 'مستعمله', 'استعمال']
];

function expandToken(t) {
  for (let i = 0; i < SYN_GROUPS.length; i++) if (SYN_GROUPS[i].indexOf(t) >= 0) return SYN_GROUPS[i];
  return [t];
}

function searchFields(ad) {
  const c = catOf(ad.cat);
  return {
    title: normAr(ad.title),
    desc: normAr(ad.desc),
    cat: normAr(c.name),
    city: normAr(ad.city),
    area: normAr(ad.area || ''),
    seller: normAr(KMStore.ownerName(ad)),
    cond: normAr(COND_LABEL[condOf(ad)])
  };
}

function tokenScore(qt, f, tw, dw) {
  let s = 0;
  for (let i = 0; i < tw.length; i++) s = Math.max(s, tokMatch(qt, tw[i]) * 3);
  if (!s) for (let i = 0; i < dw.length; i++) s = Math.max(s, tokMatch(qt, dw[i]) * 1);
  if (!s) s = Math.max(
    tokMatch(qt, f.cat) * 2,
    tokMatch(qt, f.cond) * 1.4,
    tokMatch(qt, f.city) * 1.6,
    tokMatch(qt, f.area) * 1.6,
    tokMatch(qt, f.seller) * 1.2
  );
  return s;
}

/* كل كلمة في البحث لازم تلاقي حاجة، وإلا الإعلان مبيظهرش */
function scoreAd(ad, tokens, qNorm) {
  const f = searchFields(ad);
  const tw = f.title.split(' ');
  const dw = f.desc.split(' ');
  let total = 0;
  for (let k = 0; k < tokens.length; k++) {
    const alts = expandToken(tokens[k]);
    let best = 0;
    for (let j = 0; j < alts.length; j++) best = Math.max(best, tokenScore(alts[j], f, tw, dw));
    if (!best) return 0;
    total += best;
  }
  if (qNorm && f.title.indexOf(qNorm) >= 0) total += 4;
  return total;
}

function searchAds(q) {
  const qn = normAr(q);
  const tokens = qn.split(' ').filter(Boolean);
  if (!tokens.length) return allAds().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return allAds()
    .map(a => ({ a: a, s: scoreAd(a, tokens, qn) }))
    .filter(x => x.s > 0)
    .sort((x, y) => y.s - x.s || String(y.a.date).localeCompare(String(x.a.date)))
    .map(x => x.a);
}

/* ---------- اقتراحات أثناء الكتابة ---------- */
function suggestFor(q) {
  const qn = normAr(q);
  if (!qn || qn.length < 2) return null;
  const tokens = qn.split(' ').filter(Boolean);
  const scored = allAds()
    .map(a => ({ a: a, s: scoreAd(a, tokens, qn) }))
    .filter(x => x.s > 0)
    .sort((x, y) => y.s - x.s);
  const cats = CATEGORIES.filter(c => c.enabled && tokens.some(t => tokMatch(t, normAr(c.name)) > 0)).slice(0, 2);
  return { ads: scored.slice(0, 5).map(x => x.a), cats: cats, total: scored.length, q: q };
}

function suggestHTML(q) {
  const s = suggestFor(q);
  if (!s) return '';
  const parts = [];
  if (s.cats.length) {
    parts.push('<div class="sug-h">أقسام</div>');
    parts.push(s.cats.map(c => `<a class="sug-i" href="listings.html?cat=${c.id}"><span class="sug-ic">${I(c.icon)}</span><b>${esc(c.name)}</b></a>`).join(''));
  }
  if (s.ads.length) {
    parts.push('<div class="sug-h">إعلانات</div>');
    parts.push(s.ads.map(a => `<a class="sug-i" href="ad.html?id=${encodeURIComponent(a.id)}"><img src="${esc(imgOf(a))}" alt="" loading="lazy" decoding="async"><span class="sug-t">${esc(a.title)}</span><span class="sug-p">${num(a.price)}</span></a>`).join(''));
  }
  if (s.total) {
    parts.push(`<a class="sug-all" href="listings.html?q=${encodeURIComponent(q)}">${I('search')}شوف كل النتايج (${s.total})</a>`);
  } else {
    parts.push(`<div class="sug-empty">مفيش نتايج لـ «${esc(q)}» — جرّب كلمة أقصر أو غيّر الحروف</div>`);
  }
  return parts.join('');
}

/* القائمة بتتعلق فوق الصفحة (fixed) عشان تبان كاملة حتى لو الشريط جوه هيدر مقصوص */
function placeSug(input, box) {
  const host = input.closest('.search') || input;
  const r = host.getBoundingClientRect();
  box.style.position = 'fixed';
  box.style.top = Math.round(r.bottom + 7) + 'px';
  box.style.left = Math.round(r.left) + 'px';
  box.style.width = Math.round(r.width) + 'px';
  box.style.right = 'auto';
  box.style.maxHeight = Math.max(170, Math.min(window.innerHeight - r.bottom - 26, 420)) + 'px';
}

function bindSuggest(input, box, onType) {
  if (!input || !box) return;
  let timer;
  const hide = () => { box.hidden = true; box.innerHTML = ''; };
  const show = (q) => {
    const html = suggestHTML(q);
    if (!html) { hide(); return; }
    box.innerHTML = html;
    box.hidden = false;
    placeSug(input, box);
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (onType) onType(q);
    if (q.length < 2) { hide(); return; }
    timer = setTimeout(() => show(q), 130);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  box.addEventListener('mousedown', (e) => e.preventDefault());
  window.addEventListener('scroll', () => { if (!box.hidden) placeSug(input, box); }, { passive: true });
  window.addEventListener('resize', () => { if (!box.hidden) placeSug(input, box); });
  document.addEventListener('click', (e) => { if (e.target !== input && !box.contains(e.target)) hide(); });
}

/* ---------- شرائح ---------- */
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
  const d = safeDate(iso);
  if (!d) return '';
  const now = new Date();
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  if (days <= 0) return 'النهاردة';
  if (days === 1) return 'امبارح';
  if (days < 11) return 'منذ ' + days + ' أيام';
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}

/* تاريخ آمن: بيقبل ISO أو رقم أو أي صيغة، وبيرجع null بدل Invalid Date */
function safeDate(v) {
  if (v == null || v === '') return null;
  let d = null;
  if (typeof v === 'number') d = new Date(v);
  else {
    const t = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) d = new Date(t + 'T12:00:00');
    else if (/^\d+$/.test(t)) d = new Date(Number(t));
    else d = new Date(t);
  }
  if (!d || isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  if (y < 2000 || y > 2100) return null;
  return d;
}

/* لو صفحة الإعلان فضلت فاضية أكتر من ٩ ثواني، بنقول للمستخدم بدل ما يفضل يستنى */
if (document.body && document.body.dataset && document.body.dataset.page === 'ad') {
  setTimeout(function () {
    var sk = document.getElementById('ad-skel');
    if (sk && sk.parentNode) {
      sk.parentNode.innerHTML = '<div class="wrap" style="padding-top:24px"><div class="empty"><b>مش عارف أحمّل الإعلان</b>اتأكد من النت وجرّب تحدّث الصفحة.</div></div>';
    }
  }, 9000);
}

function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- كروت ---------- */
function editChip(ad) {
  const p = KMStore.editPendingOf(ad.id);
  if (!p) return '';
  const isDel = (p.payload || {}).action === 'delete';
  if (p.status === 'rejected') return '<span class="echip rej">' + (isDel ? 'طلب الحذف اترفض' : 'طلب تعديلك اترفض') + '</span>';
  return '<span class="echip">' + (isDel ? 'حذف بانتظار الموافقة' : 'تعديل بانتظار الموافقة') + '</span>';
}

function adCard(ad, opts) {
  opts = opts || {};
  const c = catOf(ad.cat);
  const feat = !!ad.featured;
  const badge = (feat ? '<span class="badge">مميز</span>'
    : (c.enabled ? '' : '<span class="badge soon-b">' + esc(c.name) + '</span>'))
    + (ad.demo ? '<span class="badge demo-b">إعلان تجريبي</span>' : '');
  const cond = condOf(ad);
  return `<a class="card${feat ? ' feat' : ''}" href="ad.html?id=${encodeURIComponent(ad.id)}">
    <div class="card-img">
      <img src="${esc(imgOf(ad))}" alt="${esc(ad.title)}" loading="lazy" decoding="async">
      ${badge}
      ${opts.minimal ? '' : `<span class="fav ${isFav(ad.id) ? 'on' : ''}" role="button" tabindex="0" data-fav="${esc(ad.id)}" aria-label="حفظ في المفضلة">${isFav(ad.id) ? I('heartFill') : I('heart')}</span>`}
    </div>
    <div class="card-body">
      <div class="p-row"><div class="price">${money(ad.price)}</div><span class="cond cond-${cond}">${COND_LABEL[cond]}</span></div>
      <p class="card-title">${esc(ad.title)}</p>
      <div class="c-seller">${esc(KMStore.ownerName(ad))}${planChip(ad)}</div>
      <div class="meta">${I('pin')}<span class="m-place">${esc(ad.area || ad.city || '')}</span>${relDate(ad.date) ? '<i class="dot"></i><span>' + relDate(ad.date) + '</span>' : ''}</div>
      ${opts.status ? statusChip(ad) : ''}
      ${opts.edit ? editChip(ad) : ''}
      ${opts.edit ? `<span class="edit-link" role="button" tabindex="0" data-edit="${esc(ad.id)}">✎ عدّل الإعلان</span>` : ''}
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
  const ed = e.target.closest('[data-edit]');
  if (ed) {
    e.preventDefault(); e.stopPropagation();
    location.href = 'add.html?edit=' + encodeURIComponent(ed.dataset.edit);
    return;
  }
  const d = e.target.closest('[data-del]');
  if (d) {
    e.preventDefault(); e.stopPropagation();
    const id = d.dataset.del;
    const pend = KMStore.editPendingOf(id);
    if (pend && pend.status === 'pending') { toast('عندك طلب مستني موافقة الإدارة على الإعلان ده'); return; }
    kmConfirm({ title: 'تبعت طلب حذف؟', text: 'الإعلان هيفضل منشور زي ما هو لحد ما الإدارة توافق على الحذف.', ok: 'ابعت طلب الحذف', no: 'رجوع' })
      .then(yes => {
        if (!yes) return;
        KMStore.requestDelete(id).then(r => {
          if (r && r.ok) {
            KMStore.setEditLocal(id, { action: 'delete' }, 'pending');
            toast('طلب الحذف راح للإدارة — الإعلان لسه منشور لحد الموافقة');
            setTimeout(() => location.reload(), 1000);
          } else {
            toast('مش عارف أبعت طلب الحذف — اتأكد من النت');
          }
        });
      });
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
  const latest = ads.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 8);
  const fEl = document.getElementById('featured'), lEl = document.getElementById('latest');
  if (fEl) fEl.innerHTML = feat.map(a => adCard(a)).join('');
  const featSec = document.getElementById('feat-sec');
  if (featSec && !feat.length) featSec.style.display = 'none';
  if (lEl) lEl.innerHTML = latest.map(a => adCard(a)).join('');
  bindSuggest(document.getElementById('hero-q'), document.getElementById('sug'));
}

/* ---------- الإعلانات + الفلاتر ---------- */
function initListings() {
  const p = new URLSearchParams(location.search);
  const state = {
    q: (p.get('q') || '').trim(),
    cat: p.get('cat') || '',
    city: p.get('city') || '',
    area: p.get('area') || '',
    cond: p.get('cond') || '',
    sort: p.get('sort') || 'new',
    min: p.get('min') || '',
    max: p.get('max') || ''
  };

  const heading = document.getElementById('page-title');
  const c = state.cat ? catOf(state.cat) : null;
  heading.textContent = state.q ? 'نتايج البحث' : (c ? c.name : 'كل الإعلانات');

  const qIn = document.getElementById('q');
  if (qIn) qIn.value = state.q;

  const chips = document.getElementById('chips');
  chips.innerHTML = CATEGORIES.map(x => x.enabled
    ? `<button class="chip ${x.id === state.cat ? 'on' : ''}" data-cat="${x.id}">${esc(x.name)}</button>`
    : `<button class="chip off" disabled>${esc(x.name)}</button>`).join('');
  chips.querySelectorAll('.chip[data-cat]').forEach(b => b.addEventListener('click', () => {
    state.cat = (state.cat === b.dataset.cat) ? '' : b.dataset.cat;
    const u = new URL(location.href);
    state.cat ? u.searchParams.set('cat', state.cat) : u.searchParams.delete('cat');
    history.replaceState(null, '', u);
    chips.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    if (state.cat) b.classList.add('on');
    heading.textContent = state.q ? 'نتايج البحث' : (state.cat ? catOf(state.cat).name : 'كل الإعلانات');
    sync(); render();
  }));

  const citySel = document.getElementById('city');
  const areaSel = document.getElementById('area');
  const condSel = document.getElementById('cond');
  const sortSel = document.getElementById('sort');
  const minI = document.getElementById('min'), maxI = document.getElementById('max');

  const regions = (typeof kmAllRegions === 'function') ? kmAllRegions() : CITIES;
  citySel.innerHTML = '<option value="">كل المحافظات</option>' + regions.map(x => `<option ${x === state.city ? 'selected' : ''}>${esc(x)}</option>`).join('');
  function fillAreas() {
    const list = state.city ? ((typeof kmCenters === 'function' ? kmCenters(state.city) : []) || []) : [];
    areaSel.innerHTML = '<option value="">كل المناطق</option>' + list.map(x => `<option ${x === state.area ? 'selected' : ''}>${esc(x)}</option>`).join('');
  }
  fillAreas();
  condSel.value = state.cond;
  sortSel.value = state.sort;
  minI.value = state.min; maxI.value = state.max;

  citySel.addEventListener('change', () => { state.city = citySel.value; state.area = ''; fillAreas(); sync(); render(); });
  areaSel.addEventListener('change', () => { state.area = areaSel.value; sync(); render(); });
  condSel.addEventListener('change', () => { state.cond = condSel.value; sync(); render(); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; sync(); render(); });
  let t;
  [minI, maxI].forEach(el => el.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { state.min = minI.value; state.max = maxI.value; sync(); render(); }, 350);
  }));

  const resetBtn = document.getElementById('reset');
  resetBtn.addEventListener('click', resetAll);

  const fToggle = document.getElementById('f-toggle');
  const fPanel = document.getElementById('f-panel');
  const fCount = document.getElementById('f-count');
  function activeFilters() {
    let n = 0;
    if (state.city) n++;
    if (state.area) n++;
    if (state.cond) n++;
    if (state.min || state.max) n++;
    if (state.sort !== 'new') n++;
    return n;
  }
  function setPanel(open) {
    if (!fPanel) return;
    fPanel.classList.toggle('open', open);
    if (fToggle) fToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (fToggle) fToggle.addEventListener('click', () => setPanel(!fPanel.classList.contains('open')));

  function resetAll() {
    state.city = ''; state.area = ''; state.cond = ''; state.min = ''; state.max = '';
    state.sort = 'new'; state.q = ''; state.cat = '';
    if (qIn) qIn.value = '';
    citySel.value = ''; fillAreas(); condSel.value = ''; sortSel.value = 'new'; minI.value = ''; maxI.value = '';
    chips.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    heading.textContent = 'كل الإعلانات';
    sync(); render();
  }

  function sync() {
    const u = new URL(location.href);
    ['city', 'area', 'sort', 'min', 'max', 'cond'].forEach(k => { state[k] ? u.searchParams.set(k, state[k]) : u.searchParams.delete(k); });
    state.q ? u.searchParams.set('q', state.q) : u.searchParams.delete('q');
    history.replaceState(null, '', u);
    const anyFilter = state.city || state.area || state.cond || state.min || state.max || state.sort !== 'new' || state.q || state.cat;
    resetBtn.style.display = anyFilter ? 'inline-flex' : 'none';
    const n = activeFilters();
    if (fCount) { fCount.textContent = n; fCount.hidden = n === 0; }
    if (n > 0) setPanel(true);
  }
  sync();

  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');

  bindSuggest(qIn, document.getElementById('sug'), (q) => {
    state.q = q;
    sync(); render();
  });

  function render() {
    let rows;
    if (state.q) {
      rows = searchAds(state.q);
    } else {
      rows = allAds();
    }
    if (state.cat) rows = rows.filter(a => a.cat === state.cat);
    if (state.city) rows = rows.filter(a => a.city === state.city);
    if (state.area) rows = rows.filter(a => a.area === state.area);
    if (state.cond) rows = rows.filter(a => condOf(a) === state.cond);
    if (state.min) rows = rows.filter(a => a.price >= Number(state.min));
    if (state.max) rows = rows.filter(a => a.price <= Number(state.max));

    /* لو فيه بحث بنسيب الترتيب بالأقرب للكلمة إلا لو المستخدم اختار ترتيب تاني */
    if (!state.q || state.sort !== 'new') {
      if (state.sort === 'cheap') rows.sort((a, b) => a.price - b.price);
      else if (state.sort === 'expensive') rows.sort((a, b) => b.price - a.price);
      else rows.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    }

    grid.innerHTML = rows.map(a => adCard(a)).join('');
    count.textContent = pluralAds(rows.length);
    if (rows.length) {
      empty.style.display = 'none';
      grid.style.display = 'grid';
    } else {
      grid.style.display = 'none';
      empty.style.display = 'block';
      empty.innerHTML = `<b>مفيش نتايج مطابقة</b>
        ${state.q ? `مفيش حاجة فيها «${esc(state.q)}». جرّب كلمة أقصر أو حروف مختلفة.` : 'جرّب تغيّر المحافظة أو نطاق السعر أو الحالة.'}
        <div class="empty-acts">
          <button type="button" class="btn btn-ghost" id="empty-reset">امسح كل الفلاتر</button>
        </div>
        <div class="empty-cats">${CATEGORIES.filter(x => x.enabled).map(x => `<a class="chip" href="listings.html?cat=${x.id}">${esc(x.name)}</a>`).join('')}</div>`;
      const er = document.getElementById('empty-reset');
      if (er) er.addEventListener('click', resetAll);
    }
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
  const owner = KMStore.ownerName(ad);
  const s = ad.sellerName ? { name: ad.sellerName, since: '2026' } : sellerOf(ad.seller);
  const cond = condOf(ad);
  document.title = ad.title + ' — KM Online';
  const url = location.origin + location.pathname + '?id=' + ad.id;
  const shareText = 'شوف الإعلان ده على كرم ميديا: ' + ad.title + ' — ' + num(ad.price) + ' ج.م\n' + url;
  /* صاحب الإعلان: اللي الإعلان محفوظ على جهازه */
  const mine = KMStore.myAds().some(a => String(a.id) === String(ad.id));
  let pend = mine ? KMStore.editPendingOf(ad.id) : null;
  function editBarHTML() {
    if (!mine) return '';
    let note = '';
    if (pend && pend.status === 'pending') note = '<span class="eb pend">تعديل بانتظار موافقة الإدارة</span>';
    else if (pend && pend.status === 'rejected') note = '<span class="eb rej">طلب تعديلك اترفض — الإعلان زي ما هو</span>';
    return `<div class="edit-bar">${note}<a class="btn btn-ghost" href="add.html?edit=${encodeURIComponent(ad.id)}">✎ عدّل إعلانك</a></div>`;
  }
  const adTel = phoneIntl(ad.phone);     /* رقم صاحب الإعلان — مش رقم الزائر */
  const wa = adTel ? 'https://wa.me/' + adTel + '?text=' + encodeURIComponent('السلام عليكم، شفت إعلانك على كرم ميديا: ' + ad.title + ' (' + num(ad.price) + ' ج.م)\n' + url) : '';
  const waShare = 'https://wa.me/?text=' + encodeURIComponent(shareText);
  const sellerUrl = 'seller.html?name=' + encodeURIComponent(owner);

  root.innerHTML = `
    <div class="gallery">
      ${ad.imgs.length > 1 ? `
      <div class="spin" id="spin">
        <img class="spin-a" id="spin-a" src="${esc(imgOf(ad))}" alt="${esc(ad.title)}" draggable="false">
        <img class="spin-b" id="spin-b" src="${esc(imgOf(ad,1))}" alt="" draggable="false" loading="lazy" decoding="async">
        <span class="spin-tag">360°</span>
        <span class="spin-hint">امسك الصورة واسحب عشان تلف المنتج</span>
      </div>` : `<div class="gal-main"><img id="gal-img" src="${esc(imgOf(ad))}" alt="${esc(ad.title)}"></div>`}
      ${ad.imgs.length > 1 ? `<div class="gal-thumbs">${ad.imgs.map((src, i) => `<button class="${i === 0 ? 'on' : ''}" data-i="${i}"><img src="${esc(src)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}
    </div>
    <div class="detail">
      ${ad.status && ad.status !== 'approved' ? `<div class="owner-note">${ad.status === 'rejected' ? 'الإعلان ده مرفوض ومش ظاهر للناس.' : 'الإعلان ده مستني موافقة الإدارة ومش ظاهر للناس.'}</div>` : ''}
      <div id="edit-slot"></div>
      <div class="d-head">
        <div class="d-price">${money(ad.price)}</div>
        <span class="fav big ${isFav(ad.id) ? 'on' : ''}" role="button" tabindex="0" data-fav="${esc(ad.id)}" aria-label="حفظ في المفضلة">${isFav(ad.id) ? I('heartFill') : I('heart')}</span>
      </div>
      <h1 class="d-title">${esc(ad.title)}</h1>
      ${ad.demo ? '<div class="demo-note">إعلان تجريبي — للعرض فقط، مش إعلان حقيقي ومش من بائع حقيقي</div>' : ''}
      <div class="tags">
        ${ad.featured ? `<span class="tag star">${I('star')}مميز</span>` : ''}
        <span class="tag">${I(c.icon)}${esc(c.name)}</span>
        <span class="tag">${I('pin')}${esc(ad.area ? ad.area + '، ' + ad.city : ad.city)}</span>
        <span class="tag ${cond === 'new' ? 'g' : 'o'}">${COND_LABEL[cond]}</span>
        ${relDate(ad.date) ? '<span class="tag o">' + relDate(ad.date) + '</span>' : ''}
      </div>
      <p class="desc">${esc(ad.desc)}</p>
      <a class="seller" href="${sellerUrl}">
        <div class="avatar">${esc(s.name.slice(0, 1))}</div>
        <div>
          <div class="s-name">${esc(s.name)}${planChip(ad)}</div>
          <div class="s-sub">${ad.demo ? 'إعلان توضيحي · ' + esc(c.name) : 'عضو من ' + esc(s.since) + ' · بيبيع في ' + esc(c.name)}</div>
        </div>
      </a>
      <div class="seller-link-row"><a href="${sellerUrl}">شوف كل إعلانات ${esc(owner)} ←</a></div>
      ${adTel ? `<div class="cta">
        <a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${I('wa')}واتساب</a>
        <a class="btn btn-call" href="tel:+${adTel}">${I('call')}اتصال</a>
      </div>
      <div class="phone-line" dir="ltr">${esc(phonePretty(ad.phone))}</div>`
      : `<div class="cta"><a class="btn btn-wa" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('السلام عليكم، عايز أستفسر عن الإعلان: ' + ad.title + '\n' + url)}" target="_blank" rel="noopener">${I('wa')}كلّم الإدارة</a></div>
         <div class="phone-line off">الإعلان ده مش فيه رقم للبائع — تقدر تسأل الإدارة عنه.</div>`}
      <div class="cta-row share-row">
        <a class="btn btn-ghost" href="${waShare}" target="_blank" rel="noopener">${I('wa')}شارك على واتساب</a>
        <button class="btn btn-ghost" type="button" id="copy-btn">${I('copy')}نسخ اللينك</button>
        <button class="btn btn-ghost" type="button" id="share-btn" hidden>${I('share')}مشاركة…</button>
      </div>
      <div class="cta-row">
        <a class="btn btn-ghost" href="listings.html?cat=${encodeURIComponent(ad.cat)}">${I('grid')}نفس القسم</a>
        <a class="btn btn-ghost" href="listings.html">${I('search')}كل الإعلانات</a>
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

  /* ---------- شريط «عدّل إعلانك» لصاحب الإعلان (لو الخاصية متاحة على السيرفر) ---------- */
  if (mine) {
    KMStore.editsSupported().then(ok => {
      const slot = document.getElementById('edit-slot');
      if (slot && ok) slot.innerHTML = editBarHTML();
    });
  }

  /* ---------- حالة طلب التعديل: لو الإدارة قررت، بنحدّث الحالة ---------- */
  if (mine && pend && pend.status === 'pending') {
    KMStore.editsFor(ad.id).then(list => {
      const row = list && list[0];
      if (!row) return;
      const slot = document.getElementById('edit-slot');
      if (row.status === 'approved') {
        KMStore.applyEditLocal(ad.id, row.payload);
        pend = null;
        if (slot) slot.innerHTML = editBarHTML();
        toast('التعديل اتوافق عليه واتنشر');
        setTimeout(() => location.reload(), 900);
      } else if (row.status === 'rejected') {
        KMStore.setEditStatus(ad.id, 'rejected');
        pend = { status: 'rejected' };
        if (slot) slot.innerHTML = editBarHTML();
      }
    });
  }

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

  /* ---------- المشاركة ---------- */
  const copyBtn = document.getElementById('copy-btn');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast('اتنسخ لينك الإعلان');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('اتنسخ لينك الإعلان'); }
      catch (e2) { toast('لينك الإعلان: ' + url); }
      ta.remove();
    }
  });
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn && navigator.share) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', async () => {
      try { await navigator.share({ title: ad.title, text: ad.title, url: url }); } catch (e) {}
    });
  }

  /* ---------- إعلانات مشابهة ---------- */
  const more = similarAds(ad, 6);
  if (more.length) {
    document.getElementById('more').innerHTML = more.map(a => adCard(a)).join('');
    document.getElementById('more-wrap').style.display = 'block';
  }
}

/* إعلانات مشابهة: نفس القسم، وبعدين نفس المدينة، وبعدين قريب في السعر */
function similarAds(ad, n) {
  const rows = allAds().filter(a => a.id !== ad.id);
  const scored = rows.map(a => {
    let s = 0;
    if (a.cat === ad.cat) s += 5;
    if (a.city === ad.city) s += 2;
    if (ad.area && a.area === ad.area) s += 1;
    const pr = Math.abs(a.price - ad.price) / Math.max(ad.price, 1);
    s += Math.max(0, 2 - pr * 2);
    return { a: a, s: s };
  }).sort((x, y) => y.s - x.s || String(y.a.date).localeCompare(String(x.a.date)));
  return scored.slice(0, n).map(x => x.a);
}

/* ---------- إضافة إعلان ---------- */
function initAdd() {
  const form = document.getElementById('ad-form');
  const catSel = document.getElementById('f-cat');
  const citySel = document.getElementById('f-city');
  const areaSel = document.getElementById('f-area');
  const condSel = document.getElementById('f-cond');
  const fileIn = document.getElementById('f-imgs');
  const previews = document.getElementById('previews');
  const pick = document.getElementById('pick');
  const nameIn = document.getElementById('f-name');
  const phoneIn = document.getElementById('f-phone');
  const planLine = document.getElementById('plan-line');
  const phLimit = document.getElementById('ph-limit');
  const phHint = document.getElementById('ph-hint');
  let photos = [];

  /* وضع التعديل: add.html?edit=<رقم الإعلان> — لصاحب الإعلان بس (اللي على الجهاز ده) */
  const editId = (new URLSearchParams(location.search).get('edit') || '').trim();
  const editing = editId ? (KMStore.myAds().filter(a => String(a.id) === editId)[0] || null) : null;

  nameIn.value = KMStore.myName() || '';
  phoneIn.value = KMStore.myPhone() || '';
  function currentName() { return (nameIn.value || '').trim() || KMStore.myName() || 'مستخدم كرم ميديا'; }
  function refreshPlan() {
    const q = KMStore.quota(currentName());
    const maxAds = q.plan.maxAds > 900 ? '∞' : arNum(q.plan.maxAds);
    const freeLine = (q.plan.tier === 'free') ? ' — ' + arNum(q.plan.maxAds) + ' إعلانات مجانًا' : '';
    if (planLine) planLine.innerHTML = 'خطتك الحالية: <b>' + esc(q.plan.label) + '</b>' + freeLine +
      ' · استخدمت ' + arNum(q.used) + ' من ' + maxAds + ' إعلان · لحد ' + arNum(q.plan.maxPhotos) + ' صورة';
    if (phLimit) phLimit.textContent = 'تقدر تضيف لحد ' + arNum(q.plan.maxPhotos) + ' صور · JPG أو PNG';
    if (phHint) phHint.textContent = 'أول صورة هي اللي تظهر في كارت الإعلان. تقدر تضيف لحد ' + arNum(q.plan.maxPhotos) + ' صور، وكل صورة بتتضغط أوتوماتيك عشان الإعلان يفضل خفيف.';
    return q;
  }
  nameIn.addEventListener('input', refreshPlan);
  refreshPlan();

  catSel.innerHTML = CATEGORIES.map(c => `<option value="${c.id}" ${c.enabled ? '' : 'disabled'}>${esc(c.name)}${c.enabled ? '' : ' (قريبًا)'}</option>`).join('');
  catSel.value = CATEGORIES.find(c => c.enabled).id;
  /* المكان: الدولة ← المحافظة ← المركز/المدينة/القرية */
  const countrySel = document.getElementById('f-country');
  const countries = (typeof KM_COUNTRIES !== 'undefined') ? KM_COUNTRIES : [{ id: 'eg', name: 'مصر', gov: true }];
  if (countrySel) countrySel.innerHTML = countries.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');

  function fillPlaces() {
    const cid = countrySel ? countrySel.value : 'eg';
    const country = countries.filter(c => c.id === cid)[0] || countries[0];
    if (country.gov && typeof KM_EG !== 'undefined') {
      citySel.innerHTML = '<option value="">اختار المحافظة</option>' + Object.keys(KM_EG).map(g => `<option>${esc(g)}</option>`).join('');
      areaSel.innerHTML = '<option value="">اختار المحافظة الأول</option>';
    } else {
      citySel.innerHTML = `<option value="${esc(country.name)}">${esc(country.name)}</option>`;
      citySel.value = country.name;
      const list = (typeof KM_CITIES !== 'undefined' && KM_CITIES[cid]) ? KM_CITIES[cid] : [];
      areaSel.innerHTML = '<option value="">اختار المدينة</option>' + list.map(a => `<option>${esc(a)}</option>`).join('');
    }
  }
  if (countrySel) countrySel.addEventListener('change', fillPlaces);
  fillPlaces();

  /* خانة الكتابة اليدوية: لو المستخدم كتب حاجة بإيده، هي اللي تتاخد */
  const cityFree = document.getElementById('f-city-free');
  const areaFree = document.getElementById('f-area-free');
  if (citySel && cityFree) citySel.addEventListener('change', () => { cityFree.value = ''; });
  if (areaSel && areaFree) areaSel.addEventListener('change', () => { areaFree.value = ''; });

  citySel.addEventListener('change', () => {
    const list = (typeof kmCenters === 'function') ? kmCenters(citySel.value) : [];
    areaSel.innerHTML = list.length
      ? '<option value="">اختار المركز / المدينة / القرية</option>' + list.map(a => `<option>${esc(a)}</option>`).join('')
      : '<option value="">مفيش قايمة للمحافظة دي</option>';
  });

  if (editId) {
    const h1 = form.querySelector('h1');
    const sub = form.querySelector('.sub');
    const btn = form.querySelector('button[type="submit"]');
    if (!editing) {
      if (h1) h1.textContent = 'الإعلان مش موجود';
      if (sub) sub.textContent = 'الإعلان ده مش من إعلاناتك على الجهاز ده، فمش تقدر تعدّله من هنا.';
      if (btn) { btn.disabled = true; btn.textContent = 'مش متاح'; }
      return;
    }
    KMStore.editsSupported().then(ok => {
      if (!ok) {
        if (sub) sub.textContent = 'خاصية التعديل لسه مش مفعّلة على السيرفر — كلم الإدارة.';
        if (btn) { btn.disabled = true; btn.textContent = 'مش متاح دلوقتي'; }
        return;
      }
      return KMStore.editsUsed(editing.id).then(used => {
        if (!used) return;
        if (sub) sub.textContent = 'التعديل متاح مرة واحدة للإعلان ده، وانت استخدمتها.';
        if (btn) { btn.disabled = true; btn.textContent = 'التعديل متاح مرة واحدة'; }
      });
    });
    if (h1) h1.textContent = 'عدّل إعلانك';
    if (sub) sub.textContent = 'التعديل بيروح للإدارة الأول. إعلانك المنشور بيفضل زي ما هو لحد ما تتوافق عليه.';
    if (btn) btn.textContent = 'ابعت التعديل للموافقة';
    document.title = 'تعديل إعلان — KM Online';
    document.getElementById('f-title').value = editing.title || '';
    nameIn.value = editing.sellerName || KMStore.myName() || '';
    phoneIn.value = editing.phone ? phoneNorm(editing.phone) : (KMStore.myPhone() || '');
    document.getElementById('f-price').value = editing.price || '';
    if (condSel) condSel.value = editing.cond === 'new' ? 'new' : 'used';
    if (editing.cat) catSel.value = editing.cat;
    if (editing.city) {
      if (countrySel) {
        const asCountry = countries.filter(c => c.name === editing.city)[0];
        countrySel.value = asCountry ? asCountry.id : 'eg';
        fillPlaces();
      }
      citySel.value = editing.city;
      citySel.dispatchEvent(new Event('change'));
    }
    if (editing.area) areaSel.value = editing.area;
    if (cityFree && editing.city && !Array.from(citySel.options).some(o => o.value === editing.city)) cityFree.value = editing.city;
    if (areaFree && editing.area && !Array.from(areaSel.options).some(o => o.value === editing.area)) areaFree.value = editing.area;
    document.getElementById('f-desc').value = editing.desc || '';
    photos = (editing.imgs || []).slice(0, KMStore.planOf(currentName()).maxPhotos);
    renderPreviews();
    refreshPlan();
  }

  pick.addEventListener('click', () => fileIn.click());
  fileIn.addEventListener('change', async () => {
    const room = KMStore.planOf(currentName()).maxPhotos - photos.length;
    if (room <= 0) { toast('وصلت لأقصى عدد صور في خطتك'); return; }
    const files = Array.from(fileIn.files || []).slice(0, room);
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      const out = await shrink(f);
      if (out) photos.push(out);
    }
    renderPreviews(); fileIn.value = '';
  });

  function renderPreviews() {
    previews.innerHTML = photos.map((src, i) => `<div class="pv"><img src="${src}" alt=""><button type="button" data-i="${i}" aria-label="حذف الصورة">×</button></div>`).join('');
    previews.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { photos.splice(+b.dataset.i, 1); renderPreviews(); }));
  }

  /* ضغط الصور: أقصى بُعد 1280 بكسل، وحجم أقصى ~250 كيلو للصورة */
  function shrink(file) {
    return new Promise(res => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const MAX = 1280, CAP = 250 * 1024;
          const sc = Math.min(1, MAX / Math.max(img.width, img.height));
          let cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.width * sc));
          cv.height = Math.max(1, Math.round(img.height * sc));
          let cx = cv.getContext('2d');
          cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
          cx.drawImage(img, 0, 0, cv.width, cv.height);

          const size = (d) => Math.round(d.length * 0.75);
          let q = 0.82, out = cv.toDataURL('image/jpeg', q), guard = 0;
          while (size(out) > CAP && guard++ < 14) {
            if (q > 0.45) { q = Math.round((q - 0.08) * 100) / 100; }
            else {
              const nw = Math.round(cv.width * 0.82), nh = Math.round(cv.height * 0.82);
              if (nw < 420 || nh < 420) break;
              const c2 = document.createElement('canvas');
              c2.width = nw; c2.height = nh;
              const x2 = c2.getContext('2d');
              x2.fillStyle = '#fff'; x2.fillRect(0, 0, nw, nh);
              x2.drawImage(cv, 0, 0, nw, nh);
              cv = c2; q = 0.72;
            }
            out = cv.toDataURL('image/jpeg', q);
          }
          res(out);
        };
        img.onerror = () => res('');
        img.src = r.result;
      };
      r.onerror = () => res('');
      r.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('f-title').value.trim();
    const price = Number(document.getElementById('f-price').value);
    const city = ((cityFree && cityFree.value) || '').trim() || citySel.value;
    const area = ((areaFree && areaFree.value) || '').trim() || areaSel.value;
    const cat = catSel.value;
    const cond = condSel ? (condSel.value || 'used') : 'used';
    const desc = document.getElementById('f-desc').value.trim();
    const phone = phoneNorm(phoneIn.value);
    if (!title) return toast('اكتب عنوان للإعلان');
    if (!phone) return toast('اكتب رقم تليفون صح: 01xxxxxxxxx أو +20xxxxxxxxxx');
    if (!price || price <= 0) return toast('اكتب سعر صحيح');
    if (!city) return toast('اختار المحافظة أو اكتبها بإيدك');
    if (!photos.length) return toast('ضيف صورة واحدة على الأقل');

    const nm = currentName();

    /* تعديل إعلان موجود: طلب للإدارة، مش إعلان جديد */
    if (editing) {
      KMStore.setMyName(nm);
      KMStore.setMyPhone(phone);
      const payload = {
        title: title,
        description: desc || title,
        price: price,
        category: cat,
        city: city,
        area: area,
        cond: cond,
        phone: phone,
        seller_name: nm,
        images: photos
      };
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      KMStore.submitEdit(editing.id, payload).then(r => {
        if (btn) btn.disabled = false;
        if (r && r.conflict) return toast('عندك طلب تعديل مستني موافقة الإدارة على الإعلان ده');
        if (!r || !r.ok) return toast('مش عارف أبعت طلب التعديل — اتأكد من النت وجرّب تاني');
        toast('طلب التعديل راح للإدارة — إعلانك القديم لسه زي ما هو لحد الموافقة');
        setTimeout(() => location.href = 'myads.html', 1300);
      });
      return;
    }
    const q = KMStore.quota(nm);
    if (!q.ok) {
      return toast(q.plan.tier === 'free'
        ? 'وصلت لحد الإعلانات المجانية (' + arNum(q.plan.maxAds) + ' إعلانات). للترقية تواصل مع الإدارة'
        : 'وصلت لحد إعلانات خطتك (' + q.plan.maxAds + '). للترقية تواصل مع الإدارة');
    }
    KMStore.setMyName(nm);
    KMStore.setMyPhone(phone);

    const ad = {
      id: 'u' + Date.now(), title, price, cat, city, area, cond,
      desc: desc || title,
      date: new Date().toISOString().slice(0, 10),
      featured: false,
      sellerName: nm,
      phone: phone,
      imgs: photos
    };
    const sendBtn = form.querySelector('button[type="submit"]');
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'بيتبعت…'; }
    try {
      KMStore.add(ad, (ok) => {
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'إرسال الإعلان للموافقة'; }
        if (!ok) {
          toast('مفيش اتصال — الإعلان اتحفظ على جهازك وهيتعاد إرساله لما النت يرجع');
          setTimeout(() => location.href = 'myads.html', 1100);
          return;
        }
        toast('إعلانك اتبعت وهيظهر بعد موافقة الإدارة');
        setTimeout(() => location.href = 'myads.html', 900);
      });
    } catch (err) {
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'إرسال الإعلان للموافقة'; }
      toast('المساحة اتملت — جرّب صور أقل');
    }
  });
}

/* ---------- المفضلة ---------- */
function initFavorites() {
  const rows = allAds().filter(a => isFav(a.id));
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  document.getElementById('count').textContent = pluralAds(rows.length);
  if (!rows.length) { grid.style.display = 'none'; empty.style.display = 'block'; return; }
  grid.innerHTML = rows.map(a => adCard(a)).join('');
}

/* ---------- إعلاناتي ---------- */
function initMyAds() {
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  let rows = [];
  let canEdit = false;
  let usedMap = {};
  /* شريط هادي تحت الإعلان: الحالة + التعديل (مرة واحدة) + الحذف */
  function myadBar(a) {
    const st = a.status || KMStore.PENDING;
    const label = st === KMStore.APPROVED ? 'منشور' : st === KMStore.REJECTED ? 'مرفوض' : 'مستني الموافقة';
    const used = !!usedMap[String(a.id)];
    let editBit = '';
    if (canEdit) {
      editBit = used
        ? '<span class="myedit-note">التعديل متاح مرة واحدة</span>'
        : `<button class="lnk edit" type="button" data-edit="${esc(a.id)}">عدّل</button>`;
    }
    return `<div class="myad-actions">
      <span class="st st-${st}">${label}</span>
      ${editChip(a)}
      <div class="myad-btns">
        ${editBit}
        <button class="lnk del" type="button" data-del="${esc(a.id)}">${I('trash')}حذف</button>
      </div>
    </div>`;
  }
  function draw() {
    rows = KMStore.myAds().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    document.getElementById('count').textContent = pluralAds(rows.length);
    if (!rows.length) { grid.style.display = 'none'; empty.style.display = 'block'; return; }
    grid.style.display = '';
    grid.innerHTML = rows.map(a => '<div class="myad">' + adCard(a, { minimal: true }) + myadBar(a) + '</div>').join('');
  }
  draw();
  KMStore.editsSupported().then(ok => {
    if (!ok) return;
    canEdit = true; draw();
    Promise.all(KMStore.myAds().map(a => KMStore.editsUsed(a.id).then(u => [String(a.id), u])))
      .then(pairs => { usedMap = {}; pairs.forEach(p => { usedMap[p[0]] = p[1]; }); draw(); });
  });

  /* حالة طلبات التعديل: بنسأل السيرفر لو فيه طلب مستني */
  const waiting = rows.filter(a => {
    const p = KMStore.editPendingOf(a.id);
    return p && p.status === 'pending';
  });
  if (waiting.length) {
    Promise.all(waiting.map(a => KMStore.editsFor(a.id).then(list => ({ a: a, row: list && list[0] }))))
      .then(out => {
        let changed = false;
        out.forEach(x => {
          if (!x.row) return;
          if (x.row.status === 'approved') {
            if ((x.row.payload || {}).action === 'delete') { KMStore.remove(x.a.id, () => {}); KMStore.clearEditLocal(x.a.id); }
            else { KMStore.applyEditLocal(x.a.id, x.row.payload); }
            changed = true;
          }
          else if (x.row.status === 'rejected') { KMStore.setEditStatus(x.a.id, 'rejected'); changed = true; }
        });
        if (changed) {
          draw();
          toast('حالة طلب التعديل اتحدثت');
        }
      });
  }
}

/* ---------- صفحة البائع ---------- */
function initSeller() {
  const name = (new URLSearchParams(location.search).get('name') || '').trim();
  const root = document.getElementById('seller-root');
  if (!root) return;
  if (!name) {
    root.innerHTML = `<div class="empty"><b>مفيش بائع محدد</b>افتح صفحة البائع من أي إعلان.<br><br><a class="btn btn-orange" href="index.html" style="max-width:220px;margin:0 auto">رجوع للرئيسية</a></div>`;
    return;
  }
  const all = KMStore.ads().filter(a => KMStore.ownerName(a) === name);
  const shown = all.filter(a => a.status === KMStore.APPROVED);
  const plan = KMStore.planOf(name);

  /* تاريخ الانضمام: من بيانات البائع، وإلا أقدم إعلان، وإلا السنة الحالية */
  let since = '';
  Object.keys(SELLERS).forEach(k => { if (SELLERS[k].name === name) since = SELLERS[k].since; });
  if (!since && all.length) {
    since = all.map(a => String(a.date || '').slice(0, 4)).filter(Boolean).sort()[0];
  }
  if (!since) since = String(new Date().getFullYear());

  const cities = [];
  shown.forEach(a => { if (a.city && cities.indexOf(a.city) < 0) cities.push(a.city); });
  const cats = [];
  shown.forEach(a => { const c = catOf(a.cat); if (cats.indexOf(c.name) < 0) cats.push(c.name); });

  document.title = name + ' — KM Online';
  const waText = encodeURIComponent('السلام عليكم، عايز أتواصل بخصوص إعلانات ' + name + ' على كرم ميديا');
  /* رقم البائع نفسه: من أحدث إعلان فيه رقم — مش رقم الإدارة */
  const sellerTel = (function () {
    const withTel = all.filter(a => phoneIntl(a.phone)).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    return withTel ? phoneIntl(withTel.phone) : '';
  })();

  root.innerHTML = `
    <div class="seller-head">
      <div class="avatar big">${esc(name.slice(0, 1))}</div>
      <div class="sh-main">
        <h1>${esc(name)} ${plan.badge ? `<span class="pl pl-${plan.tier}">${esc(plan.badge)}</span>` : ''}</h1>
        <div class="sh-sub">عضو من ${esc(since)}${cities.length ? ' · ' + esc(cities.join('، ')) : ''}</div>
        <div class="sh-stats">
          <span><b>${shown.length}</b> إعلان منشور</span>
          ${cats.length ? `<span><b>${cats.length}</b> قسم</span>` : ''}
        </div>
      </div>
    </div>
    ${sellerTel ? `<div class="sh-acts">
      <a class="btn btn-wa" href="https://wa.me/${sellerTel}?text=${waText}" target="_blank" rel="noopener">${I('wa')}تواصل على واتساب</a>
      <a class="btn btn-ghost" href="tel:+${sellerTel}">${I('call')}اتصال</a>
    </div>
    <div class="phone-line" dir="ltr">${esc(phonePretty(sellerTel))}</div>`
    : `<div class="note sh-note">${I('info')}<span>البائع ده مش حاطط رقم تليفون في إعلاناته.</span></div>`}
    <div class="sec-head"><h2 class="sec-title">إعلانات ${esc(name)}</h2><span class="cnt">${pluralAds(shown.length)}</span></div>
    <div class="grid" id="seller-grid"></div>
    <div class="empty" id="seller-empty" style="display:none"><b>مفيش إعلانات منشورة</b>البائع ده معندهوش إعلانات ظاهرة دلوقتي.</div>
  `;

  const grid = document.getElementById('seller-grid');
  if (shown.length) {
    grid.innerHTML = shown.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(a => adCard(a)).join('');
  } else {
    grid.style.display = 'none';
    document.getElementById('seller-empty').style.display = 'block';
  }
}

/* ---------- تشغيل ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  const run = () => {
    if (page === 'home') initHome();
    if (page === 'listings') initListings();
    if (page === 'ad') initAd();
    if (page === 'add') initAdd();
    if (page === 'favorites') initFavorites();
    if (page === 'myads') initMyAds();
    if (page === 'seller') initSeller();
  };
  /* بنستنى بيانات السيرفر (أو نحاول ونكمل باللي على الجهاز لو وقع) */
  if (KMStore.ready) KMStore.ready(run); else run();
});
