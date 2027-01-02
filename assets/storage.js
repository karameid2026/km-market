/* ============================================================
   KM — طبقة التخزين (Storage layer)
   كل قراءة وكتابة للبيانات بتعدي من الملف ده.

   البيانات بقت على Supabase (قاعدة بيانات على السيرفر) عشان
   الإعلانات تظهر لكل الناس، مش على جهاز واحد.
   لو النت وقع أو Supabase رد بخطأ: الموقع بيكمل شغل بآخر نسخة
   محفوظة على الجهاز، ولو مفيش نسخة بيعرض بيانات العرض التجريبية.
   ============================================================ */
const KMStore = (function () {
  const ADS_KEY    = 'km_ads_v1';        /* إعلانات الجهاز ده (اللي هو أضافها) */
  const FAV_KEY    = 'km_favs_v1';
  const ADMIN_KEY  = 'km_admin_v1';
  const SUBS_KEY   = 'km_subs_v1';       /* نسخة محلية من الاشتراكات */
  const ME_KEY     = 'km_me_v1';
  const TEL_KEY    = 'km_tel_v1';        /* رقم التليفون اللي اتكتب آخر مرة */
  const EDIT_KEY   = 'km_edits_v1';      /* طلبات تعديل الإعلانات (محلي) */
  const SECRET_KEY = 'km_secret_v1';     /* المفتاح السري — على جهاز الإدارة بس */
  const SNAP_KEY   = 'km_snapshot_v1';   /* آخر نسخة جت من السيرفر */
  const DEVICE_KEY = 'km_device_v1';     /* رقم الجهاز (نفس اللي في extras.js) */
  const ADMIN_CACHE = 'km_admin_cache_v1'; /* إعلانات شافها الإدارة — عشان يقدر يعاينها */
  const REF_KEY    = 'km_ref_v1';        /* كود الدعوة — محفوظ على الجهاز عشان أزرار المشاركة تشتغل من غير نت */

  const PENDING = 'pending';
  const APPROVED = 'approved';
  const REJECTED = 'rejected';

  function cfg() { return window.KM_CONFIG || {}; }
  function plans() { return cfg().plans || {}; }
  function sb() { return cfg().supabase || {}; }
  function online() { return !!(sb().url && sb().key); }

  /* ---------- localStorage ---------- */
  function read(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function drop(key) { try { localStorage.removeItem(key); } catch (e) {} }

  /* ---------- الاتصال بـ Supabase (REST) ---------- */
  function base(path) { return String(sb().url).replace(/\/+$/, '') + path; }

  function call(path, opts, ms) {
    const o = Object.assign({}, opts || {});
    const key = sb().key;
    o.headers = Object.assign({
      'apikey': key,
      'Authorization': 'Bearer ' + key,
      'Content-Type': 'application/json'
    }, o.headers || {});
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    let timer = null;
    if (ctrl) { o.signal = ctrl.signal; timer = setTimeout(() => ctrl.abort(), ms || 8000); }
    return fetch(base(path), o).then(res => {
      if (timer) clearTimeout(timer);
      return res.text().then(txt => {
        let body = null;
        try { body = txt ? JSON.parse(txt) : null; } catch (e) { body = txt; }
        return { ok: res.ok, status: res.status, body: body };
      });
    }).catch(err => {
      if (timer) clearTimeout(timer);
      return { ok: false, status: 0, body: null, error: err };
    });
  }

  function rpc(fn, args, ms) {
    return call('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args || {}) }, ms);
  }

  /* ---------- تحويل بين صف السيرفر وشكل الإعلان في الموقع ---------- */
  function utcToday() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function fromRow(r) {
    if (!r) return null;
    return {
      id: String(r.id),
      title: r.title || '',
      desc: r.description || '',
      price: Number(r.price || 0),
      cat: r.category || '',
      sub: r.sub || '',
      offer: !!r.is_offer,
      oldPrice: Number(r.old_price || 0),
      offerEnd: r.offer_end ? String(r.offer_end).slice(0, 10) : '',
      city: r.city || '',
      area: r.area || '',
      cond: r.cond === 'new' ? 'new' : 'used',
      phone: r.phone || '',
      sellerName: r.seller_name || '',
      featured: !!r.featured,
      soldAt: r.sold_at ? String(r.sold_at) : '',
      status: r.status || APPROVED,
      date: String(r.ad_date || (r.created_at ? String(r.created_at).slice(0, 10) : today())).slice(0, 10),
      imgs: Array.isArray(r.images) ? r.images : []
    };
  }

  /* الأعمدة الجديدة (الفرع + العرض): بتتبعت بس لو السيرفر فيه الأعمدة دي،
     عشان إضافة إعلان متكسرش لو السكربت لسه ما اتشغّلش. */
  function toRow(a, extras) {
    const row = {
      id: String(a.id),
      title: a.title,
      description: a.desc || '',
      price: Number(a.price || 0),
      category: a.cat,
      city: a.city,
      area: a.area || null,
      phone: a.phone || null,
      images: Array.isArray(a.imgs) ? a.imgs : [],
      status: a.status || PENDING,
      featured: !!a.featured,
      cond: a.cond === 'new' ? 'new' : 'used',
      seller_name: a.sellerName || null,
      ad_date: a.date || utcToday()
    };
    if (extras) {
      row.sub = a.sub || null;
      row.is_offer = !!a.offer;
      row.old_price = a.offer && Number(a.oldPrice) > 0 ? Number(a.oldPrice) : null;
      row.offer_end = a.offer && a.offerEnd ? String(a.offerEnd).slice(0, 10) : null;
    }
    /* عمود device بيتبعت بس لو الدالة اللي بتتحقق من الملكية موجودة على السيرفر،
       وإلا الإدخال نفسه هيفشل لأن العمود مش موجود */
    if (delOk === true) row.device = deviceId();
    return row;
  }

  /* هل قاعدة البيانات فيها أعمدة الفرع والعرض؟ (بنسأل مرة واحدة في الصفحة) */
  let extrasOk = null;
  function extrasSupported() {
    if (extrasOk !== null) return Promise.resolve(extrasOk);
    if (!online()) return Promise.resolve(false);
    return call('/rest/v1/ads?select=id,sub,is_offer,old_price,offer_end&limit=1', { method: 'GET' }, 6000)
      .then(r => { if (r.ok) extrasOk = true; return !!r.ok; })
      .catch(() => false);
  }

  /* ---------- الإعلانات المحلية (اللي اتضافت من الجهاز ده) ---------- */
  function myAdsRaw() {
    const rows = read(ADS_KEY, []);
    return Array.isArray(rows) ? rows.map(a => Object.assign({ status: PENDING }, a)) : [];
  }
  function saveMyAds(rows) { write(ADS_KEY, rows); }

  /* مفيش إعلانات تجريبية خالص — لو الداتا فاضية بنعرض حالة فاضية محترمة */
  function seedAds() { return []; }
  /* ---------- التحميل من السيرفر ---------- */
  let remoteAds = null;     /* مصفوفة الإعلانات الموافق عليها، أو null */
  let remotePlans = null;   /* {اسم: خطة} */
  let mode = 'local';       /* server | cache | local */
  let loading = null;

  function planMapFrom(rows) {
    const m = {};
    (rows || []).forEach(r => { if (r && r.name) m[String(r.name)] = r.tier; });
    return m;
  }

  function snapshotSave() {
    write(SNAP_KEY, { at: Date.now(), ads: remoteAds || [], plans: remotePlans || {} });
  }
  function snapshotLoad() {
    const v = read(SNAP_KEY, null);
    return (v && Array.isArray(v.ads)) ? v : null;
  }

  /* الإعلان اللي كان مستني على الجهاز ولقيته موافق عليه على السيرفر */
  function refreshLocalStatuses() {
    if (!remoteAds || !remoteAds.length) return;
    const rows = myAdsRaw();
    let changed = false;
    rows.forEach(a => {
      const r = remoteAds.find(x => x.id === a.id);
      if (r && r.status !== a.status) { a.status = r.status; a.synced = true; changed = true; }
    });
    if (changed) saveMyAds(rows);
  }

  /* الإعلانات اللي اتضافت من غير نت بتتبعت لوحدها أول ما النت يرجع */
  function pushPending() {
    const rows = myAdsRaw().filter(a => !a.synced);
    if (!rows.length) return Promise.resolve();
    return Promise.all(rows.map(a => postAd(a).then(ok => { if (ok) markSynced(a.id); })));
  }

  function load() {
    if (loading) return loading;
    if (!online()) { mode = 'local'; loading = Promise.resolve(mode); return loading; }
    /* بنسأل الأول لو الحذف الفوري متاح، عشان الإعلانات الجديدة تتسجل باسم الجهاز */
    loading = deleteSupported()
      .then(() => serverToday())
      .then(sc => { if (sc != null && sc > dayLedger().n) write(DAY_KEY, { d: cairoDate(), n: sc }); })
      .then(() => Promise.all([
      call('/rest/v1/ads?select=*&status=eq.approved&order=created_at.desc', { method: 'GET' }, 6000),
      call('/rest/v1/seller_plans?select=name,tier', { method: 'GET' }, 6000)
    ])).then(function (res) {
      const adsRes = res[0], plansRes = res[1];
      if (adsRes.ok && Array.isArray(adsRes.body)) {
        remoteAds = adsRes.body.map(fromRow);
        remotePlans = (plansRes.ok && Array.isArray(plansRes.body)) ? planMapFrom(plansRes.body) : null;
        mode = 'server';
        snapshotSave();
        refreshLocalStatuses();
        return pushPending().then(() => mode);
      }
      throw new Error('server');
    }).catch(function () {
      const snap = snapshotLoad();
      if (snap) { remoteAds = snap.ads; remotePlans = snap.plans || null; mode = 'cache'; }
      else { mode = 'local'; }
      return mode;
    });
    return loading;
  }

  /* الموقع بيستنى التحميل قبل ما يرسم، وبعد كده بيكمل عادي */
  function ready(fn) {
    const p = load();
    if (typeof fn === 'function') p.then(() => { try { fn(); } catch (e) {} });
    return p;
  }

  function mode_() { return mode; }

  /* ---------- الإعلانات: القراءة ---------- */
  function publicAds() {
    const remote = (remoteAds || []).slice();
    const ids = {};
    const out = [];

    const add = (a) => {
      if (!a || ids[a.id]) return;
      /* متباع من أكتر من 3 أيام (72 ساعة) = اتشال من الموقع لوحده */
      if (soldExpired(a)) return;
      ids[a.id] = true;
      out.push(a);
    };

    /* فيه إعلانات على السيرفر؟ يبقى السيرفر هو المرجع، ومفيش خلط مع التجريبيين */
    if (remote.length) {
      remote.forEach(add);
      myAdsRaw().forEach(a => { if (a.status === APPROVED) add(a); });
      return out;
    }

    /* القاعدة فاضية (أو مش متاحة): بنعرض إعلانات الجهاز ده بس، ومفيش أي بيانات مزيفة */
    myAdsRaw().forEach(a => { if (a.status === APPROVED) add(a); });
    return out;
  }

  function ads() { return publicAds().concat(myAdsRaw()); }
  function myAds() { return myAdsRaw(); }

  function byId(id) {
    const all = ads();
    for (let i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    /* الإعلان ممكن يكون مستني الموافقة: الإدارة بس شافته، فبنلاقيه في الكاش */
    const cached = read(ADMIN_CACHE, []);
    if (Array.isArray(cached)) {
      for (let i = 0; i < cached.length; i++) if (cached[i] && cached[i].id === id) return cached[i];
    }
    return null;
  }

  /* بنحفظ اللي الإدارة شافته عشان زرار «عرض» يفتح الإعلان قبل الموافقة */
  function cacheAdminRows(rows) {
    if (!Array.isArray(rows) || !rows.length) return;
    const cur = read(ADMIN_CACHE, []);
    const m = {};
    (Array.isArray(cur) ? cur : []).forEach(a => { if (a && a.id) m[a.id] = a; });
    rows.forEach(a => { if (a && a.id) m[a.id] = a; });
    const arr = Object.keys(m).map(k => m[k]);
    write(ADMIN_CACHE, arr.slice(-300));
  }
  function byStatus(status) { return myAdsRaw().filter(a => a.status === status); }

  /* ---------- الإعلانات: الكتابة ---------- */
  function markSynced(id) {
    const rows = myAdsRaw();
    const i = rows.findIndex(a => a.id === id);
    if (i < 0) return;
    rows[i].synced = true;
    saveMyAds(rows);
  }

  function postAd(a) {
    const base = Object.assign({}, a, { status: PENDING, featured: false });
    return extrasSupported().then(extra => call('/rest/v1/ads', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify(toRow(base, extra))
    }, 30000)).then(r => r.ok || r.status === 201);
  }

  /* add(ad, cb) — cb(ok) بتتنادى لما الإرسال للسيرفر يخلص */
  function add(ad, cb) {
    const row = Object.assign({}, ad, { status: PENDING, featured: false, synced: false });
    const rows = myAdsRaw();
    rows.unshift(row);
    saveMyAds(rows);

    if (!online()) { if (cb) cb(false); return row.id; }

    postAd(row).then(ok => {
      if (ok) markSynced(row.id);
      if (cb) cb(ok);
    });
    return row.id;
  }

  function setStatus(id, status) {
    const rows = myAdsRaw();
    const i = rows.findIndex(a => a.id === id);
    if (i < 0) return false;
    rows[i].status = status;
    saveMyAds(rows);
    return true;
  }

  function remove(id, cb) {
    const rows = myAdsRaw().filter(a => a.id !== id);
    saveMyAds(rows);
    if (!online()) { if (cb) cb(false); return; }
    /* الحذف من السيرفر صلاحية إدارة، فلو مش مسموح بنقول للمستخدم.
       بنطلب الصفوف اللي اتحذفت فعلًا عشان نعرف إذا كان مسموح ولا لأ. */
    call('/rest/v1/ads?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE',
      headers: { 'Prefer': 'return=representation' }
    }, 10000).then(r => {
      const deleted = Array.isArray(r.body) && r.body.length > 0;
      if (cb) cb(!!(r.ok && deleted));
    });
  }

  function counts() {
    const rows = myAdsRaw();
    return {
      pending: rows.filter(a => a.status === PENDING).length,
      approved: rows.filter(a => a.status === APPROVED).length,
      rejected: rows.filter(a => a.status === REJECTED).length,
      total: rows.length
    };
  }

  /* ---------- الاشتراكات ---------- */
  function nameKey(n) { return String(n == null ? '' : n).trim(); }

  function subsMap() {
    const seed = Object.assign({}, cfg().seedSubs || {});
    /* وضع العرض: مفيش إعلانات على السيرفر (أو مش متاح) */
    const demo = !(remoteAds && remoteAds.length);

    if (remotePlans) {
      if (Object.keys(remotePlans).length) return remotePlans;   /* السيرفر فيه اشتراكات */
      return demo ? seed : {};                                   /* فاضي: التجريبيين في وضع العرض بس */
    }
    if (!demo) return {};
    const m = read(SUBS_KEY, null);
    if (m) return m;
    write(SUBS_KEY, seed);
    return seed;
  }
  function ownerName(ad) {
    if (!ad) return '';
    return nameKey(ad.sellerName) ||
      (typeof SELLERS !== 'undefined' && SELLERS[ad.seller] && SELLERS[ad.seller].name) || 'مستخدم KM';
  }
  function tierOf(name) {
    const t = subsMap()[nameKey(name)];
    return plans()[t] ? t : 'free';
  }
  function planOf(name) {
    const tier = tierOf(name);
    return Object.assign({ tier: tier }, plans()[tier] || { label: 'مجاني', maxAds: 5, maxPhotos: 5, badge: '' });
  }
  function adsByOwner(name) {
    const k = nameKey(name);
    return ads().filter(a => ownerName(a) === k);
  }
  /* قايمة إعلانات من غير تكرار (publicAds بيدخل فيها إعلانات الجهاز كمان) */
  function adsUnique() {
    const m = {};
    ads().forEach(a => { if (a && a.id != null) m[String(a.id)] = a; });
    return Object.keys(m).map(k => m[k]);
  }
  function adsByOwnerUnique(name) {
    const k = nameKey(name);
    return adsUnique().filter(a => ownerName(a) === k);
  }
  function quota(name) {
    const plan = planOf(name);
    const used = adsByOwnerUnique(name).length;
    return { plan: plan, used: used, left: Math.max(0, plan.maxAds - used), ok: used < plan.maxAds };
  }

  /* تاريخ النهاردة بتوقيت القاهرة (مش UTC) — 'YYYY-MM-DD' */
  function cairoDate(d) {
    const t = d || new Date();
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
    } catch (e) {
      return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    }
  }

  /* دفتر يومي على الجهاز: العدد بيزيد مع كل نشر ومابينقصش لما يحذف */
  const DAY_KEY = 'km_day_v1';
  function dayLedger() {
    const v = read(DAY_KEY, null) || {};
    const t = cairoDate();
    if (v && v.d === t && typeof v.n === 'number') return v;
    return { d: t, n: 0 };
  }
  function bumpDay() {
    const v = dayLedger();
    write(DAY_KEY, { d: v.d, n: v.n + 1 });
  }
  let todayOk = null;
  function todaySupported() {
    if (todayOk !== null) return Promise.resolve(todayOk);
    if (!online()) return Promise.resolve(false);
    return rpc('km_ads_today', { p_device: deviceId() }, 6000)
      .then(r => { todayOk = !!r.ok; return todayOk; })
      .catch(() => false);
  }
  function serverToday() {
    return todaySupported().then(ok => ok
      ? rpc('km_ads_today', { p_device: deviceId() }, 6000).then(r => (r.ok && Number(r.body) >= 0) ? Number(r.body) : null).catch(() => null)
      : null);
  }

  /* رصيد اليوم: عدد الإعلانات اللي نزّلها صاحب الاسم النهاردة (بيتضمن المستنية للموافقة) */
  function quotaToday(name) {
    const plan = planOf(name);
    const key = nameKey(name);
    const today = cairoDate();
    /* الحد اليومي واحد لكل الخطط: لو الخطة مش حاطة رقم، بناخد بتاع «مجاني» */
    const per = Number(plan.maxAdsPerDay || (plans().free || {}).maxAdsPerDay || 0);
    const fromAds = adsUnique().filter(a => ownerName(a) === key && String(a.date || '') === today).length;
    const usedToday = Math.max(fromAds, dayLedger().n);   /* الحذف مابيرجّعش رصيد اليوم */
    return {
      plan: plan,
      today: today,
      usedToday: usedToday,
      perDay: per,
      leftToday: per > 0 ? Math.max(0, per - usedToday) : null,
      okToday: per > 0 ? usedToday < per : true
    };
  }
  function sellersList() {
    const map = {};
    ads().forEach(a => { const n = ownerName(a); map[n] = (map[n] || 0) + 1; });
    Object.keys(subsMap()).forEach(n => { if (map[n] == null) map[n] = 0; });
    return Object.keys(map).map(n => ({ name: n, ads: map[n], tier: tierOf(n) }));
  }
  function myName() { return read(ME_KEY, ''); }
  function setMyName(n) { write(ME_KEY, nameKey(n)); }
  function myPhone() { return read(TEL_KEY, ''); }
  function setMyPhone(v) { write(TEL_KEY, String(v == null ? '' : v).trim()); }

  /* ---------- طلبات تعديل الإعلان ----------
     التعديل مبيتطبقش على طول: بيتبعت كطلب للإدارة، والإعلان
     المنشور بيفضل زي ما هو لحد ما تتوافق عليه. */
  function editMap() { const m = read(EDIT_KEY, {}); return (m && typeof m === 'object') ? m : {}; }
  function editPendingOf(adId) { return editMap()[String(adId)] || null; }
  function setEditLocal(adId, payload, status) {
    const m = editMap();
    m[String(adId)] = { payload: payload || (m[String(adId)] || {}).payload || {}, status: status || 'pending', at: new Date().toISOString() };
    write(EDIT_KEY, m);
  }
  function setEditStatus(adId, status) {
    const m = editMap();
    if (m[String(adId)]) { m[String(adId)].status = status; write(EDIT_KEY, m); }
  }
  function clearEditLocal(adId) { const m = editMap(); delete m[String(adId)]; write(EDIT_KEY, m); }

  /* التعديل اتوافق عليه: بنطبّقه على النسخة المحلية كمان */
  function applyEditLocal(adId, payload) {
    const rows = myAdsRaw();
    const a = rows.filter(x => String(x.id) === String(adId))[0];
    if (a && payload) {
      const map = { title: 'title', description: 'desc', price: 'price', category: 'cat', sub: 'sub', city: 'city',
                    area: 'area', cond: 'cond', phone: 'phone', seller_name: 'sellerName', images: 'imgs',
                    is_offer: 'offer', old_price: 'oldPrice', offer_end: 'offerEnd' };
      Object.keys(map).forEach(k => {
        const v = payload[k];
        if (v === undefined || v === null || v === '') return;
        a[map[k]] = v;
      });
      saveMyAds(rows);
    }
    clearEditLocal(adId);
  }

  /* ---------- عدّاد المشاهدات (على السيرفر بس) ---------- */
  function trackView(id) {
    if (!online() || !id) return Promise.resolve(null);
    return rpc('km_view', { p_id: String(id) }, 8000)
      .then(r => (r.ok ? true : null))
      .catch(() => null);
  }
  /* أعلى الإعلانات مشاهدة: بيرجع null لو العدّاد مش جاهز على السيرفر */
  function topViewed(n) {
    if (!online()) return Promise.resolve(null);
    return rpc('km_top_viewed', { p_limit: Number(n) || 6 }, 8000)
      .then(r => (r.ok && Array.isArray(r.body)) ? r.body : null)
      .catch(() => null);
  }

  /* رقم الجهاز — نفس المفتاح اللي extras.js بيستخدمه */
  function deviceId() {
    let id = read(DEVICE_KEY, null);
    if (typeof id === 'string' && id.length >= 8) return id;
    let rnd = '';
    try {
      const a = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(a);
      for (let i = 0; i < a.length; i++) rnd += ('0' + a[i].toString(16)).slice(-2);
    } catch (e) { rnd = String(Date.now()) + Math.random().toString(16).slice(2, 10); }
    id = 'k' + rnd;
    write(DEVICE_KEY, id);
    return id;
  }

  /* ---------- حالة العضو (أيام فاضلة + دعوات) — من السيرفر بس ---------- */
  function memberState() {
    if (!online()) return Promise.resolve(null);
    return rpc('km_member_state', { p_device: deviceId() }, 8000)
      .then(r => {
        const d = (r.ok && r.body && typeof r.body === 'object') ? r.body : null;
        /* بنحفظ الكود على الجهاز: أزرار المشاركة لازم تشتغل حتى لو النت قطع */
        if (d && d.ref_code) { try { write(REF_KEY, String(d.ref_code)); } catch (e) {} }
        return d;
      })
      .catch(() => null);
  }
  /* كود الدعوة المحفوظ على الجهاز (فاضي لو لسه ما انضمش) */
  function myRef() { return String(read(REF_KEY, '') || ''); }

  /* هل السيرفر جاهز لطلبات التعديل؟ (دالة km_my_edit موجودة؟) */
  let editsOk = null;
  function editsSupported() {
    if (editsOk !== null) return Promise.resolve(editsOk);
    if (!online()) return Promise.resolve(false);
    return rpc('km_my_edit', { p_ad_id: '__probe__', p_device: deviceId() }, 6000)
      .then(r => { if (r.ok) editsOk = true; return !!r.ok; })
      .catch(() => false);
  }

  function submitEdit(adId, payload) {
    const body = {
      id: 'ed:' + String(adId) + ':' + Date.now(),
      ad_id: String(adId),
      payload: Object.assign({ device: deviceId() }, payload || {}),
      status: 'pending'
    };
    setEditLocal(adId, body.payload, 'pending');
    if (!online()) return Promise.resolve({ ok: true, offline: true });
    return editsFor(adId).then(list => {
      if ((list || []).some(x => x.status === 'pending')) return { ok: false, conflict: true };
      return call('/rest/v1/ad_edits', {
        method: 'POST',
        headers: { 'Prefer': 'return=minimal' },
        body: JSON.stringify(body)
      }, 20000).then(r => {
        if (r.ok || r.status === 201) return { ok: true };
        if (r.status === 409) return { ok: false, conflict: true };
        return { ok: false, status: r.status };
      });
    }).catch(() => ({ ok: false, status: 0 }));
  }

  /* طلب حذف من الموقع: بيروح للإدارة (الحذف نفسه صلاحية إدارة) */
  /* ---------- حذف العضو لإعلانه بنفسه (فوري) ---------- */
  let delOk = null;
  function deleteSupported() {
    if (delOk !== null) return Promise.resolve(delOk);
    if (!online()) return Promise.resolve(false);
    return rpc('km_delete_my_ad', { p_id: '__probe__', p_device: deviceId() }, 6000)
      .then(r => { delOk = !!r.ok; return delOk; })
      .catch(() => false);
  }
  /* بيرجع {ok:true} لو الإعلان اتشال، {unsupported:true} لو الدالة لسه مش على السيرفر */
  function deleteMine(adId) {
    return deleteSupported().then(ok => {
      if (!ok) return { ok: false, unsupported: true };
      return rpc('km_delete_my_ad', { p_id: String(adId), p_device: deviceId() }, 12000)
        .then(r => {
          if (!r.ok) return { ok: false };
          const done = r.body === true || r.body === 'true';
          if (done) saveMyAds(myAdsRaw().filter(a => String(a.id) !== String(adId)));
          return { ok: done };
        })
        .catch(() => ({ ok: false }));
    });
  }

  /* ---------- «تم البيع» ----------
     الإعلان المتباع بيفضل ظاهر 3 أيام (72 ساعة) وبعدها بيتشال من القوايم،
     والحساب من sold_at عند كل قراءة (مفيش كرون). */
  let soldOk = null;
  const SOLD_WINDOW_MS = 72 * 60 * 60 * 1000;   /* 3 أيام */

  function soldSupported() {
    if (soldOk !== null) return Promise.resolve(soldOk);
    if (!online()) return Promise.resolve(false);
    return rpc('km_mark_sold', { p_id: '__probe__', p_device: deviceId() }, 6000)
      .then(r => { soldOk = !!r.ok; return soldOk; })
      .catch(() => false);
  }
  /* عدّى على «تم البيع» أكتر من 72 ساعة؟ */
  function soldExpired(a) {
    const t = a && a.soldAt ? Date.parse(a.soldAt) : NaN;
    if (!isFinite(t)) return false;
    return (Date.now() - t) > SOLD_WINDOW_MS;
  }
  function isSold(a) { return !!(a && a.soldAt); }

  function markSold(adId) {
    return soldSupported().then(ok => {
      if (!ok) return { ok: false, unsupported: true };
      return rpc('km_mark_sold', { p_id: String(adId), p_device: deviceId() }, 12000)
        .then(r => {
          if (!r.ok) return { ok: false };
          const done = r.body === true || r.body === 'true';
          if (done) {
            const rows = myAdsRaw();
            const i = rows.findIndex(a => String(a.id) === String(adId));
            if (i >= 0) { rows[i].soldAt = new Date().toISOString(); saveMyAds(rows); }
          }
          return { ok: done };
        })
        .catch(() => ({ ok: false }));
    });
  }

  function unmarkSold(adId) {
    return soldSupported().then(ok => {
      if (!ok) return { ok: false, unsupported: true };
      return rpc('km_unsold', { p_id: String(adId), p_device: deviceId() }, 12000)
        .then(r => {
          if (!r.ok) return { ok: false };
          const done = r.body === true || r.body === 'true';
          if (done) {
            const rows = myAdsRaw();
            const i = rows.findIndex(a => String(a.id) === String(adId));
            if (i >= 0) { rows[i].soldAt = ''; saveMyAds(rows); }
          }
          return { ok: done };
        })
        .catch(() => ({ ok: false }));
    });
  }

  function requestDelete(adId) {
    if (!online()) return Promise.resolve({ ok: false });
    const a = myAds().filter(x => String(x.id) === String(adId))[0] || {};
    return call('/rest/v1/ad_edits', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify({
        id: 'del:' + String(adId) + ':' + Date.now(),
        ad_id: String(adId),
        payload: { action: 'delete', device: deviceId(), title: a.title || '', seller_name: a.sellerName || '', area: a.area || '', city: a.city || '' },
        status: 'pending'
      })
    }, 15000).then(r => ({ ok: !!(r.ok || r.status === 201), conflict: r.status === 409 }))
      .catch(() => ({ ok: false }));
  }

  /* هل الإعلان اتعدّل مرة خلاص؟ (طلب مستني أو اتوافق عليه) */
  function editsUsed(adId) {
    const loc = editMap()[String(adId)];
    const localUsed = !!(loc && loc.status && loc.status !== 'rejected' && (!loc.payload || loc.payload.action !== 'delete'));
    if (localUsed) return Promise.resolve(true);
    if (!online()) return Promise.resolve(false);
    return editsFor(adId).then(list => (list || []).some(x =>
      x.status !== 'rejected' && ((x.payload || {}).action || '') !== 'delete'
    )).catch(() => false);
  }

  function editsFor(adId) {
    if (!online()) return Promise.resolve([]);
    return rpc('km_my_edit', { p_ad_id: String(adId), p_device: deviceId() }, 8000)
      .then(r => {
        const d = (r.ok && r.body && typeof r.body === 'object') ? r.body : null;
        return (d && d.status) ? [d] : [];
      })
      .catch(() => []);
  }

  /* أعضاء الموقع (من السيرفر، بالمفتاح السري) */
  function adminMembers() {
    if (!online()) return Promise.resolve([]);
    return rpc('km_admin_members', { p_token: secret() }, 15000)
      .then(r => (r.ok && Array.isArray(r.body)) ? r.body : [])
      .catch(() => []);
  }
  /* الإدارة تحدد نوع الاشتراك والمدة لعضو */
  function adminSetMemberPlan(device, plan, days) {
    if (!online()) return Promise.resolve(false);
    return rpc('km_admin_member_plan', { p_token: secret(), p_device: String(device), p_plan: String(plan), p_days: Number(days) }, 15000)
      .then(r => !!(r.ok && r.body && r.body.ok))
      .catch(() => false);
  }

  /* الإدارة تشيل طلب من قسم «مطلوب» */
  /* تاب «النشاط» — آخر الانضمامات والإعلانات والطلبات والحذف */
  function adminActivity(limit) {
    return rpc('km_activity', { p_token: secret(), p_limit: Number(limit || 200) }, 15000)
      .then(r => (r.ok && Array.isArray(r.body)) ? r.body : [])
      .catch(() => []);
  }

  function adminHideRequest(id) {
    if (!online()) return Promise.resolve(false);
    return rpc('km_admin_hide_request', { p_token: secret(), p_id: String(id) }, 12000)
      .then(r => !!(r.ok && r.body === true))
      .catch(() => false);
  }

  /* [] = مفيش طلبات · null = النداء نفسه فشل (مش نفس الحاجة) */
  function adminEdits() {
    if (!online()) return Promise.resolve([]);
    return rpc('km_admin_edits', { p_token: secret() }, 12000)
      .then(r => {
        if (r.ok && Array.isArray(r.body)) { lastWhy = ''; return r.body; }
        lastWhy = whyOf(r);
        return null;
      })
      .catch(() => { lastWhy = 'net'; return null; });
  }

  /* سبب فشل النداء بالظبط: نت / مفتاح / سيرفر / السيرفر قال «لأ».
     من غير التفريق ده كل فشل كان بيطلع «اتأكد من النت» حتى لو السبب مفتاح غلط. */
  let lastWhy = '';
  function whyOf(r) {
    if (!r || !r.status) return 'net';
    if (r.status === 401 || r.status === 403) return 'auth';
    if (!r.ok) return (r.status === 400 || r.status === 404 || r.status >= 500) ? 'srv' : 'auth';
    return 'nope';
  }
  /* بيرجع {ok:true} أو {ok:false, why:'net'|'auth'|'srv'|'nope'} */
  function decideEdit(id, approve) {
    return rpc('km_admin_decide_edit', { p_token: secret(), p_id: String(id), p_approve: !!approve }, 15000)
      .then(r => {
        if (r.ok && r.body === true) { lastWhy = ''; return { ok: true }; }
        lastWhy = whyOf(r);
        return { ok: false, why: lastWhy };
      })
      .catch(() => { lastWhy = 'net'; return { ok: false, why: 'net' }; });
  }

  /* ---------- المفضلة ---------- */
  function favs() { return read(FAV_KEY, []); }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    const f = favs();
    const i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    write(FAV_KEY, f);
    return i < 0;
  }

  /* ---------- جلسة الإدارة ---------- */
  /* الدخول بقى بالمفتاح السري بس — الخروج بيمسح المفتاح من الجهاز */
  function logout() { drop(SECRET_KEY); }

  /* ---------- المفتاح السري (على جهاز الإدارة بس) ---------- */
  function secret() { return read(SECRET_KEY, ''); }
  function hasSecret() { return !!secret(); }
  function setSecret(s) { write(SECRET_KEY, String(s == null ? '' : s).trim()); }
  function clearSecret() { drop(SECRET_KEY); }

  /* بيتأكد إن المفتاح صح من غير ما يخزنه */
  function checkSecret(s) {
    const v = String(s == null ? '' : s).trim();
    if (!v) return Promise.resolve(false);
    if (!online()) return Promise.resolve(true);
    return rpc('km_admin_ok', { p_token: v }, 10000).then(r => r.ok && r.body === true);
  }

  /* ---------- عمليات الإدارة (بتمر عن السيرفر بالمفتاح السري) ---------- */
  function adminList(status) {
    if (!online()) return Promise.resolve(byStatus(status));
    return rpc('km_admin_list', { p_token: secret(), p_status: status || null }, 15000).then(r => {
      if (!r.ok) throw new Error('admin_list');
      const rows = Array.isArray(r.body) ? r.body : [];
      const out = rows.map(fromRow);
      cacheAdminRows(out);
      return out;
    });
  }

  function adminCounts() {
    if (!online()) return Promise.resolve(counts());
    return rpc('km_admin_counts', { p_token: secret() }, 15000).then(r => {
      const d = (r.ok && r.body && typeof r.body === 'object') ? r.body : null;
      /* {} معناها «المفتاح السري غلط» — مش «مفيش إعلانات». الأصفار القديمة كانت بتضلّل */
      if (!d || !Object.keys(d).length) {
        lastWhy = d ? 'auth' : whyOf(r);
        return null;
      }
      lastWhy = '';
      return { pending: +d.pending || 0, approved: +d.approved || 0, rejected: +d.rejected || 0, total: +d.total || 0 };
    }).catch(() => { lastWhy = 'net'; return null; });
  }

  function adminSellers() {
    if (!online()) return Promise.resolve(sellersList());
    return rpc('km_admin_sellers', { p_token: secret() }, 15000).then(r => {
      const rows = Array.isArray(r.body) ? r.body : [];
      return rows.map(x => ({ name: x.name || '', ads: +x.ads || 0, tier: plans()[x.tier] ? x.tier : 'free' }));
    }).catch(() => []);
  }

  /* عدد الأعضاء — بيتقري من دالة km_members_count (مفيش قراءة مباشرة للجدول) */
  function membersCount() {
    if (!online()) return Promise.resolve(null);
    return rpc('km_members_count', {}, 8000).then(r => {
      const n = (r.ok && r.body !== null) ? Number(r.body) : NaN;
      return isFinite(n) ? n : null;
    }).catch(() => null);
  }

  function adminSet(id, patch) {
    const args = { p_token: secret(), p_id: String(id) };
    if (patch && patch.status) args.p_status = patch.status;
    if (patch && typeof patch.featured === 'boolean') args.p_featured = patch.featured;
    return rpc('km_admin_set', args, 15000).then(r => {
      if (r.ok && r.body === true) { lastWhy = ''; return { ok: true }; }
      lastWhy = whyOf(r);
      return { ok: false, why: lastWhy };
    }).catch(() => { lastWhy = 'net'; return { ok: false, why: 'net' }; });
  }

  /* المفتاح السري صح؟ (بنسأل بس لما النداء يفشل، عشان نعرف السبب الحقيقي) */
  function adminKeyOk() {
    if (!online()) return Promise.resolve(true);
    return rpc('km_admin_ok', { p_token: secret() }, 8000)
      .then(r => !!(r.ok && r.body === true))
      .catch(() => false);
  }
  function adminRemove(id) {
    return rpc('km_admin_delete', { p_token: secret(), p_id: String(id) }, 15000)
      .then(r => {
        if (r.ok && r.body === true) { lastWhy = ''; return { ok: true }; }
        lastWhy = whyOf(r);
        return { ok: false, why: lastWhy };
      })
      .catch(() => { lastWhy = 'net'; return { ok: false, why: 'net' }; });
  }

  function setTier(name, tier) {
    const k = nameKey(name);
    if (!k) return Promise.resolve({ ok: false, why: 'nope' });
    if (!plans()[tier] && tier !== 'free') return Promise.resolve({ ok: false, why: 'nope' });

    /* تحديث محلي فوري */
    const before = read(SUBS_KEY, {});
    const prev = Object.prototype.hasOwnProperty.call(before, k) ? before[k] : null;
    const m = Object.assign({}, before);
    if (tier === 'free') delete m[k]; else m[k] = tier;
    write(SUBS_KEY, m);
    if (remotePlans) { if (tier === 'free') delete remotePlans[k]; else remotePlans[k] = tier; }

    if (!online()) return Promise.resolve({ ok: true, local: true });
    return rpc('km_admin_set_plan', { p_token: secret(), p_name: k, p_tier: tier }, 15000)
      .then(r => {
        if (r.ok && r.body === true) { lastWhy = ''; return { ok: true }; }
        /* السيرفر رفض: نرجّع القيمة القديمة بدل ما نفضل بنقول حاجة غلط */
        const back = Object.assign({}, read(SUBS_KEY, {}));
        if (prev === null) delete back[k]; else back[k] = prev;
        write(SUBS_KEY, back);
        if (remotePlans) { if (prev === null) delete remotePlans[k]; else remotePlans[k] = prev; }
        lastWhy = whyOf(r);
        return { ok: false, why: lastWhy };
      })
      .catch(() => { lastWhy = 'net'; return { ok: false, why: 'net' }; });
  }

  return {
    PENDING, APPROVED, REJECTED,
    /* قراءة */
    ads, publicAds, myAds, byId, byStatus,
    /* كتابة */
    add, setStatus, remove, counts,
    /* اشتراكات */
    ownerName, tierOf, setTier, planOf, adsByOwner, quota, sellersList, myName, setMyName, myPhone, setMyPhone,
    /* تعديل الإعلان */
    submitEdit, requestDelete, editsFor, editsUsed, setEditLocal, adminEdits, decideEdit, editsSupported, editPendingOf, setEditStatus, clearEditLocal, applyEditLocal,
    /* مفضلة */
    favs, isFav, toggleFav,
    /* جلسة الإدارة */
    logout,
    /* المفتاح السري */
    hasSecret, setSecret, clearSecret, checkSecret, secret,
    /* لوحة الإدارة */
    adminList, adminCounts, adminSellers, adminSet, adminRemove, membersCount, adminKeyOk, lastWhy: () => lastWhy, myRef,
    adminMembers, adminSetMemberPlan, adminActivity,
    /* المشاهدات + الأعمدة الجديدة */
    trackView, topViewed, extrasSupported,
    /* الأعضاء والدعوات */
    memberState, deviceId, cairoDate, quotaToday, bumpDay, serverToday, todaySupported, adminHideRequest,
    deleteSupported, deleteMine,
    soldSupported, markSold, unmarkSold, isSold, soldExpired,
    /* حالة الاتصال */
    ready, mode: mode_
  };
})();
