/* KM — صفحة الإعدادات: الثيمات والوضع */
(function () {
  var THEMES = [["km", "كحلي ودهبي", "#0B2A5B", "#F58220", "#F4F6FB", "#FFFFFF"], ["sea", "أزرق بحري", "#0A3D62", "#0E9CC0", "#F1F8FC", "#FFFFFF"], ["olive", "زيتوني", "#2F4A2B", "#6F8F1E", "#F6F8F1", "#FFFFFF"], ["maroon", "نبيتي", "#5C1A2B", "#C0452F", "#FBF4F4", "#FFFFFF"], ["violet", "بنفسجي", "#3B2A6B", "#7A4DE0", "#F7F5FD", "#FFFFFF"], ["turq", "فيروزي", "#0F3B45", "#0E9E8F", "#F1FAF9", "#FFFFFF"], ["amber", "عسلي دافي", "#4A2E0B", "#C98708", "#FFF9EC", "#FFFFFF"], ["graphite", "رمادي أنيق", "#24303F", "#B98A18", "#F4F6F8", "#FFFFFF"]];
  function get(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return (v === null || v === undefined) ? d : v; }
    catch (e) { return d; }
  }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var root = document.documentElement;
  var cur = get('km_theme_v1', 'km') || 'km';
  var mode = get('km_mode_v1', 'light') === 'dark' ? 'dark' : 'light';

  function paint() {
    root.setAttribute('data-theme', cur);
    root.setAttribute('data-mode', mode);
    try {
      var mt = document.querySelector('meta[name="theme-color"]');
      if (mt) mt.setAttribute('content', mode === 'dark' ? '#0A1220' : '#0B2A5B');
    } catch (e) {}
    var grid = document.getElementById('th-grid');
    if (grid) {
      grid.innerHTML = THEMES.map(function (t) {
        return '<button class="th-card' + (t[0] === cur ? ' on' : '') + '" type="button" data-th="' + t[0] + '">' +
          '<span class="th-ck">✓</span>' +
          '<span class="th-sw">' +
            '<i class="th-dot" style="background:' + t[2] + '"></i>' +
            '<i class="th-dot" style="background:' + t[3] + '"></i>' +
            '<i class="th-dot" style="background:' + t[4] + '"></i>' +
            '<i class="th-dot" style="background:' + t[5] + '"></i>' +
          '</span>' +
          '<span class="th-name">' + t[1] + '</span>' +
        '</button>';
      }).join('');
    }
    document.querySelectorAll('.mode-btn').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-mode') === mode);
    });
  }

  document.addEventListener('click', function (e) {
    var th = e.target.closest('[data-th]');
    if (th) {
      cur = th.getAttribute('data-th');
      set('km_theme_v1', cur);
      paint();
      if (window.toast) toast('اتغيّر الثيم');
      return;
    }
    var mb = e.target.closest('.mode-btn');
    if (mb) {
      mode = mb.getAttribute('data-mode') === 'dark' ? 'dark' : 'light';
      set('km_mode_v1', mode);
      paint();
      if (window.toast) toast(mode === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري');
    }
  });

  document.addEventListener('DOMContentLoaded', paint);
  paint();
})();
