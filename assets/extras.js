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
  /* عدّاد الأعضاء مخفي دلوقتي: الرقم اللي في الجدول فيه صفوف من أجهزة الاختبار بتاعتي،
     فمش بنعرض رقم مش مظبوط. نرجّعه بعد تنضيف جدول members. */
  var SHOW_MEMBERS_COUNT = false;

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
      if (!SHOW_MEMBERS_COUNT) { countEl.hidden = true; return; }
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
      if (SHOW_MEMBERS_COUNT && typeof n === 'number') showCount(n);
      else countEl.hidden = true;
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
      var ref2 = '';
      try { ref2 = (new URLSearchParams(location.search).get('ref') || '').trim(); } catch (e) {}
      rpc('km_join', ref2 ? { p_device: deviceId(), p_ref: ref2 } : { p_device: deviceId() }, 10000).then(function (n) {
        busy = false;
        btn.disabled = false;
        btn.textContent = old;
        markJoined((n && typeof n === 'object') ? Number(n.days_left || 0) : Number(n));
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
     4) بوابة «انضم لـ KM» — أول حاجة في وش الزائر أول مرة
        بعد ما ينضم (أو يدخل من لينك إعلان مشارك) مفيش بوابة تاني.
     ============================================================ */
  var GATE_PAGES = ['home', 'listings', 'category', 'ad', 'add', 'favorites', 'myads', 'seller', 'requests', 'request'];
  var GATE_SKIP = 'km_gate_skip_v1';                        /* تخطى البوابة في الجلسة دي */

  function pageName() { return (document.body && document.body.dataset.page) || ''; }

  function gateNeeded() {
    var page = pageName();
    if (GATE_PAGES.indexOf(page) < 0) return false;         /* الإدارة والصفحات الداخلية مستثناة */
    if (store(JOINED_KEY) === '1') return false;            /* عضو خلاص */
    try { if (sessionStorage.getItem(GATE_SKIP) === '1') return false; } catch (e) {}   /* تخطاها بنفسه */
    if (page === 'ad') {                                    /* اللي داخل على إعلان من لينك مشارك ميشوفهاش */
      var ref = document.referrer || '';
      if (!ref || ref.indexOf(location.origin) !== 0) return false;
    }
    return true;
  }

  function startJoinGate() {
    var wrap = document.createElement('div');
    wrap.className = 'km-gate';
    wrap.id = 'km-gate';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<div class="kg-card">' +
        '<div class="kg-mark"><b>KM</b><span>online</span></div>' +
        '<h2>ابدأ تنشر مجاناً</h2>' +
        '<p>انضم في ثانية، وانشر إعلانك النهاردة. مجاني بالكامل للأفراد والمحلات.</p>' +
        '<button class="kg-join" type="button" id="kg-join">انضم مجاناً</button>' +
        '<div class="kg-hint">٧ أيام مجانية + لينك تجيب بيه ٧ أيام كمان.</div>' +
        '<button class="kg-skip" type="button" id="kg-skip">كمّل تصفح من غير ما تنضم</button>' +
        '<div class="kg-msg" id="kg-msg" hidden></div>' +
      '</div>';

    var joinBtn = wrap.querySelector('#kg-join');
    var msgEl = wrap.querySelector('#kg-msg');
    var busy = false;

    function unlock() {
      try { document.documentElement.classList.remove('km-gate-lock'); } catch (e) {}
      wrap.classList.remove('on');
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 320);
    }
    var skipBtn = wrap.querySelector('#kg-skip');
    if (skipBtn) skipBtn.addEventListener('click', function () {
      try { sessionStorage.setItem(GATE_SKIP, '1'); } catch (e) {}
      unlock();
    });

    function enter(num) {
      store(JOINED_KEY, '1');
      /* كارت الأعضاء في الهيرو يتحدّث كمان */
      var t = document.getElementById('km-mem-title'), b = document.getElementById('km-mem-btn'), c = document.getElementById('km-mem-n');
      if (t) t.textContent = 'أنت عضو ✓';
      if (b) b.hidden = true;
      if (c && SHOW_MEMBERS_COUNT && isFinite(num) && num > 0) { c.hidden = false; c.textContent = ar(num) + ' عضو'; }
      else if (c) { c.hidden = true; }

      /* بعد الانضمام: القواعد باختصار */
      var card = wrap.querySelector('.kg-card');
      if (!card) { unlock(); return; }
      card.innerHTML =
        '<div class="kg-mark"><b>KM</b><span>online</span></div>' +
        '<h2>بقيت عضو ✓</h2>' +
        '<div class="kg-rules">' +
          '<div class="kg-rule"><b>٧ أيام مجانية</b><span>تنشر فيهم من أول يوم</span></div>' +
          '<div class="kg-rule"><b>كل ٣ أصحاب = ٧ أيام زيادة</b><span>ابعت لينكك من «إعلاناتي» وكل ٣ ينضموا بيحسبولك أسبوع</span></div>' +
          '<div class="kg-rule"><b>العرض شغال شهر</b><span>شهر واحد بس من إطلاق النظام</span></div>' +
        '</div>' +
        '<a class="kg-join" href="add.html" style="display:block;text-decoration:none">أضف إعلانك الأول</a>' +
        '<button class="kg-skip" type="button" id="kg-go">كمّل تصفح</button>';
      var go = card.querySelector('#kg-go');
      if (go) go.addEventListener('click', unlock);
      setTimeout(unlock, 12000);
    }

    joinBtn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      joinBtn.disabled = true;
      joinBtn.textContent = 'بنضم…';
      var refCode = '';
      try { refCode = (new URLSearchParams(location.search).get('ref') || '').trim(); } catch (e) {}
      rpc('km_join', refCode ? { p_device: deviceId(), p_ref: refCode } : { p_device: deviceId() }, 10000).then(function (n) {
        enter((n && typeof n === 'object') ? Number(n.days_left || 0) : Number(n));
      }).catch(function () {
        /* السيرفر مش متاح: بنسجّله عضو على الجهاز من غير أي رقم مخترع */
        enter(0);
      });
    });

    document.body.appendChild(wrap);
    try { document.documentElement.classList.add('km-gate-lock'); } catch (e) {}
    requestAnimationFrame(function () { wrap.classList.add('on'); });
  }

  function boot() {
    startClock(); startMembers();
    /* أول زيارة: البوابة بدل السبلاش — هي أول حاجة في وش الزائر */
    if (gateNeeded()) { startJoinGate(); return; }
    startSplash();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
