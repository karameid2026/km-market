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

const SELLERS = {
  ahmed:  { name: 'أحمد سامي',      since: '2024' },
  mona:   { name: 'منى عبد الله',   since: '2023' },
  hassan: { name: 'محمد حسن',       since: '2025' },
  sara:   { name: 'سارة إبراهيم',   since: '2024' },
  karim:  { name: 'كريم فؤاد',      since: '2022' },
  nour:   { name: 'نور الدين مصطفى', since: '2025' }
};

/* 33 إعلان تجريبي — من 6 لـ 8 إعلانات في كل قسم */
const SEED_ADS = [
  { id: 'c1', title: 'تويوتا كورولا 2018 أوتوماتيك، حالة ممتازة', price: 1150000, cat: 'cars', city: 'القاهرة', area: 'مدينة نصر', date: '2026-12-27', featured: true, cond: 'used', seller: 'ahmed',
    desc: 'كورولا 2018، أوتوماتيك، عامل 96 ألف كيلو، صيانة دورية في التوكيل، رخصة سنة، مفيش حوادث ولا دهانات.',
    imgs: ['img/car_corolla.jpg'] },
  { id: 'c2', title: 'هيونداي إلنترا 2020 فبريقة، أول يد', price: 1350000, cat: 'cars', city: 'الجيزة', area: 'المهندسين', date: '2026-12-24', featured: true, cond: 'used', seller: 'karim',
    desc: 'إلنترا AD 2020، أول يد، 74 ألف كيلو، فبريقة بالكامل، كاوتش جديد، وسنسورات وشاشة أصلية.',
    imgs: ['img/car_elantra.jpg'] },
  { id: 'c3', title: 'كيا سبورتاج 2019، بانوراما وجلد', price: 1950000, cat: 'cars', city: 'القاهرة', area: 'مصر الجديدة', date: '2026-12-21', featured: false, cond: 'used', seller: 'hassan',
    desc: 'سبورتاج 2019 فئة أولى، بانوراما، جلد بيج، 88 ألف كيلو، صيانة منتظمة، معاينة في مصر الجديدة.',
    imgs: ['img/car_sportage.jpg'] },
  { id: 'c4', title: 'نيسان صني 2012 مانيوال، مناسبة للطلبة', price: 420000, cat: 'cars', city: 'الجيزة', area: 'فيصل', date: '2026-12-18', featured: false, cond: 'used', seller: 'nour',
    desc: 'صني 2012 مانيوال، 180 ألف كيلو، مكيف شغال، رخصة سنة، مناسبة كأول عربية أو مشاوير داخل المدينة.',
    imgs: ['img/car_sunny.jpg'] },
  { id: 'c5', title: 'سكودا أوكتافيا 2019، 1.4 تربو', price: 1450000, cat: 'cars', city: 'الإسكندرية', area: 'سيدي جابر', date: '2026-12-15', featured: false, cond: 'used', seller: 'mona',
    desc: 'أوكتافيا A7 2019، 1.4 تربو، 110 ألف كيلو، حالة ممتازة، فحص كامل على حساب المشتري، معاينة بسيدي جابر.',
    imgs: ['img/car_octavia.jpg'] },
  { id: 'c6', title: 'رينو لوجان 2016، تكييف ممتاز', price: 520000, cat: 'cars', city: 'المنصورة', area: 'المشاية', date: '2026-12-11', featured: false, cond: 'used', seller: 'sara',
    desc: 'لوجان 2016، 140 ألف كيلو، تكييف بارد، كاوتش جديد، عربية ماشية شغل بس، مستحقة كل صيانتها.',
    imgs: ['img/car_logan.jpg'] },
  { id: 'p1', title: 'آيفون 13 برو 256 جيجا، بطارية 88%', price: 38000, cat: 'phones', city: 'القاهرة', area: 'المعادي', date: '2026-12-27', featured: true, cond: 'used', seller: 'mona',
    desc: 'آيفون 13 برو 256 جيجا، لون أزرق، بطارية 88%، مفيش خدوش، معاه العلبة والشاحن، فاتورة من سنة.',
    imgs: ['img/spin_iphone_0.jpg', 'img/spin_iphone_1.jpg', 'img/spin_iphone_2.jpg', 'img/spin_iphone_3.jpg'] },
  { id: 'p2', title: 'آيفون X 64 جيجا، حالة نضيفة', price: 9500, cat: 'phones', city: 'الجيزة', area: '6 أكتوبر', date: '2026-12-26', featured: false, cond: 'used', seller: 'ahmed',
    desc: 'آيفون X 64 جيجا، بطارية 79%، الشاشة سليمة، مفيش مشاكل، ممكن المعاينة في الدقي.',
    imgs: ['img/ph_iphonex.jpg'] },
  { id: 'p3', title: 'أوبو A57، 64 جيجا، استخدام خفيف', price: 6800, cat: 'phones', city: 'الإسكندرية', area: 'سموحة', date: '2026-12-23', featured: false, cond: 'used', seller: 'sara',
    desc: 'أوبو A57 لون دهبي، 64 جيجا، استخدام بنت، معاه جراب وشاشة حماية، الجهاز نضيف جدًا.',
    imgs: ['img/ph_oppo_a57.jpg'] },
  { id: 'p4', title: 'أوبو F19 برو، 8 جيجا رام', price: 7500, cat: 'phones', city: 'طنطا', area: 'البحر', date: '2026-12-20', featured: false, cond: 'used', seller: 'nour',
    desc: 'أوبو F19 برو، 128 جيجا، 8 رام، كاميرا سيلفي 16 ميجا، الشاشة AMOLED، بدون خدوش.',
    imgs: ['img/ph_oppo_f19.jpg'] },
  { id: 'p5', title: 'ريلمي C35، جديد بالكرتونة', price: 5200, cat: 'phones', city: 'القاهرة', area: 'شبرا', date: '2026-12-17', featured: false, cond: 'new', seller: 'hassan',
    desc: 'ريلمي C35 جديد مفتوح للتجربة بس، 128 جيجا، ضمان سنة، الكرتونة والاكسسوارات موجودين.',
    imgs: ['img/ph_realme_c35.jpg'] },
  { id: 'p6', title: 'سامسونج جالاكسي S8، شاشة أصلية', price: 5500, cat: 'phones', city: 'الجيزة', area: 'الشيخ زايد', date: '2026-12-14', featured: false, cond: 'used', seller: 'karim',
    desc: 'جالاكسي S8، 64 جيجا، الشاشة أصلية سليمة، البطارية متغيرة حديثًا، مناسب للاستخدام اليومي.',
    imgs: ['img/ph_samsung_s8.jpg'] },
  { id: 'p7', title: 'آيفون 6، 32 جيجا، يشتغل تمام', price: 3200, cat: 'phones', city: 'بورسعيد', area: 'الشرق', date: '2026-12-10', featured: false, cond: 'used', seller: 'ahmed',
    desc: 'آيفون 6، 32 جيجا، بيشتغل تمام، البطارية ضعيفة شوية، مناسب للواتساب والمكالمات.',
    imgs: ['img/ph_iphone6.jpg'] },
  { id: 'r1', title: 'شقة 120 متر في المعادي، 3 غرف', price: 3200000, cat: 'realestate', city: 'القاهرة', area: 'المعادي', date: '2026-12-26', featured: true, cond: 'used', seller: 'karim',
    desc: 'شقة 120 متر، الدور التالت، 3 غرف وريسبشن كبير ومطبخ وحمام، عمارة هادية وقريبة من المترو.',
    imgs: ['img/re_building1.jpg'] },
  { id: 'r2', title: 'شقة 90 متر مدينة نصر، تشطيب سوبر لوكس', price: 2100000, cat: 'realestate', city: 'القاهرة', area: 'مدينة نصر', date: '2026-12-23', featured: false, cond: 'used', seller: 'mona',
    desc: 'شقة 90 متر، غرفتين وريسبشن، تشطيب سوبر لوكس، الدور الرابع بأسانسير، قريبة من عباس العقاد.',
    imgs: ['img/villa1.jpg'] },
  { id: 'r3', title: 'فيلا 300 متر في كمبوند بالشيخ زايد', price: 9500000, cat: 'realestate', city: 'الجيزة', area: 'الشيخ زايد', date: '2026-12-19', featured: false, cond: 'used', seller: 'hassan',
    desc: 'فيلا 300 متر مبني على 3 أدوار، حديقة وجراج، في كمبوند بأمن وخدمات، تطل على مساحة خضراء.',
    imgs: ['img/re_building2.jpg'] },
  { id: 'r4', title: 'شقة 150 متر سموحة، قريبة من البحر', price: 2400000, cat: 'realestate', city: 'الإسكندرية', area: 'سموحة', date: '2026-12-16', featured: false, cond: 'used', seller: 'sara',
    desc: 'شقة 150 متر في سموحة، 3 غرف وريسبشن، دور خامس بأسانسير، على شارع رئيسي وقريبة من الترام.',
    imgs: ['img/re_building3.jpg'] },
  { id: 'r5', title: 'شقة 110 متر 6 أكتوبر، جاهزة للسكن', price: 1650000, cat: 'realestate', city: 'الجيزة', area: '6 أكتوبر', date: '2026-12-13', featured: false, cond: 'used', seller: 'nour',
    desc: 'شقة 110 متر في 6 أكتوبر، غرفتين وريسبشن، تشطيب كامل ومطبخ أمريكي، عمارة جديدة.',
    imgs: ['img/re_oct6.jpg'] },
  { id: 'r6', title: 'تاون هاوس 220 متر في كمبوند', price: 6800000, cat: 'realestate', city: 'القاهرة', area: 'مصر الجديدة', date: '2026-12-09', featured: false, cond: 'used', seller: 'ahmed',
    desc: 'تاون هاوس 220 متر، 3 غرف نوم، حديقة صغيرة، في كمبوند به نادي وجيم وأمن 24 ساعة.',
    imgs: ['img/apt2.jpg'] },
  { id: 'm1', title: 'قميص كاروهات أزرق وأسود مقاس L', price: 450, cat: 'clothes', city: 'القاهرة', area: 'المعادي', date: '2026-12-27', featured: true, cond: 'used', seller: 'ahmed',
    desc: 'قميص كاروهات قطن 100%، مقاس L، لبسته مرتين بس وحالته زي الجديد، مناسب للشغل والخروج.',
    imgs: ['img/shirt1_0.jpg', 'img/shirt1_1.jpg'] },
  { id: 'm2', title: 'قميص رجالي كاروهات أزرق مقاس L', price: 380, cat: 'clothes', city: 'الإسكندرية', area: 'سموحة', date: '2026-12-25', featured: false, cond: 'used', seller: 'karim',
    desc: 'قميص رجالي كاروهات أزرق، مقاس L، قطن، مستعمل بحالة ممتازة، مفيش أي عيوب.',
    imgs: ['img/shirt3_0.jpg', 'img/shirt3_1.jpg'] },
  { id: 'm3', title: 'بدلة رجالي كحلي كاملة مقاس 50', price: 1200, cat: 'clothes', city: 'القاهرة', area: 'مصر الجديدة', date: '2026-12-22', featured: false, cond: 'used', seller: 'mona',
    desc: 'بدلة كحلي كاملة (جاكيت وبنطلون)، مقاس 50، اتلبست مرة في فرح، معاها العلبة.',
    imgs: ['img/suit1_0.jpg', 'img/suit1_1.jpg'] },
  { id: 'm4', title: 'فستان مشجر طويل مقاس S', price: 900, cat: 'clothes', city: 'شبين الكوم', area: 'وسط البلد', date: '2026-12-20', featured: false, cond: 'used', seller: 'sara',
    desc: 'فستان مشجر طويل، مقاس S، قماش خفيف مناسب للصيف، لبسته مرة واحدة.',
    imgs: ['img/frock1_0.jpg', 'img/frock1_1.jpg'] },
  { id: 'm5', title: 'فستان سواريه أحمر مقاس M', price: 1800, cat: 'clothes', city: 'القاهرة', area: 'مدينة نصر', date: '2026-12-18', featured: false, cond: 'used', seller: 'mona',
    desc: 'فستان سواريه أحمر، مقاس M، مطرز، مناسب للأفراح والخطوبة، استخدام مرة واحدة.',
    imgs: ['img/dress1_0.jpg', 'img/dress1_1.jpg'] },
  { id: 'm6', title: 'تيشيرت رجالي جيجابايت جديد بالكيس', price: 300, cat: 'clothes', city: 'الجيزة', area: 'الشيخ زايد', date: '2026-12-15', featured: false, cond: 'new', seller: 'hassan',
    desc: 'تيشيرت رجالي جديد بالكيس، مقاس XL، قطن، مفتوحش خالص، السعر أقل من المحل.',
    imgs: ['img/tee1_0.jpg', 'img/tee1_1.jpg'] },
  { id: 'm7', title: 'كعب كالفن كلاين مقاس 38', price: 1500, cat: 'clothes', city: 'القاهرة', area: 'المعادي', date: '2026-12-12', featured: false, cond: 'used', seller: 'sara',
    desc: 'كعب كالفن كلاين أصلي، مقاس 38، اتلبس مرتين، معاه العلبة، لونه أسود.',
    imgs: ['img/heels1_0.jpg', 'img/heels1_1.jpg'] },
  { id: 'm8', title: 'فستان طويل مقاس M، لون بيج', price: 1100, cat: 'clothes', city: 'المنصورة', area: 'المشاية', date: '2026-12-08', featured: false, cond: 'used', seller: 'nour',
    desc: 'فستان طويل لون بيج، مقاس M، قماش شيفون، مناسب للمناسبات، حالة ممتازة.',
    imgs: ['img/gown1_0.jpg', 'img/gown1_1.jpg'] },
  { id: 'f1', title: 'سرير خشب زان 160 مع مرتبة', price: 6500, cat: 'furniture', city: 'القاهرة', area: 'شبرا', date: '2026-12-26', featured: true, cond: 'used', seller: 'ahmed',
    desc: 'سرير خشب زان مقاس 160، معاه مرتبة مستعملة سنة، حالة نضيفة، البيع بسبب الانتقال.',
    imgs: ['img/fu_bed.jpg'] },
  { id: 'f2', title: 'كنبة 3 مقاعد قماش رمادي', price: 8900, cat: 'furniture', city: 'الجيزة', area: 'المهندسين', date: '2026-12-24', featured: false, cond: 'used', seller: 'mona',
    desc: 'كنبة 3 مقاعد، قماش رمادي، هيكل خشب متين، مستعملة سنتين وحالتها كويسة جدًا.',
    imgs: ['img/fu_sofa3.jpg'] },
  { id: 'f3', title: 'كنبة مقعدين، خشب وقماش بيج', price: 4500, cat: 'furniture', city: 'القاهرة', area: 'المعادي', date: '2026-12-21', featured: false, cond: 'used', seller: 'karim',
    desc: 'كنبة مقعدين، خشب وقماش بيج، مريحة جدًا، مناسبة للريسبشن الصغير أو الأوضة.',
    imgs: ['img/sofa1_0.jpg'] },
  { id: 'f4', title: 'طاولة خشب طبيعي، ارتفاع 75 سم', price: 950, cat: 'furniture', city: 'الإسكندرية', area: 'العجمي', date: '2026-12-17', featured: false, cond: 'used', seller: 'sara',
    desc: 'طاولة خشب طبيعي، 75 سم، سطحها نضيف، مناسبة كطاولة جانبية أو مكتب صغير.',
    imgs: ['img/table1_0.jpg'] },
  { id: 'f5', title: 'كومودينو خشب تفصيل، درجين', price: 1200, cat: 'furniture', city: 'طنطا', area: 'سيدي عبد الله', date: '2026-12-14', featured: false, cond: 'used', seller: 'nour',
    desc: 'كومودينو خشب تفصيل، درجين، لون بني غامق، حالة ممتازة، معاينة في طنطا.',
    imgs: ['img/fu_bedside.jpg'] },
  { id: 'f6', title: 'كرسي مكتب دوار، جلد أحمر', price: 2300, cat: 'furniture', city: 'القاهرة', area: 'مصر الجديدة', date: '2026-12-10', featured: false, cond: 'used', seller: 'hassan',
    desc: 'كرسي مكتب دوار بظهر جلد أحمر، ارتفاع متغير، مستعمل سنة، مريح جدًا للشغل من البيت.',
    imgs: ['img/fu_chair.jpg'] },
];

/* كل الإعلانات اللي فوق تجريبية — العلامة دي بتظهر للمستخدم على الكارت وفي صفحة الإعلان */
try { SEED_ADS.forEach(a => { a.demo = true; }); } catch (e) {}


try { window.CATEGORIES = CATEGORIES; } catch (e) {}

/* ---------- تنسيق الفلوس: أرقام لاتينية بفواصل الآلاف (4,500) ---------- */
function formatPrice(v) {
  const n = Number(v || 0);
  if (!isFinite(n)) return '0';
  try { return n.toLocaleString('en-US', { maximumFractionDigits: 0 }); }
  catch (e) { return String(Math.round(n)); }
}
try { window.formatPrice = formatPrice; } catch (e) {}
