/* ============================================================
   KM — شريط الهيرو: عدّاد الأعضاء + ساعة بتوقيت مصر
   الملف ده مستقل عن باقي الموقع: لو Supabase وقع أو النت قطع،
   الصفحة بتكمل شغل عادي من غير أي كراش، والرقم بيفضل مخفي.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- أرقام عربية ---------- */
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  function store(key, val) {
    try {
      if (val === undefined) { var v = localStorage.getItem(key); return v == null ? null : v; }
      localStorage.setItem(key, String(val)); return true;
    } catch (e) { return val === undefined ? null : false; }
  }

  /* ---------- نداء دالة على Supabase ---------- */
  function rpc(fn, args, ms) {
    var c = (window.KM_CONFIG || {}).supabase || {};
    if (!c.url || !c.key) return Promise.reject(new Error('no-config'));
    var opts = {
      method: 'POST',
      headers: {
        'apikey': c.key,
        'Authorization': 'Bearer ' + c.key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(args || {})
    };
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = null;
    if (ctrl) { opts.signal = ctrl.signal; timer = setTimeout(function () { ctrl.abort(); }, ms || 8000); }
    return fetch(String(c.url).replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, opts).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('http-' + res.status);
      return res.json();
    }).catch(function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }

  /* ============================================================
     1) الساعة — توقيت أفريقيا/القاهرة
     ============================================================ */
  function startClock() {
    var root = document.getElementById('km-clock');
    var timeEl = document.getElementById('km-clock-time');
    if (!root || !timeEl) return;

    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      });
    } catch (e) { fmt = null; }

    function parts() {
      if (fmt) {
        var out = {};
        fmt.formatToParts(new Date()).forEach(function (p) { out[p.type] = p.value; });
        return { h: out.hour || '00', m: out.minute || '00', s: out.second || '00' };
      }
      var d = new Date();
      return {
        h: String(d.getHours()).padStart(2, '0'),
        m: String(d.getMinutes()).padStart(2, '0'),
        s: String(d.getSeconds()).padStart(2, '0')
      };
    }

    function paint() {
      var p = parts();
      timeEl.innerHTML = '<span class="kc-hm">' + ar(p.h) + '</span>' +
                         '<span class="kc-sep">:</span>' +
                         '<span class="kc-hm">' + ar(p.m) + '</span>' +
                         '<span class="kc-sep">:</span>' +
                         '<span class="kc-hm">' + ar(p.s) + '</span>';
    }

    function tick() {
      paint();
      var now = new Date();
      var wait = 1000 - now.getMilliseconds();
      setTimeout(tick, wait < 60 ? wait + 1000 : wait);
    }
    paint();
    tick();

    /* لو التاب كان مقفول/في الخلفية نحدّث فورًا لما يرجع */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) paint();
    });
  }

  /* ============================================================
     2) عدّاد الأعضاء
     ============================================================ */
  var DEV_KEY = 'km_device_v1';
  var JOINED_KEY = 'km_joined_v1';

  function deviceId() {
    var id = store(DEV_KEY);
    if (id && id.length >= 8) return id;
    var rnd = '';
    try {
      var a = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(a);
      for (var i = 0; i < a.length; i++) rnd += ('0' + a[i].toString(16)).slice(-2);
    } catch (e) {
      rnd = String(Date.now()) + Math.random().toString(16).slice(2, 10);
    }
    id = 'k' + rnd;
    store(DEV_KEY, id);
    return id;
  }

  function startMembers() {
    var root = document.getElementById('km-mem');
    var btn = document.getElementById('km-mem-btn');
    var countEl = document.getElementById('km-mem-n');
    var titleEl = document.getElementById('km-mem-title');
    var msgEl = document.getElementById('km-mem-msg');
    if (!root || !btn || !countEl || !titleEl) return;

    var busy = false;

    function showCount(n) {
      if (typeof n !== 'number' || !isFinite(n) || n < 0) { countEl.hidden = true; return; }
      if (n === 0) { countEl.textContent = 'كن أول المنضمين'; }
      else { countEl.textContent = ar(n) + ' عضو'; }
      countEl.hidden = false;
    }
    function hideCount() { countEl.hidden = true; }
    function say(t) { if (msgEl) { msgEl.textContent = t || ''; msgEl.hidden = !t; } }

    function markJoined(n) {
      store(JOINED_KEY, '1');
      root.classList.add('on');
      titleEl.textContent = 'أنت عضو ✓';
      btn.hidden = true;
      say('');
      if (typeof n === 'number') showCount(n);
    }

    if (store(JOINED_KEY) === '1') markJoined(null);

    /* العدد الكلي */
    rpc('km_members_count', {}, 6000).then(function (n) {
      showCount(Number(n));
    }).catch(function () {
      if (store(JOINED_KEY) !== '1') hideCount();   /* رقم مش مؤكد؟ مايبانش */
    });

    btn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      var old = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'بنضم…';
      say('');
      rpc('km_join', { p_device: deviceId() }, 10000).then(function (n) {
        busy = false;
        btn.disabled = false;
        btn.textContent = old;
        markJoined(Number(n));
      }).catch(function () {
        busy = false;
        btn.disabled = false;
        btn.textContent = old;
        say('مش عارفين نوصل دلوقتي — جرّب تاني');
      });
    });
  }

  /* ============================================================
     3) شاشة الافتتاح — مرة واحدة في الجلسة، على الرئيسية بس
     ============================================================ */
  function startSplash() {
    var KEY = 'km_splash_v1';
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (e) {}
    try {
      if (sessionStorage.getItem(KEY) === '1') return;
      sessionStorage.setItem(KEY, '1');
    } catch (e) {}

    var d = document.createElement('div');
    d.id = 'km-splash';
    d.className = 'km-splash';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="km-splash-mark"><span class="km-splash-ring"></span><span class="km-splash-k">KM</span><span class="km-splash-online">online</span></div>';
    document.body.appendChild(d);
    var done = false;
    function kill() {
      if (done) return; done = true;
      d.classList.add('out');
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 450);
    }
    setTimeout(kill, 3500);                                  /* ٣.٥ ثانية وبعدها الرئيسية */
    d.addEventListener('click', kill);
    d.addEventListener('touchstart', kill, { passive: true });
  }

  /* زر الرجوع في الهيدر: خطوة واحدة لورا، ولو مفيش تاريخ يرجع للرئيسية */
  window.kmBack = function () {
    try {
      if (window.history.length > 1) { window.history.back(); return; }
    } catch (e) {}
    location.href = 'index.html';
  };

  /* ============================================================
     4) شيت «انضم لـ KM» — مرة واحدة لكل جهاز، على الرئيسية بس
     ============================================================ */
  var SKIP_KEY = 'km_join_skip_v1';

  function startJoinSheet() {
    if (!document.body || document.body.dataset.page !== 'home') return;   /* مش في صفحة إعلان من لينك مشارك */
    if (store(JOINED_KEY) === '1' || store(SKIP_KEY) === '1') return;      /* عضو بالفعل أو قفلها قبل كده */

    var wrap = document.createElement('div');
    wrap.className = 'km-join';
    wrap.id = 'km-join';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<div class="kj-card">' +
        '<button class="kj-x" type="button" aria-label="قفل">×</button>' +
        '<div class="kj-mark"><b>KM</b><span>online</span></div>' +
        '<h2>انضم لـ KM online</h2>' +
        '<p>بيع واشتري بسهولة — إعلانك يوصل لناس قريبة منك، ومجاني.</p>' +
        '<button class="kj-join" type="button" id="kj-join">انضم</button>' +
        '<button class="kj-skip" type="button" id="kj-skip">مش دلوقتي</button>' +
        '<div class="kj-msg" id="kj-msg" hidden></div>' +
      '</div>';

    function close() {
      wrap.classList.remove('on');
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 260);
    }
    function skip() { store(SKIP_KEY, '1'); close(); }

    wrap.querySelector('.kj-x').addEventListener('click', skip);
    wrap.querySelector('#kj-skip').addEventListener('click', skip);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) skip(); });

    var joinBtn = wrap.querySelector('#kj-join');
    var msgEl = wrap.querySelector('#kj-msg');
    var busy = false;
    joinBtn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      joinBtn.disabled = true;
      joinBtn.textContent = 'بنضم…';
      rpc('km_join', { p_device: deviceId() }, 10000).then(function (n) {
        var num = Number(n);
        store(JOINED_KEY, '1');
        joinBtn.hidden = true;
        var sk = wrap.querySelector('#kj-skip');
        if (sk) sk.hidden = true;
        msgEl.hidden = false;
        msgEl.textContent = (isFinite(num) && num > 0) ? ('بقيت عضو رقم ' + ar(num)) : 'بقيت عضو في KM';
        /* نحدّث كارت الأعضاء اللي فوق كمان */
        var t = document.getElementById('km-mem-title'), b = document.getElementById('km-mem-btn'), c = document.getElementById('km-mem-n');
        if (t) t.textContent = 'أنت عضو ✓';
        if (b) b.hidden = true;
        if (c && isFinite(num) && num > 0) { c.hidden = false; c.textContent = ar(num) + ' عضو'; }
        setTimeout(close, 2400);
      }).catch(function () {
        busy = false;
        joinBtn.disabled = false;
        joinBtn.textContent = 'انضم';
        msgEl.hidden = false;
        msgEl.textContent = 'مش عارفين نوصل دلوقتي — جرّب تاني';
      });
    });

    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('on'); });
  }

  /* بيستنى السبلاش يخلص الأول، وبعدين يطلع الشيت */
  function scheduleJoinSheet() {
    if (!document.body || document.body.dataset.page !== 'home') return;
    var tries = 0;
    (function wait() {
      if (document.getElementById('km-splash') && tries++ < 60) { setTimeout(wait, 200); return; }
      setTimeout(startJoinSheet, 450);
    })();
  }

  function boot() { startSplash(); startClock(); startMembers(); scheduleJoinSheet(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
