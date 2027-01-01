/* بيانات KM — إعلانات تجريبية
   ملاحظة للتوسّع: عشان توقف قسم أو تفتحه، غيّر enabled بس.
   الصفحات كلها بتتبني من المصفوفة دي (الرئيسية + الفلاتر + فورم الإضافة). */

const CATEGORIES = [
  { id:'cars',       name:'سيارات ومركبات',          icon:'car',       color:'#1D4ED8', enabled:true, subs:['ملاكي','نقل','ميكروباص','قطع غيار','إطارات'] },
  { id:'moto',       name:'موتوسيكلات ودراجات',      icon:'moto',      color:'#0F766E', enabled:true, subs:['موتوسيكلات','دراجات','سكوتر','قطع غيار'] },
  { id:'realestate', name:'عقارات وأراضي',           icon:'home',      color:'#B45309', enabled:true, subs:['شقق للبيع','شقق للإيجار','أراضي','محلات ومكاتب','مصايف'] },
  { id:'phones',     name:'موبايلات وتابلت',         icon:'phone',     color:'#7C3AED', enabled:true, subs:['سامسونج','آيفون','شاومي','أوبو','تابلت','إكسسوارات'] },
  { id:'computers',  name:'كمبيوتر وإلكترونيات',     icon:'laptop',    color:'#0369A1', enabled:true, subs:['لابتوب','شاشات','أجهزة','مستلزمات'] },
  { id:'appliances', name:'أجهزة منزلية',            icon:'washer',    color:'#0891B2', enabled:true, subs:['ثلاجات','غسالات','بوتاجازات','تكييفات'] },
  { id:'furniture',  name:'أثاث ومفروشات',           icon:'sofa',      color:'#92400E', enabled:true, subs:['غرف نوم','انتريهات','سفرة','مطابخ'] },
  { id:'kitchen',    name:'أدوات منزلية ومطبخ',      icon:'pot',       color:'#B91C1C', enabled:true, subs:['أواني','أدوات','مستلزمات'] },
  { id:'clothes',    name:'ملابس وأحذية',            icon:'tshirt',    color:'#BE185D', enabled:true, subs:['رجالي','حريمي','أطفال','أحذية'] },
  { id:'jewelry',    name:'ذهب وساعات وإكسسوارات',   icon:'watch',     color:'#A16207', enabled:true, subs:['ذهب','فضة','ساعات','شنط'] },
  { id:'beauty',     name:'عطور ومستحضرات تجميل',    icon:'perfume',   color:'#9333EA', enabled:true, subs:['عطور','مكياج','عناية'] },
  { id:'kids',       name:'مستلزمات أطفال',          icon:'stroller',  color:'#EA580C', enabled:true, subs:['عربيات','سراير','ألعاب','ملابس'] },
  { id:'sports',     name:'رياضة ولياقة بدنية',      icon:'dumbbell',  color:'#15803D', enabled:true, subs:['أجهزة رياضية','ملابس رياضية','مكملات'] },
  { id:'games',      name:'ألعاب وترفيه',            icon:'gamepad',   color:'#4338CA', enabled:true, subs:['بلايستيشن','ألعاب','آلات موسيقية'] },
  { id:'books',      name:'كتب وأدوات مكتبية',       icon:'book',      color:'#475569', enabled:true, subs:['كتب','مراجع','أدوات'] },
  { id:'pets',       name:'حيوانات وطيور',           icon:'paw',       color:'#C2410C', enabled:true, subs:['حيوانات أليفة','طيور','مستلزمات'] },
  { id:'tools',      name:'أدوات ومعدات',            icon:'wrench',    color:'#334155', enabled:true, subs:['عدد','معدات ورش','مستلزمات مصانع'] },
  { id:'farm',       name:'زراعة ومواشي',            icon:'plant',     color:'#4D7C0F', enabled:true, subs:['مستلزمات زراعية','مواشي','طيور مزارع'] },
  { id:'jobs',       name:'وظائف وخدمات',            icon:'briefcase', color:'#1E40AF', enabled:true, subs:['وظائف','نقل','صيانة','تعليم','حرف'] },
  { id:'misc',       name:'متنوعات ومستعمل',         icon:'box',       color:'#64748B', enabled:true, subs:['أي حاجة تانية'] }
];

const CITIES = ['القاهرة','الجيزة','الإسكندرية','المنصورة','شبين الكوم','طنطا','الزقازيق','أسيوط','بورسعيد'];

const AREAS = {
  'القاهرة':      ['المعادي','مدينة نصر','مصر الجديدة','وسط البلد','شبرا'],
  'الجيزة':       ['الهرم','الدقي','المهندسين','فيصل'],
  'الإسكندرية':   ['سموحة','سيدي جابر','العجمي','محرم بك'],
  'المنصورة':     ['المشاية','توريل'],
  'شبين الكوم':   ['وسط البلد','الميدان'],
  'طنطا':         ['البحر','سيدي عبد الله'],
  'الزقازيق':     ['القومية','الحرية'],
  'أسيوط':        ['الوليدية'],
  'بورسعيد':      ['الشرق','المناخ']
};

/* مفيش أي إعلانات تجريبية في الكود: الموقع بيعرض اللي في قاعدة البيانات بس. */

try { window.CATEGORIES = CATEGORIES; } catch (e) {}

/* ---------- تنسيق الفلوس: أرقام لاتينية بفواصل الآلاف (4,500) ---------- */
function formatPrice(v) {
  const n = Number(v || 0);
  if (!isFinite(n)) return '0';
  try { return n.toLocaleString('en-US', { maximumFractionDigits: 0 }); }
  catch (e) { return String(Math.round(n)); }
}
try { window.formatPrice = formatPrice; } catch (e) {}
