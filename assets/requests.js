/* ============================================================
   KM Online — قسم «مطلوب»
   قراءة الطلبات ونشرها + حد ٥ في اليوم + كارت الطلب
   ============================================================ */
(function () {
  const REQ_KEY = 'km_requests_v1';     /* الطلبات المحلية (اللي نزّلها الجهاز ده) */
  const REQ_DAY = 'km_req_day_v1';      /* دفتر يومي للطلبات */
  const CACHE   = 'km_requests_cache_v1';

  function cfg() { return window.KM_CONFIG || {}; }
  function sb() { return (cfg().supabase || {}); }
  function online() { return !!(sb().url && sb().key); }
  function headers(extra) {
    return Object.assign({
      'apikey': sb().key,
      'Authorization': 'Bearer ' + sb().key,
      'Content-Type': 'application/json'
    }, extra || {});
  }
  function call(path, opts, ms) {
    if (!online()) return Promise.resolve({ ok: false, status: 0, body: null });
    const ctl = ('AbortController' in window) ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), ms || 8000) : null;
    return fetch(String(sb().url).replace(/\/+$/, '') + path,
      Object.assign({ signal: ctl ? ctl.signal : undefined }, opts))
      .then(r => r.text().then(t => {
        let body = null;
        try { body = t ? JSON.parse(t) : null; } catch (e) { body = t; }
        return { ok: r.ok, status: r.status, body: body };
      }))
      .catch(() => ({ ok: false, status: 0, body: null }))
      .then(res => { if (timer) clearTimeout(timer); return res; });
  }
  function rpc(fn, args, ms) { return call('/rest/v1/rpc/' + fn, { method: 'POST', headers: headers(), body: JSON.stringify(args || {}) }, ms); }

  function read(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function deviceId() {
    if (window.KMStore && KMStore.deviceId) return KMStore.deviceId();
    let id = read('km_device_v1', '');
    if (!id) { id = 'k' + Date.now().toString(16) + Math.random().toString(16).slice(2, 8); write('km_device_v1', id); }
    return id;
  }
  function cairoDate() {
    if (window.KMStore && KMStore.cairoDate) return KMStore.cairoDate();
    const t = new Date();
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t); }
    catch (e) { return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  }
  const AR = '٠١٢٣٤٥٦٧٨٩';
  function arNum(v) { return String(v).replace(/[0-9]/g, d => AR[+d]); }
  /* الميزانية بأرقام لاتينية بفواصل: الصفر العربي (٠) في خط Cairo بيطلع نقطة،
     فـ«٤٠٠٠» بتتقري «٤...». الأرقام اللاتينية هنا بتشيل اللبس خالص. */
  function money(v) {
    if (typeof window.formatPrice === 'function') return window.formatPrice(v);
    const n = Number(v || 0);
    try { return n.toLocaleString('en-US'); } catch (e) { return String(n); }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- قراءة ---------- */
  let remote = null;
  function load() {
    if (!online()) return Promise.resolve((remote = read(CACHE, [])));
    return call('/rest/v1/requests?select=*&status=eq.approved&order=created_at.desc', { method: 'GET', headers: headers() }, 8000)
      .then(r => {
        if (r.ok && Array.isArray(r.body)) {
          remote = r.body.map(fromRow);
          write(CACHE, remote);
          return remote;
        }
        remote = read(CACHE, []);
        return remote;
      })
      .catch(() => (remote = read(CACHE, [])));
  }
  function fromRow(r) {
    return {
      id: String(r.id),
      title: r.title || '',
      desc: r.description || '',
      cat: r.category || '',
      city: r.city || '',
      area: r.area || '',
      budget: r.budget == null ? null : Number(r.budget),
      name: r.person_name || '',
      phone: r.phone || '',
      date: r.req_date || (r.created_at || '').slice(0, 10)
    };
  }
  function all() {
    const list = (remote || []).slice();
    const mine = read(REQ_KEY, []);
    const ids = {};
    const out = [];
    mine.concat(list).forEach(a => {
      if (!a || ids[a.id]) return;
      ids[a.id] = true;
      out.push(a);
    });
    return out.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }
  function mine() { return read(REQ_KEY, []); }

  /* ---------- حد اليوم ---------- */
  function dayLedger() {
    const v = read(REQ_DAY, null) || {};
    const t = cairoDate();
    return (v && v.d === t && typeof v.n === 'number') ? v : { d: t, n: 0 };
  }
  function bumpDay() { const v = dayLedger(); write(REQ_DAY, { d: v.d, n: v.n + 1 }); }
  function quotaToday() {
    const per = Number(((cfg().requests || {}).perDay) || 5);
    const today = cairoDate();
    const fromList = all().filter(r => String(r.date || '') === today).length;
    const used = Math.max(fromList, dayLedger().n);
    return { per: per, used: used, left: Math.max(0, per - used), ok: used < per };
  }

  /* ---------- نشر ---------- */
  function toRow(r) {
    return {
      id: String(r.id),
      title: r.title,
      description: r.desc || '',
      category: r.cat || '',
      city: r.city || '',
      area: r.area || null,
      budget: (r.budget == null || r.budget === '') ? null : Number(r.budget),
      person_name: r.name || null,
      phone: r.phone || null,
      device: deviceId(),
      status: 'approved',
      req_date: cairoDate()
    };
  }
  function submit(req) {
    const row = toRow(req);
    const keep = () => {
      const rows = mine();
      rows.unshift(req);
      write(REQ_KEY, rows);
    };
    if (!online()) { keep(); bumpDay(); return Promise.resolve({ ok: true, offline: true }); }
    return call('/rest/v1/requests', { method: 'POST', headers: headers({ 'Prefer': 'return=minimal' }), body: JSON.stringify(row) }, 15000)
      .then(r => {
        if (r.ok || r.status === 201) { keep(); bumpDay(); return { ok: true }; }
        const msg = (r.body && r.body.message) || '';
        if (/DAILY_LIMIT/.test(String(msg))) return { ok: false, limit: true, message: msg };
        return { ok: false, message: msg };
      })
      .catch(() => ({ ok: false }));
  }

  /* ---------- كارت الطلب ---------- */
  function waLink(phone, title) {
    const p = String(phone || '').replace(/[^\d]/g, '').replace(/^0+/, '');
    const txt = encodeURIComponent('بخصوص طلبك على KM: ' + (title || ''));
    return 'https://wa.me/20' + p + '?text=' + txt;
  }
  function cardHTML(r) {
    const when = r.date ? daysAgo(r.date) : '';
    return `<article class="req-card" data-id="${esc(r.id)}">
      <div class="rq-top">
        <span class="rq-badge">مطلوب</span>
      </div>
      <h3 class="rq-title">${esc(r.title)}</h3>
      ${r.desc ? `<p class="rq-desc">${esc(r.desc)}</p>` : ''}
      <div class="rq-meta">
        ${catName(r.cat) ? `<span class="rq-cat">${esc(catName(r.cat))}</span>` : ''}
        ${r.city ? `<span>${esc(r.city)}${r.area ? ' · ' + esc(r.area) : ''}</span>` : ''}
        ${r.budget ? `<span class="rq-budget">ميزانية <b class="num">${money(r.budget)}</b> ج.م</span>` : ''}
        ${when ? `<span>${esc(when)}</span>` : ''}
      </div>
      <div class="rq-acts">
        <a class="rq-btn rq-wa" href="${waLink(r.phone, r.title)}" target="_blank" rel="noopener">واتساب</a>
        <a class="rq-btn rq-call" href="tel:+${String(r.phone || '').replace(/[^\d]/g, '')}">اتصال</a>
      </div>
    </article>`;
  }
  function catName(id) {
    const c = (window.CATEGORIES || []).filter(x => x.id === id)[0];
    return c ? c.name : '';
  }
  function daysAgo(d) {
    const t = new Date(d + 'T00:00:00');
    const now = new Date(cairoDate() + 'T00:00:00');
    const n = Math.round((now - t) / 86400000);
    if (!isFinite(n) || n < 0) return '';
    if (n === 0) return 'النهاردة';
    if (n === 1) return 'من إمبارح';
    return 'من ' + arNum(n) + ' أيام';
  }

  window.KMReq = { load, all, mine, submit, quotaToday, cardHTML, bumpDay, cairoDate, arNum, money, esc, deviceId, catName, daysAgo };
})();
