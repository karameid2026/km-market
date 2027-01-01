/* ============================================================
   KM Online — تسجيل الـService Worker + زرار «ثبّت التطبيق»
   بيشتغل في كل الصفحات. لو المتصفح مش بيدعم التثبيت مفيش حاجة بتظهر.
   ============================================================ */
(function () {
  'use strict';

  var DISMISS_KEY = 'km_install_dismiss_v1';
  var ICON = '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="m8 10 4 4 4-4"/><path d="M5 18.5h14"/></svg>';
  var SHARE_ICON = '<svg viewBox="0 0 24 24"><path d="M12 15V4"/><path d="m8 8 4-4 4 4"/><path d="M5 13v6.5h14V13"/></svg>';

  var ua = navigator.userAgent || '';
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua);
  var deferred = null;

  function dismissed() {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }
  function dismiss() {
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
    removeAll();
  }
  function removeAll() {
    ['km-install', 'km-ios-tip'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }

  function showInstall() {
    if (standalone || dismissed() || document.getElementById('km-install')) return;
    var b = document.createElement('div');
    b.id = 'km-install';
    b.className = 'km-install';
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.innerHTML = ICON + '<span>ثبّت التطبيق</span><button type="button" class="km-inst-x" aria-label="قفل">×</button>';
    b.addEventListener('click', function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains('km-inst-x')) {
        ev.stopPropagation(); dismiss(); return;
      }
      if (!deferred) { removeAll(); return; }
      var p = deferred;
      deferred = null;
      try { p.prompt(); } catch (e) {}
      if (p.userChoice && typeof p.userChoice.then === 'function') {
        p.userChoice.then(function () { removeAll(); }).catch(function () { removeAll(); });
      } else { removeAll(); }
    });
    document.body.appendChild(b);
    autoHide();
  }

  /* الشريط ميفضلش مغطي أزرار: بيختفي لوحده بعد شوية أو أول سكرول */
  var autoTimer = null;
  function autoHide() {
    if (autoTimer) clearTimeout(autoTimer);
    autoTimer = setTimeout(function () { removeAll(); }, 6500);
    if (!window.__kmInstScroll) {
      window.__kmInstScroll = true;
      window.addEventListener('scroll', function () {
        if (window.scrollY > 30) { if (autoTimer) clearTimeout(autoTimer); removeAll(); }
      }, { passive: true });
    }
  }

  function showIosTip() {
    if (standalone || dismissed() || document.getElementById('km-ios-tip')) return;
    var d = document.createElement('div');
    d.id = 'km-ios-tip';
    d.className = 'km-ios-tip';
    d.innerHTML = SHARE_ICON +
      '<div>لتثبيت التطبيق على الآيفون: دوس على <b>المشاركة</b> تحت، وبعدين اختار <b>إضافة إلى الشاشة الرئيسية</b>.' +
      '<button class="km-tip-x" type="button" aria-label="قفل">×</button></div>';
    document.body.appendChild(d);
    autoHide();
    var x = d.querySelector('.km-tip-x');
    if (x) x.addEventListener('click', dismiss);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    showInstall();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    removeAll();
  });

  function boot() {
    if ('serviceWorker' in navigator) {
      try {
        navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
      } catch (e) {}
    }
    if (standalone) return;
    if (isIOS && isSafari) setTimeout(showIosTip, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
