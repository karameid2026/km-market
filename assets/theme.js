/* KM — تطبيق الثيم والوضع قبل أول رسم (عشان مفيش وميض) */
(function () {
  function get(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return (v === null || v === undefined) ? d : v; }
    catch (e) { return d; }
  }
  var t = get('km_theme_v1', 'km') || 'km';
  var m = get('km_mode_v1', 'light') === 'dark' ? 'dark' : 'light';
  var root = document.documentElement;
  root.setAttribute('data-theme', t);
  root.setAttribute('data-mode', m);
  try {
    var mt = document.querySelector('meta[name="theme-color"]');
    if (mt) mt.setAttribute('content', m === 'dark' ? '#0A1220' : '#0B2A5B');
  } catch (e) {}
  window.KMTheme = { theme: t, mode: m };
})();
