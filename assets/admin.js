/* KM — صفحة الإدارة (مراجعة الإعلانات + الاشتراكات) */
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
  const panel = document.getElementById('panel');
  const list = document.getElementById('list');
  const subsBox = document.getElementById('subs');
  const emptyEl = document.getElementById('aempty');
  const errEl = document.getElementById('err');
  const codeIn = document.getElementById('code');
  const toastEl = document.getElementById('atoast');

  let tab = KMStore.PENDING;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._h);
    toastEl._h = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  function show() {
    const on = KMStore.isAdmin();
    gate.style.display = on ? 'none' : 'block';
    panel.style.display = on ? 'block' : 'none';
    if (on) render(); else codeIn.value = '';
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
          <button class="ab del" data-del="${esc(a.id)}">حذف</button>
          <a class="ab view" href="ad.html?id=${encodeURIComponent(a.id)}" target="_blank" rel="noopener">عرض</a>
        </div>
      </div>
    </article>`;
  }

  function renderSubs() {
    const rows = KMStore.sellersList().sort((a, b) => b.ads - a.ads || a.name.localeCompare(b.name, 'ar'));
    if (!rows.length) {
      subsBox.innerHTML = '<div class="empty">مفيش مستخدمين لسه</div>';
      return;
    }
    subsBox.innerHTML = rows.map(r => {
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

  function render() {
    const c = KMStore.counts();
    document.getElementById('c-pending').textContent = c.pending;
    document.getElementById('c-approved').textContent = c.approved;
    document.getElementById('c-rejected').textContent = c.rejected;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));

    const isSubs = tab === 'subs';
    subsBox.style.display = isSubs ? 'block' : 'none';
    list.style.display = isSubs ? 'none' : 'flex';

    if (isSubs) { emptyEl.style.display = 'none'; renderSubs(); return; }

    const rows = KMStore.byStatus(tab).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    list.innerHTML = rows.map(rowHTML).join('');
    emptyEl.style.display = rows.length ? 'none' : 'block';
    emptyEl.textContent = tab === KMStore.PENDING ? 'مفيش إعلانات مستنية الموافقة'
      : tab === KMStore.APPROVED ? 'مفيش إعلانات موافق عليها' : 'مفيش إعلانات مرفوضة';
  }

  document.getElementById('enter').addEventListener('click', () => {
    if (KMStore.login(codeIn.value)) { errEl.textContent = ''; show(); }
    else errEl.textContent = 'الكود غلط، جرّب تاني.';
  });
  codeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') document.getElementById('enter').click(); });
  document.getElementById('logout').addEventListener('click', () => { KMStore.logout(); show(); toast('اتقفلت جلسة الإدارة'); });

  document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));

  list.addEventListener('click', (e) => {
    const ok = e.target.closest('[data-ok]');
    const no = e.target.closest('[data-no]');
    const del = e.target.closest('[data-del]');
    if (ok) { KMStore.setStatus(ok.dataset.ok, KMStore.APPROVED); toast('الإعلان اتنشر'); render(); return; }
    if (no) { KMStore.setStatus(no.dataset.no, KMStore.REJECTED); toast('الإعلان اترفض'); render(); return; }
    if (del) {
      if (!confirm('تحذف الإعلان ده نهائيًا؟')) return;
      KMStore.remove(del.dataset.del);
      toast('الإعلان اتحذف');
      render();
    }
  });

  subsBox.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-sub]');
    if (!sel) return;
    KMStore.setTier(sel.dataset.sub, sel.value);
    toast('اتغير اشتراك ' + sel.dataset.sub);
    renderSubs();
  });

  show();
})();
