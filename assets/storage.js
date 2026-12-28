/* ============================================================
   KM — طبقة التخزين (Storage layer)
   كل قراءة وكتابة للبيانات بتعدي من الملف ده.
   لما نركّب داتابيز حقيقية بعدين: بنعيد كتابة الدوال دي بس
   (نفس الأسماء، بس بتكلّم API بدل localStorage) ومش بنلمس باقي الموقع.
   ============================================================ */
const KMStore = (function () {
  const ADS_KEY = 'km_ads_v1';
  const FAV_KEY = 'km_favs_v1';
  const ADMIN_KEY = 'km_admin_v1';

  const PENDING = 'pending';
  const APPROVED = 'approved';
  const REJECTED = 'rejected';

  function read(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /* ---------- الإعلانات ---------- */
  /* إعلانات الجهاز ده (اللي المستخدم ضافها) — أي إعلان قديم من غير حالة يبقى مستني الموافقة */
  function myAds() {
    return read(ADS_KEY, []).map(a => Object.assign({ status: PENDING }, a));
  }
  /* الإعلانات التجريبية — كلها موافق عليها من الأول */
  function seedAds() {
    return SEED_ADS.map(a => Object.assign({ status: APPROVED }, a));
  }
  function ads() { return myAds().concat(seedAds()); }
  /* اللي بيظهر للناس في الموقع */
  function publicAds() { return ads().filter(a => a.status === APPROVED); }
  function byId(id) { return ads().find(a => a.id === id) || null; }
  function byStatus(status) { return myAds().filter(a => a.status === status); }

  function add(ad) {
    const rows = myAds();
    rows.unshift(Object.assign({}, ad, { status: PENDING }));
    write(ADS_KEY, rows);
    return ad.id;
  }
  function setStatus(id, status) {
    const rows = myAds();
    const i = rows.findIndex(a => a.id === id);
    if (i < 0) return false;
    rows[i].status = status;
    write(ADS_KEY, rows);
    return true;
  }
  function remove(id) {
    write(ADS_KEY, myAds().filter(a => a.id !== id));
  }
  function counts() {
    const rows = myAds();
    return {
      pending: rows.filter(a => a.status === PENDING).length,
      approved: rows.filter(a => a.status === APPROVED).length,
      rejected: rows.filter(a => a.status === REJECTED).length,
      total: rows.length
    };
  }

  /* ---------- المفضلة ---------- */
  function favs() { return read(FAV_KEY, []); }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    const f = favs();
    const i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    try { write(FAV_KEY, f); } catch (e) {}
    return i < 0;
  }

  /* ---------- جلسة الإدارة ---------- */
  function adminCode() {
    return (window.KM_CONFIG && window.KM_CONFIG.adminCode) || '2468';
  }
  function isAdmin() { return read(ADMIN_KEY, false) === true; }
  function login(code) {
    if (String(code == null ? '' : code).trim() !== String(adminCode()).trim()) return false;
    write(ADMIN_KEY, true);
    return true;
  }
  function logout() { write(ADMIN_KEY, false); }

  return {
    PENDING, APPROVED, REJECTED,
    ads, publicAds, myAds, byId, byStatus,
    add, setStatus, remove, counts,
    favs, isFav, toggleFav,
    isAdmin, login, logout
  };
})();
