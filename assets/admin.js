/* KM — صفحة الإدارة (مراجعة الإعلانات) */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n || 0).toLocaleString('en-US');
  const fullDate = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const sellerName = (a) => a.sellerName || (typeof SELLERS !== 'undefined' && SELLERS[a.seller] && SELLERS[a.seller].name) || 'مستخدم KM';

  const gate = document.getElementById('gate');
  const panel = document.getElementById('panel');
  const list = document.getElementById('list');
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

  function rowHTML(a) {
    const st = a.status || KMStore.PENDING;
    const badge = st === KMStore.APPROVED ? 'منشور' : st === KMStore.REJECTED ? 'مرفوض' : 'مستني الموافقة';
    return `<article class="arow">
      <img src="${esc((a.imgs && a.imgs[0]) || 'img/logo.jpg')}" alt="">
      <div class="ainfo">
        <div class="arow-top">
          <span class="aprice">${num(a.price)} <span>ج.م</span></span>
          <span class="st st-${st}">${badge}</span>
        </div>
        <div class="atitle">${esc(a.title)}</div>
        <div class="ameta">${esc(sellerName(a))} · ${esc(a.area ? a.area + '، ' + a.city : a.city)} · ${esc(fullDate(a.date))}</div>
        <div class="aacts">
          ${st !== KMStore.APPROVED ? `<button class="ab ok" data-ok="${esc(a.id)}">موافقة</button>` : ''}
          ${st !== KMStore.REJECTED ? `<button class="ab no" data-no="${esc(a.id)}">رفض</button>` : ''}
          <button class="ab del" data-del="${esc(a.id)}">حذف</button>
          <a class="ab view" href="ad.html?id=${encodeURIComponent(a.id)}" target="_blank" rel="noopener">عرض</a>
        </div>
      </div>
    </article>`;
  }

  function render() {
    const c = KMStore.counts();
    document.getElementById('c-pending').textContent = c.pending;
    document.getElementById('c-approved').textContent = c.approved;
    document.getElementById('c-rejected').textContent = c.rejected;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));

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

  show();
})();
