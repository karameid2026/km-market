/* بيانات KM — إعلانات تجريبية
   ملاحظة للتوسّع: عشان تفتح قسم جديد بعدين، غيّر enabled لـ true بس.
   الصفحات كلها بتتبني من المصفوفة دي (الرئيسية + الفلاتر + فورم الإضافة). */

const CATEGORIES = [
  { id: 'cars',       name: 'سيارات',   icon: 'car',    enabled: false },
  { id: 'phones',     name: 'موبايلات', icon: 'phone',  enabled: false },
  { id: 'realestate', name: 'عقارات',   icon: 'home',   enabled: false },
  { id: 'clothes',    name: 'ملابس',    icon: 'tshirt', enabled: true  },
  { id: 'furniture',  name: 'أثاث',     icon: 'sofa',   enabled: false }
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

/* 24 إعلان تجريبي — ملابس أساسًا + كام إعلان في الأقسام التانية */
const SEED_ADS = [
  { id:'a01', title:'قميص كاروهات أزرق وأسود — مقاس L', price:450, cat:'clothes', city:'القاهرة', area:'المعادي', date:'2026-12-27', featured:true, seller:'ahmed',
    desc:'قميص كاروهات قطن 100%، مقاس L، لبسته مرتين بس وحالته زي الجديد.\nمناسب للشغل والخروج، ومفيش أي عيوب.',
    imgs:['img/shirt1_0.jpg','img/shirt1_1.jpg'] },
  { id:'a02', title:'تيشيرت رجالي جيجابايت — جديد بالكيس', price:300, cat:'clothes', city:'الجيزة', area:'الهرم', date:'2026-12-26', featured:false, seller:'hassan',
    desc:'تيشيرت رجالي جديد لسه في كيسه، مقاس XL.\nالسعر نهائي والاستلام من الهرم.',
    imgs:['img/tee1_0.jpg','img/tee1_1.jpg'] },
  { id:'a03', title:'قميص رجالي كاروهات أزرق', price:380, cat:'clothes', city:'الإسكندرية', area:'سموحة', date:'2026-12-25', featured:false, seller:'karim',
    desc:'قميص رجالي كاروهات أزرق، مقاس M، قطن مريح.\nلبسته كام مرة وحالته ممتازة.',
    imgs:['img/shirt2_0.jpg','img/shirt2_1.jpg'] },
  { id:'a04', title:'قميص نص كم مودرن', price:350, cat:'clothes', city:'المنصورة', area:'المشاية', date:'2026-12-24', featured:false, seller:'nour',
    desc:'قميص نص كم بقصة مودرن، مقاس L.\nمناسب للصيف، لونه أزرق فاتح.',
    imgs:['img/shirt3_0.jpg','img/shirt3_1.jpg'] },
  { id:'a05', title:'قميص شيك رجالي — لبس مرة واحدة', price:420, cat:'clothes', city:'طنطا', area:'البحر', date:'2026-12-23', featured:true, seller:'ahmed',
    desc:'قميص رجالي شيك، لبسته مرة واحدة في مناسبة.\nمقاس L، ومغسول ونضيف.',
    imgs:['img/shirt4_0.jpg','img/shirt4_1.jpg'] },
  { id:'a06', title:'فستان سواريه أحمر — مقاس M', price:1800, cat:'clothes', city:'القاهرة', area:'مدينة نصر', date:'2026-12-27', featured:false, seller:'mona',
    desc:'فستان سواريه أحمر طويل، مقاس M.\nاتلبس مرة واحدة في فرح، ومحتاج تعديل بسيط لو مش على مقاسك.',
    imgs:['img/gown1_0.jpg','img/gown1_1.jpg'] },
  { id:'a07', title:'فستان مشجر طويل — مقاس S', price:900, cat:'clothes', city:'شبين الكوم', area:'وسط البلد', date:'2026-12-26', featured:true, seller:'sara',
    desc:'فستان طويل بنقشة مشجرة، مقاس S.\nقماش خفيف ومريح، مناسب للخروج والصيف.',
    imgs:['img/dress1_0.jpg','img/dress1_1.jpg'] },
  { id:'a08', title:'طقم نسائي أحمر وأسود (بلوزة وجيبة)', price:1200, cat:'clothes', city:'القاهرة', area:'مصر الجديدة', date:'2026-12-22', featured:false, seller:'mona',
    desc:'طقم مكون من بلوزة وجيبة، أحمر وأسود، مقاس M.\nحالة ممتازة ومستعمل قليل.',
    imgs:['img/suit1_0.jpg','img/suit1_1.jpg'] },
  { id:'a09', title:'فستان بناتي أزرق بنقشة ورد', price:400, cat:'clothes', city:'الزقازيق', area:'القومية', date:'2026-12-25', featured:false, seller:'sara',
    desc:'فستان بناتي أزرق بنقشة ورد، مقاس 8 سنين.\nجديد ومتشالوش البطاقة.',
    imgs:['img/frock1_0.jpg','img/frock1_1.jpg'] },
  { id:'a10', title:'فستان صيفي بناتي', price:350, cat:'clothes', city:'بورسعيد', area:'الشرق', date:'2026-12-21', featured:false, seller:'mona',
    desc:'فستان صيفي بناتي خفيف، مقاس 10 سنين.\nلبس قليل جدًا وحالته نضيفة.',
    imgs:['img/girl1_0.jpg','img/girl1_1.jpg'] },
  { id:'a11', title:'فستان رمادي بسيط — مقاس M', price:700, cat:'clothes', city:'الإسكندرية', area:'سيدي جابر', date:'2026-12-24', featured:false, seller:'sara',
    desc:'فستان رمادي بقصة بسيطة وأزرار قدام، مقاس M.\nمناسب للشغل، ومفيهوش أي عيوب.',
    imgs:['img/gray1_0.jpg','img/gray1_1.jpg'] },
  { id:'a12', title:'طقم كورسيه مع جيبة — مقاس S', price:1100, cat:'clothes', city:'الجيزة', area:'الدقي', date:'2026-12-20', featured:false, seller:'mona',
    desc:'طقم كورسيه جلد مع جيبة، مقاس S.\nاتلبس مرة واحدة بس، والسعر نهائي.',
    imgs:['img/corset1_0.jpg','img/corset1_1.jpg'] },
  { id:'a13', title:'كعب كالفن كلاين — مقاس 38', price:1500, cat:'clothes', city:'القاهرة', area:'المعادي', date:'2026-12-27', featured:true, seller:'sara',
    desc:'كعب كالفن كلاين أصلي، مقاس 38.\nمستعمل مرتين، معاه الكيس بتاعه.',
    imgs:['img/heels1_0.jpg','img/heels1_1.jpg'] },
  { id:'a14', title:'شوز ذهبي نسائي — مقاس 37', price:950, cat:'clothes', city:'المنصورة', area:'توريل', date:'2026-12-23', featured:false, seller:'mona',
    desc:'شوز ذهبي نسائي، مقاس 37، لونه لامع.\nمناسب للمناسبات، حالة ممتازة.',
    imgs:['img/gold1_0.jpg','img/gold1_1.jpg'] },
  { id:'a15', title:'نايك اير جوردان 1 أحمر — مقاس 43', price:3200, cat:'clothes', city:'القاهرة', area:'وسط البلد', date:'2026-12-26', featured:false, seller:'karim',
    desc:'نايك اير جوردان 1 أحمر وأسود، مقاس 43.\nأصلي، مستعمل قليل، ومعاه العلبة.',
    imgs:['img/jordan1_0.jpg','img/jordan1_1.jpg'] },
  { id:'a16', title:'شنطة برادا نسائية — أصلية', price:4500, cat:'clothes', city:'الإسكندرية', area:'العجمي', date:'2026-12-25', featured:false, seller:'sara',
    desc:'شنطة برادا نسائية أصلية، لون تركواز.\nمعاها الضمان والكارت، ومستعملة كام مرة بس.',
    imgs:['img/prada1_0.jpg','img/prada1_1.jpg'] },

  { id:'a17', title:'آيفون 13 برو — 256 جيجا', price:38000, cat:'phones', city:'القاهرة', area:'مدينة نصر', date:'2026-12-26', featured:true, seller:'karim',
    desc:'آيفون 13 برو، 256 جيجا، بطارية 89%.\nالحالة ممتازة، مفيش خدوش، ومعاه الشاحن.',
    imgs:['img/iphone13_0.jpg','img/iphone13_1.jpg'] },
  { id:'a18', title:'آيفون X — 64 جيجا، بطارية 84%', price:12500, cat:'phones', city:'الجيزة', area:'المهندسين', date:'2026-12-22', featured:false, seller:'hassan',
    desc:'آيفون X، 64 جيجا، بطارية 84%.\nشغال تمام، والشاشة سليمة.',
    imgs:['img/iphonex_0.jpg','img/iphonex_1.jpg'] },

  { id:'a19', title:'كنبة 3 مقعد — خشب زان', price:18000, cat:'furniture', city:'القاهرة', area:'المعادي', date:'2026-12-24', featured:false, seller:'ahmed',
    desc:'كنبة 3 مقعد، هيكل خشب زان وقماش شانييل.\nحالة ممتازة، والاستلام من المعادي.',
    imgs:['img/sofa1_0.jpg','img/sofa1_1.jpg'] },
  { id:'a20', title:'كومودينو خشب أبيض', price:4500, cat:'furniture', city:'طنطا', area:'سيدي عبد الله', date:'2026-12-20', featured:false, seller:'nour',
    desc:'كومودينو خشب لونه أبيض، درجين.\nمستعمل سنة، حالة نضيفة.',
    imgs:['img/table1_0.jpg','img/table1_1.jpg'] },

  { id:'a21', title:'كرايسلر 300 — موديل 2022', price:1250000, cat:'cars', city:'القاهرة', area:'مصر الجديدة', date:'2026-12-23', featured:false, seller:'karim',
    desc:'كرايسلر 300 موديل 2022، عداد 45 ألف كيلو.\nفابريكة بالكامل، والرخصة سارية.',
    imgs:['img/car1_0.jpg','img/car1_1.jpg'] },
  { id:'a22', title:'دودج هورنت — زيرو', price:2100000, cat:'cars', city:'الإسكندرية', area:'سموحة', date:'2026-12-19', featured:false, seller:'karim',
    desc:'دودج هورنت زيرو، موديل 2026، لون أصفر.\nضمان الوكيل وسعر قابل للتفاوض الجدي.',
    imgs:['img/car2_0.jpg','img/car2_1.jpg'] },

  { id:'a23', title:'فيلا 350 متر — كمبوند في القاهرة الجديدة', price:6500000, cat:'realestate', city:'القاهرة', area:'مصر الجديدة', date:'2026-12-21', featured:false, seller:'ahmed',
    desc:'فيلا 350 متر مباني على أرض 500 متر، في كمبوند بالقاهرة الجديدة.\n3 غرف + ريسبشن + حديقة خاصة.',
    imgs:['img/villa1.jpg','img/villa2.jpg'] },
  { id:'a24', title:'شقة 140 متر — 3 غرف', price:2850000, cat:'realestate', city:'الجيزة', area:'الدقي', date:'2026-12-18', featured:false, seller:'hassan',
    desc:'شقة 140 متر، 3 غرف وريسبشن، الدور الثالث.\nفي موقع مميز بالجيزة وقريبة من المواصلات.',
    imgs:['img/apt1.jpg','img/apt2.jpg'] }
];
