/* KM — صفحة الإدارة (مراجعة الإعلانات + الاشتراكات)
   البيانات بتيجي من السيرفر (Supabase) بالمفتاح السري اللي
   بيتخزن على الجهاز ده بس. */
const pluralAds = (n) => n === 1 ? 'إعلان واحد' : n === 2 ? 'إعلانين' : (n >= 3 && n <= 10) ? n + ' إعلانات' : n + ' إعلان';

(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* كل الأرقام لاتينية — نفس قاعدة الموقع */
  const num = (n) => Number(n || 0).toLocaleString('en-US');
  const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const fmtDate = (d, withYear) => (d && !isNaN(d.getTime()))
    ? d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + (withYear ? ' ' + d.getFullYear() : '')
    : '';
  /* تاريخ آمن — admin.html مش بيحمّل app.js فبنحسبه هنا */
  const adate = (v) => {
    if (v == null || v === '') return null;
    const t = String(v).trim();
    const d = /^\d{4}-\d{2}-\d{2}$/.test(t) ? new Date(t + 'T12:00:00') : new Date(t);
    return (d && !isNaN(d.getTime())) ? d : null;
  };
  const fullDate = (iso) => {
    if (iso == null || iso === '') return '';
    let d;
    if (typeof iso === 'number') d = new Date(iso);
    else {
      const t = String(iso).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(t)) d = new Date(t + 'T12:00:00');
      else if (/^\d+$/.test(t)) d = new Date(Number(t));
      else d = new Date(t);
    }
    if (!d || isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    if (y < 2000 || y > 2100) return '';
    return fmtDate(d, true);
  };
  /* صورة بديلة بحتة لو الإعلان مش فيه صورة — KM بدل اللوجو القديم */
  const PH = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><rect width='240' height='240' fill='#0B2A5B'/><text x='120' y='150' font-family='Cairo,Arial,sans-serif' font-size='76' font-weight='900' fill='#F0B429' text-anchor='middle'>KM</text></svg>");
  const PLANS = (window.KM_CONFIG && KM_CONFIG.plans) || {};

  const visitor = document.getElementById('visitor');
  const keygate = document.getElementById('keygate');
  const panel = document.getElementById('panel');
  const list = document.getElementById('list');
  const subsBox = document.getElementById('subs');
  const statsBox = document.getElementById('stats');
  const emptyEl = document.getElementById('aempty');
  const kerr = document.getElementById('kerr');
  const secretIn = document.getElementById('secret');
  const saveSecret = document.getElementById('save-secret');
  const toastEl = document.getElementById('atoast');
  const mlist = document.getElementById('mlist');
  const subtabs = document.getElementById('subtabs');

  let tab = KMStore.PENDING;
  let rows = [];
  let sellers = [];
  let edits = [];
  let editRows = [];
  let delRows = [];
  let members = null;
  let counts = { pending: 0, approved: 0, rejected: 0, total: 0 };
  let busy = false;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._h);
    toastEl._h = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* الشاشة بتتفرع: مفيش مفتاح محفوظ → زرار واتساب بس. مفتاح محفوظ وصح → اللوحة. */
  let wantKey = false;
  function visitorView(badKey) {
    visitor.style.display = wantKey ? 'none' : 'block';
    panel.style.display = 'none';
    keygate.style.display = (badKey || wantKey) ? 'block' : 'none';
    if (badKey && kerr) kerr.textContent = 'المفتاح المحفوظ مش شغال — اكتبه تاني';
  }
  function adminView() {
    visitor.style.display = 'none';
    keygate.style.display = 'none';
    panel.style.display = 'block';
    refresh();
  }
  function show() {
    if (!KMStore.hasSecret()) return visitorView(false);
    KMStore.checkSecret(KMStore.secret ? KMStore.secret() : '')
      .then(ok => {
        if (ok) return adminView();
        KMStore.clearSecret();
        visitorView(true);
      });
  }

  /* دخول الإدارة من غير ما الفورم يبان للزوار:
     5 دوسات سريعة على عنوان «لوحة الإدارة»، أو admin.html?key=1 */
  function openKeyForm() {
    wantKey = true;
    visitor.style.display = 'none';
    keygate.style.display = 'block';
    if (secretIn) secretIn.focus();
  }
  const vh = document.getElementById('visitor-h');
  let taps = 0, tapAt = 0;
  if (vh) vh.addEventListener('click', () => {
    const now = Date.now();
    taps = (now - tapAt < 1200) ? taps + 1 : 1;
    tapAt = now;
    if (taps >= 5) { taps = 0; openKeyForm(); }
  });
  if (/[?&]key=1\b/.test(location.search)) openKeyForm();

  /* ---------- جلب البيانات من السيرفر ---------- */
  let refreshQueued = false;
  function refresh() {
    /* لو فيه تحديث شغّال، منرميش الطلب ده — بننفذه بعد ما يخلص
       (قبل كده كان بيتجاهل، فالعدّادات كانت تفضل قديمة) */
    if (busy) { refreshQueued = true; return; }
    busy = true;
    const isSubs = tab === 'subs';
    const isStats = tab === 'stats';
    Promise.all([
      KMStore.adminCounts(),
      (isSubs || isStats) ? KMStore.adminSellers() : Promise.resolve(null),
      isStats ? KMStore.membersCount() : Promise.resolve(null),
      (isSubs || isStats || tab === 'members' || tab === 'edits' || tab === 'dels') ? Promise.resolve(null) : KMStore.adminList(tab),
      KMStore.adminEdits(),
      KMStore.adminMembers(),   /* دايمًا — عشان عدّاد «الأعضاء» يبان صح من غير ما تفتح التاب */
      tab === 'activity' ? KMStore.adminActivity(200) : Promise.resolve(null),
      /* في تاب «طلبات الحذف» بنجيب كل الإعلانات الموجودة عشان نعرف إيه اللي إعلانه اتمسح خلاص */
      tab === 'dels' ? KMStore.adminList('pending') : Promise.resolve(null),
      tab === 'dels' ? KMStore.adminList('approved') : Promise.resolve(null)
    ]).then((res) => {
      if (res[0]) counts = res[0];
      if (isSubs || isStats) sellers = res[1] || [];
      if (isStats) members = res[2];
      if (!isSubs && !isStats && tab !== 'members' && res[3]) rows = res[3];
      /* null معناها إن النداء فشل — مش إن مفيش طلبات */
      if (Array.isArray(res[4])) {
        edits = res[4];
        editRows = edits.filter(e => ((e.payload || {}).action || '') !== 'delete');
        delRows  = edits.filter(e => ((e.payload || {}).action || '') === 'delete');
      } else {
        toast(whyMsg(KMStore.lastWhy ? KMStore.lastWhy() : 'net'));
      }
      members = res[5] || members || [];
      if (tab === 'activity' && Array.isArray(res[6])) actRows = res[6];
      /* لو المفتاح سليم (عدّادات وصلت) يبقى ليستة الإعلانات حقيقية — نقفل الطلبات المعلّقة
         اللي إعلاناتها اتمسحت خلاص بهدوء */
      if (tab === 'dels' && res[0] && Array.isArray(res[7]) && Array.isArray(res[8])) {
        const known = {};
        res[7].forEach(a => { if (a && a.id != null) known[String(a.id)] = 1; });
        res[8].forEach(a => { if (a && a.id != null) known[String(a.id)] = 1; });
        closeStaleDels(known);
      }
      busy = false;
      render();
      if (refreshQueued) { refreshQueued = false; refresh(); }
    }).catch(() => {
      busy = false;
      toast('مش عارف أجيب البيانات — ' + whyText(KMStore.lastWhy ? KMStore.lastWhy() : 'net'));
      render();
      if (refreshQueued) { refreshQueued = false; refresh(); }
    });
  }

  function planChip(name) {
    const p = KMStore.planOf(name);
    if (!p.badge) return '';
    return `<span class="pl pl-${p.tier}">${esc(p.badge)}</span>`;
  }

  /* ---------- طلبات تعديل الإعلانات: قبل / بعد ---------- */
  const catName = (id) => {
    const c = (typeof CATEGORIES !== 'undefined' ? CATEGORIES : []).filter(x => x.id === id)[0];
    return c ? c.name : (id || '');
  };
  const condName = (v) => v === 'new' ? 'جديد' : 'مستعمل';
  const showVal = (k, v) => {
    if (v == null || v === '') return '—';
    if (k === 'category') return catName(v);
    if (k === 'cond') return condName(v);
    if (k === 'price') return formatPrice(v) + ' ج.م';
    return String(v);
  };
  const FIELD_LABEL = {
    title: 'العنوان', description: 'الوصف', price: 'السعر', category: 'القسم',
    city: 'المحافظة', area: 'المنطقة', cond: 'الحالة', phone: 'التليفون', seller_name: 'اسم البائع'
  };

  function diffHTML(payload, orig) {
    const parts = [];
    Object.keys(FIELD_LABEL).forEach(k => {
      const before = orig ? orig[k === 'category' ? 'cat' : k === 'seller_name' ? 'sellerName' : k === 'description' ? 'desc' : k] : undefined;
      const after = payload[k];
      if (after === undefined || after === null) return;
      const b = showVal(k, before);
      const a = showVal(k, after);
      if (String(b) === String(a)) return;
      parts.push(`<div class="drow"><span class="dl">${FIELD_LABEL[k]}</span>
        <div class="dold"><i>قبل</i>${esc(b)}</div>
        <div class="dnew"><i>بعد</i>${esc(a)}</div></div>`);
    });
    const oldImgs = (orig && orig.imgs) || [];
    const newImgs = Array.isArray(payload.images) ? payload.images : null;
    if (newImgs && (newImgs.length !== oldImgs.length || newImgs.some((x, i) => x !== oldImgs[i]))) {
      const th = (arr, cls) => `<div class="dthumbs ${cls}">${arr.slice(0, 6).map(src => `<img src="${esc(src)}" alt="">`).join('')}<span>${arr.length} صورة</span></div>`;
      parts.push(`<div class="drow"><span class="dl">الصور</span>
        <div class="dold"><i>قبل</i>${th(oldImgs, 'o')}</div>
        <div class="dnew"><i>بعد</i>${th(newImgs, 'n')}</div></div>`);
    }
    return parts.length ? parts.join('') : '<div class="drow"><span class="dl">—</span><div class="dnew">مفيش فرق ظاهر</div></div>';
  }

  function editHTML(e) {
    const orig = KMStore.byId(e.ad_id);
    const payload = e.payload || {};
    const isDel = payload.action === 'delete';
    return `<article class="arow erow">
      <div class="ehead">
        <span class="st st-pending">${isDel ? 'طلب حذف' : 'طلب تعديل'}</span>
        <b>${esc(orig ? orig.title : e.ad_id)}</b>
      </div>
      <div class="diff">${isDel ? '<div class="drow"><span class="dl">الحذف</span><div class="dnew">صاحب الإعلان طالب إن الإعلان يتشال من الموقع</div></div>' : diffHTML(payload, orig)}</div>
      <div class="aacts">
        <button class="ab ok" data-eok="${esc(e.id)}" data-ad="${esc(e.ad_id)}" data-act="${isDel ? 'del' : 'edit'}">${isDel ? 'موافقة والحذف' : 'موافقة ونشر'}</button>
        <button class="ab no" data-eno="${esc(e.id)}" data-ad="${esc(e.ad_id)}" data-act="${isDel ? 'del' : 'edit'}">رفض</button>
        <a class="ab view" href="ad.html?id=${encodeURIComponent(e.ad_id)}" target="_blank" rel="noopener">عرض الإعلان</a>
      </div>
    </article>`;
  }

  /* طلب حذف: اسم الإعلان + صاحبه + تاريخ الطلب + موافقة/رفض */
  function delHTML(e) {
    const orig = KMStore.byId(e.ad_id);
    const p = e.payload || {};
    const title = (orig && orig.title) || p.title || ('إعلان رقم ' + e.ad_id);
    const owner = (orig && KMStore.ownerName(orig)) || p.seller_name || '—';
    const when = e.created_at ? fmtDate(new Date(e.created_at), true) : '';
    const status = e.status === 'pending' ? '' : '<span class="st st-' + e.status + '">' + (e.status === 'approved' ? 'اتوافق عليه' : 'مرفوض') + '</span>';
    return `<article class="arow erow">
      <div class="ehead">
        <span class="st st-pending">طلب حذف</span>
        <b>${esc(title)}</b>
        ${status}
      </div>
      <div class="diff"><div class="drow"><span class="dl">صاحب الإعلان</span><div class="dnew">${esc(owner)}</div></div>
        <div class="drow"><span class="dl">تاريخ الطلب</span><div class="dnew">${esc(when || '—')}</div></div>
        <div class="drow"><span class="dl">الإعلان</span><div class="dnew">${esc(title)}<div style="font-size:11.5px;opacity:.6;direction:ltr;margin-top:4px">${esc(e.ad_id)}</div></div></div></div>
      <div class="aacts">
        <button class="ab ok" data-eok="${esc(e.id)}" data-ad="${esc(e.ad_id)}" data-act="del">موافقة على الحذف</button>
        <button class="ab no" data-eno="${esc(e.id)}" data-ad="${esc(e.ad_id)}" data-act="del">رفض</button>
        <a class="ab view" href="ad.html?id=${encodeURIComponent(e.ad_id)}" target="_blank" rel="noopener">عرض الإعلان</a>
      </div>
    </article>`;
  }

  function rowHTML(a) {
    const st = a.status || KMStore.PENDING;
    const badge = st === KMStore.APPROVED ? 'منشور' : st === KMStore.REJECTED ? 'مرفوض' : 'مستني الموافقة';
    const owner = KMStore.ownerName(a);
    return `<article class="arow">
      <img src="${esc((a.imgs && a.imgs[0]) || PH)}" alt="">
      <div class="ainfo">
        <div class="arow-top">
          <span class="aprice">${formatPrice(a.price)} <span>ج.م</span></span>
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
    document.getElementById('c-pending').textContent = num(counts.pending);
    document.getElementById('c-approved').textContent = num(counts.approved);
    document.getElementById('c-rejected').textContent = num(counts.rejected);
    const ce = document.getElementById('c-edits'), cd = document.getElementById('c-dels');
    if (ce) ce.textContent = num(editRows.length);
    if (cd) cd.textContent = num(delRows.length);
    const topOf = { pending: 'pending', edits: 'pending', dels: 'pending', approved: 'approved', rejected: 'approved', members: 'members', subs: 'subs', stats: 'subs', requests: 'requests', activity: 'activity' };
    const top = topOf[tab] || 'pending';
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === top));
    document.querySelectorAll('#subtabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    if (subtabs) subtabs.style.display = (top === 'pending' || top === 'approved') ? 'flex' : 'none';
    const cm = document.getElementById('c-members');
    if (cm) cm.textContent = num(Array.isArray(members) ? members.length : 0);

    const isSubs = top === 'subs';
    const isStats = tab === 'stats';
    const isMembers = top === 'members';
    subsBox.style.display = (isSubs && !isMembers) ? 'block' : 'none';
    statsBox.style.display = isStats ? 'block' : 'none';
    if (mlist) mlist.style.display = isMembers ? 'flex' : 'none';
    list.style.display = (isSubs || isStats || isMembers) ? 'none' : 'flex';

    if (top === 'requests') { list.style.display = 'flex'; emptyEl.style.display = 'none'; renderRequests(); return; }
    if (top === 'activity') { list.style.display = 'flex'; emptyEl.style.display = 'none'; renderActivity(); return; }
    if (isMembers) { emptyEl.style.display = 'none'; renderMembers(); return; }
    if (isSubs) { emptyEl.style.display = 'none'; renderSubs(); return; }
    if (isStats) { emptyEl.style.display = 'none'; renderStats(); return; }

    let extra = '';
    if (tab === 'edits') extra = editRows.map(editHTML).join('');
    if (tab === 'dels') extra = delRows.map(delHTML).join('');
    list.innerHTML = extra + rows.map(rowHTML).join('');
    const shown = rows.length + (tab === 'edits' ? editRows.length : tab === 'dels' ? delRows.length : 0);
    emptyEl.style.display = shown ? 'none' : 'block';
    emptyEl.textContent = tab === KMStore.PENDING ? 'مفيش إعلانات مستنية الموافقة'
      : tab === KMStore.APPROVED ? 'مفيش إعلانات موافق عليها'
      : tab === KMStore.REJECTED ? 'مفيش إعلانات مرفوضة'
      : tab === 'edits' ? 'مفيش طلبات تعديل' : 'مفيش طلبات حذف';
  }

  /* ---------- تاب «النشاط» ---------- */
  function actTail(dev) {
    const d = String(dev || '').replace(/[^a-z0-9]/gi, '');
    return d.slice(-4) || '؟';
  }
  /* وقت الحدث: الساعة والدقايق بأرقام لاتينية (زي الأسعار).
     الأرقام العربية في خط Cairo بتتقري غلط في الأحجام الصغيرة
     (5 بتطلع زي 0، و3 زي نقطة)، والوقت لازم يبان بالظبط.
     الدقايق دايمًا رقمين: 05 · 30 · 00. */
  function clockText(d) {
    const h24 = d.getHours();
    const m = d.getMinutes();
    const suffix = h24 < 12 ? 'ص' : 'م';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' + m : String(m)) + ' ' + suffix;
  }
  function actTime(v) {
    const d = adate(v);
    if (!d) return '';
    const now = new Date();
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    const t = clockText(d);
    if (days <= 0) return 'النهاردة ' + t;
    if (days === 1) return 'إمبارح ' + t;
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' · ' + t;
  }
  function actText(r) {
    const kind = r.kind;
    if (kind === 'join') {
      const who = r.name || ('عضو ' + actTail(r.device));
      if (r.ref) return who + ' انضم من لينك ' + r.ref;
      if (r.ref_device) return who + ' انضم من لينك عضو ' + actTail(r.ref_device);
      return who + ' انضم من غير لينك';
    }
    if (kind === 'ad') return 'إعلان جديد: ' + (r.title || '—') + (r.name ? ' — ' + r.name : '');
    if (kind === 'request') return 'طلب جديد: ' + (r.title || '—') + (r.name ? ' — ' + r.name : '');
    if (kind === 'delete') return 'حذف إعلان: ' + (r.title || '—');
    return 'حدث';
  }
  function renderActivity() {
    const box = document.getElementById('list');
    if (!box) return;
    if (!actRows.length) {
      box.innerHTML = '<div class="empty">مفيش نشاط لسه</div>';
      return;
    }
    box.innerHTML = actRows.map(r => {
      const kind = r.kind || '';
      return `<div class="arow act-row">
        <span class="act-dot act-${esc(kind)}"></span>
        <div class="arow-main">
          <b>${esc(actText(r))}</b>
          <span>${esc(actTime(r.at))}</span>
        </div>
      </div>`;
    }).join('');
  }

  /* ---------- طلبات «مطلوب» ---------- */
  let reqRows = [];
  let actRows = [];
  function renderRequests() {
    const box = document.getElementById('list');
    if (!box) return;
    const c = document.getElementById('c-reqs');
    if (c) c.textContent = num(reqRows.length);
    if (!reqRows.length) {
      box.innerHTML = '<div class="empty">مفيش طلبات لسه</div>';
      return;
    }
    box.innerHTML = reqRows.map(r => `<div class="arow" data-req="${esc(r.id)}">
      <div class="arow-main">
        <b>${esc(r.title)}</b>
        <span>${esc(r.city || '')}${r.area ? ' · ' + esc(r.area) : ''} · ${esc(r.name || '')} · ${esc(r.phone || '')}</span>
        ${r.desc ? `<span>${esc(r.desc)}</span>` : ''}
      </div>
      <div class="arow-acts"><button type="button" class="abtn abtn-del" data-hide="${esc(r.id)}">شيل الطلب</button></div>
    </div>`).join('');
  }
  function loadRequests() {
    if (!window.KMReq) return;
    KMReq.load().then(() => { reqRows = KMReq.all(); if (tab === 'requests') render(); });
  }

  /* ---------- الأعضاء: قايمة + تحديد الاشتراك والمدة ---------- */
  function renderMembers() {
    if (!mlist) return;
    const arr = Array.isArray(members) ? members : [];
    if (!arr.length) {
      mlist.innerHTML = '<div class="empty">مفيش أعضاء لسه</div>';
      return;
    }
    const days = [7, 15, 30, 60, 90];
    mlist.innerHTML = arr.map(m => {
      const joined = adate(m.joined_at);
      const joinedTxt = joined ? fmtDate(joined, true) : '';
      const left = Number(m.days_left || 0);
      const active = !!m.active && left > 0;
      return `<div class="mrow" data-dev="${esc(m.device)}">
        <div class="mrow-top">
          <b>${esc(m.name || 'عضو')}</b>
          <span class="mchip ${active ? 'ok' : 'off'}">${active ? 'فاضل ' + num(left) + ' يوم' : 'خلصت'}</span>
        </div>
        <div class="mrow-sub">انضم ${esc(joinedTxt)} · دعوات ${num(m.invites || 0)} · ${m.plan === 'paid' ? 'مدفوع' : 'مجاني'}</div>
        <div class="mrow-acts">
          <select class="msel" data-plan>
            <option value="free" ${m.plan === 'paid' ? '' : 'selected'}>مجاني</option>
            <option value="paid" ${m.plan === 'paid' ? 'selected' : ''}>مدفوع</option>
          </select>
          <select class="msel" data-days>
            ${days.map(d => `<option value="${d}" ${left === d ? 'selected' : ''}>${num(d)} يوم</option>`).join('')}
          </select>
          <button class="mbtn" type="button" data-save>حفظ</button>
        </div>
      </div>`;
    }).join('');
  }

  document.addEventListener('click', (e) => {
    const hb = e.target.closest('[data-hide]');
    if (!hb) return;
    const id = hb.getAttribute('data-hide');
    hb.disabled = true;
    KMStore.adminHideRequest(id).then(ok => {
      hb.disabled = false;
      if (ok) { reqRows = reqRows.filter(x => String(x.id) !== String(id)); renderRequests(); }
      else if (typeof toastA === 'function') toastA('مش عارف أشيل الطلب — جرّب تاني');
    });
  });

  if (mlist) mlist.addEventListener('click', (e) => {
    const b = e.target.closest('[data-save]');
    if (!b) return;
    const row = b.closest('.mrow');
    if (!row) return;
    const dev = row.dataset.dev;
    const plan = row.querySelector('[data-plan]').value;
    const daysN = row.querySelector('[data-days]').value;
    b.disabled = true;
    KMStore.adminSetMemberPlan(dev, plan, daysN).then(ok => {
      b.disabled = false;
      toast(ok ? 'اتحفظ — بقى ' + (plan === 'paid' ? 'مدفوع' : 'مجاني') + ' ' + num(daysN) + ' يوم' : 'مش اتحفظ');
      if (ok) refresh();
    });
  });

  /* ---------- الدخول (المفتاح السري بس) ---------- */
  saveSecret.addEventListener('click', () => {
    const v = secretIn.value.trim();
    if (!v) { kerr.textContent = 'الصق المفتاح السري الأول'; return; }
    kerr.textContent = '';
    saveSecret.disabled = true;
    KMStore.checkSecret(v).then((ok) => {
      saveSecret.disabled = false;
      if (!ok) { kerr.textContent = 'المفتاح غلط'; return; }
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

  document.querySelectorAll('#tabs button, #subtabs button').forEach(b => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    rows = []; sellers = []; members = null;
    if (tab === 'activity') actRows = [];
    if (tab === 'requests') loadRequests();
    render();
    refresh();
  }));

  /* طلب حذف إعلانه اتمسح خلاص: بنقفله لوحدنا من غير ما حد يدوس «موافقة» */
  const staleTried = {};
  function closeStaleDels(known) {
    const stale = delRows.filter(e => !known[String(e.ad_id)] && !staleTried[String(e.id)]);
    if (!stale.length) return;
    stale.forEach(e => { staleTried[String(e.id)] = 1; });
    Promise.all(stale.map(e => KMStore.decideEdit(e.id, true))).then(list => {
      const done = list.filter(r => r && r.ok).length;
      if (!done) return;
      toast(done === 1 ? 'طلب حذف إعلان اتمسح خلاص — اتقفل' : num(done) + ' طلبات حذف اتقفلت — إعلاناتها متمسوحة خلاص');
      refresh();
    });
  }

  /* ---------- رسايل الفشل: كل سبب ورسالته ---------- */
  function whyText(why) {
    if (why === 'auth') return 'المفتاح السري مش صح';
    if (why === 'srv') return 'السيرفر رفض الطلب';
    if (why === 'nope') return 'الطلب مش موجود أو اتغيّر';
    return 'اتأكد من النت';
  }
  function whyMsg(why) { return 'مش اتحفظ — ' + whyText(why); }

  /* ---------- أزرار المراجعة ---------- */
  list.addEventListener('click', (e) => {
    const ok = e.target.closest('[data-ok]');
    const no = e.target.closest('[data-no]');
    const feat = e.target.closest('[data-feat]');
    const del = e.target.closest('[data-del]');

    const eok = e.target.closest('[data-eok]');
    const eno = e.target.closest('[data-eno]');
    if (eok || eno) {
      const btn = eok || eno;
      const id = btn.dataset[eok ? 'eok' : 'eno'];
      const adId = btn.dataset.ad || id.replace(/^(ed|del):/, '').split(':')[0];
      const approve = !!eok;
      const isDel = btn.dataset.act ? btn.dataset.act === 'del' : id.indexOf('del:') === 0;
      btn.disabled = true;
      const done = (msg) => { toast(msg); refresh(); };
      /* نقفل الطلب نفسه — ولو السيرفر قال «مش موجود» يبقى اتحسم قبله */
      const closeReq = (msgOnOk) => KMStore.decideEdit(id, true).then(r => {
        if (r.ok) return done(msgOnOk);
        if (r.why === 'nope') {
          /* «مش موجود» ممكن تكون الطلب اتحسم، وممكن تكون المفتاح غلط — بنسأل */
          return KMStore.adminKeyOk().then(k => done(k ? 'الطلب ده اتحسم خلاص — اتشال من الليستة' : whyMsg('auth')));
        }
        done(whyMsg(r.why));
      });
      if (approve && isDel) {
        KMStore.adminRemove(adId).then(res => {
          if (res.ok) return closeReq('الإعلان اتحذف والطلب اتقفل');
          /* الإعلان متمسوح خلاص: الحذف حاصل أصلًا — بنقفل الطلب بهدوء من غير رسالة خطأ */
          if (res.why === 'nope') {
            return KMStore.adminKeyOk().then(k => {
              if (!k) return done(whyMsg('auth'));
              closeReq('الإعلان كان متمسوح خلاص — الطلب اتقفل');
            });
          }
          /* فشل حقيقي (نت/مفتاح/سيرفر): الطلب يفضل مفتوح ومنقولش إنه اتحفظ */
          done(whyMsg(res.why));
        });
      } else if (approve) {
        KMStore.decideEdit(id, true).then(r => {
          if (r.ok) return done('التعديل اتوافق عليه واتنشر');
          if (r.why === 'nope') return done('الطلب ده اتحسم خلاص — اتشال من الليستة');
          done(whyMsg(r.why));
        });
      } else {
        KMStore.decideEdit(id, false).then(r => {
          if (r.ok) return done('الطلب اترفض');
          if (r.why === 'nope') return done('الطلب ده اتحسم خلاص — اتشال من الليستة');
          done(whyMsg(r.why));
        });
      }
      return;
    }

    if (ok) {
      KMStore.adminSet(ok.dataset.ok, { status: KMStore.APPROVED })
        .then(r => { toast(r.ok ? 'الإعلان اتنشر' : whyMsg(r.why)); refresh(); });
      return;
    }
    if (no) {
      KMStore.adminSet(no.dataset.no, { status: KMStore.REJECTED })
        .then(r => { toast(r.ok ? 'الإعلان اترفض' : whyMsg(r.why)); refresh(); });
      return;
    }
    if (feat) {
      const id = feat.dataset.feat;
      const cur = rows.find(a => a.id === id);
      const next = !(cur && cur.featured);
      KMStore.adminSet(id, { featured: next })
        .then(r => { toast(r.ok ? (next ? 'الإعلان بقى مميز' : 'اتشال التمييز') : whyMsg(r.why)); refresh(); });
      return;
    }
    if (del) {
      if (!confirm('تحذف الإعلان ده نهائيًا؟')) return;
      KMStore.adminRemove(del.dataset.del).then(r => { toast(r.ok ? 'الإعلان اتحذف' : whyMsg(r.why)); refresh(); });
    }
  });

  statsBox.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-statsub]');
    if (!sel) return;
    KMStore.setTier(sel.dataset.statsub, sel.value).then(r => {
      toast(r.ok ? 'اتغير اشتراك ' + sel.dataset.statsub : whyMsg(r.why));
      refresh();
    });
  });

  subsBox.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-sub]');
    if (!sel) return;
    KMStore.setTier(sel.dataset.sub, sel.value).then(r => {
      toast(r.ok ? 'اتغير اشتراك ' + sel.dataset.sub : whyMsg(r.why));
      refresh();
    });
  });

  /* بنستنى البيانات الأول، وبعدين نظهر الشاشة المناسبة */
  if (KMStore.ready) KMStore.ready(show); else show();
})();
