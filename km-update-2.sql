-- ============================================================
--  KM Online — تحديث ٢ (ملف واحد)
--
--  شغّله مرة واحدة: Supabase → SQL Editor → New query → الصق الكل → Run
--  آمن لو اتشغّل أكتر من مرة (مش بيمسح ولا بيضاعف أي حاجة).
--
--  فيه حاجتين:
--   ١) الحذف الفوري: العضو يحذف إعلانه بنفسه، والإدارة تشوف سجل بكل حذف
--   ٢) الحد اليومي: ٥ إعلانات في اليوم للعضو (بتوقيت القاهرة) — والحذف مابيرجّعش رصيد اليوم
--
--  في الآخر فيه سطر تحقق بيرجّع «تم» وأرقام تتأكد بيها إن كل حاجة اتعملت.
-- ============================================================


-- ============================================================
--  قسم ١: الحذف الفوري
-- ============================================================

-- عمود صاحب الإعلان (بيتسجل مع كل إعلان جديد)
alter table public.ads add column if not exists device text;
create index if not exists ads_device_idx on public.ads (device);

-- مفيش حذف أو تعديل مباشر على جدول الإعلانات من المتصفح
revoke delete on public.ads from anon, authenticated;
revoke update on public.ads from anon, authenticated;
revoke delete on public.ads from public;
revoke update on public.ads from public;

-- الدالة اللي بتحذف إعلان العضو — بتتحقق من الملكية على السيرفر
create or replace function public.km_delete_my_ad(p_id text, p_device text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  a public.ads;
  n int := 0;
  d text := coalesce(trim(p_device), '');
begin
  if p_id is null or length(trim(p_id)) = 0 or length(d) < 8 then
    return false;
  end if;

  select * into a from public.ads where id = trim(p_id);
  if not found then return false; end if;

  -- الملكية: الإعلان لازم يكون متسجل بنفس الجهاز
  if coalesce(a.device, '') = '' or a.device <> d then
    return false;
  end if;

  delete from public.ads where id = a.id and device = d;
  get diagnostics n = row_count;
  if n = 0 then return false; end if;

  -- سجل للإدارة (مش بيمنع الحذف — بيسجله بس)
  insert into public.ad_edits (id, ad_id, payload, status)
  values (
    'del:' || a.id || ':' || (extract(epoch from now()) * 1000)::bigint,
    a.id,
    jsonb_build_object(
      'action', 'delete', 'by', 'owner', 'device', d,
      'title', a.title, 'price', a.price, 'category', a.category,
      'city', a.city, 'seller_name', a.seller_name, 'phone', a.phone
    ),
    'approved'
  )
  on conflict (id) do nothing;

  return true;
end $$;

revoke all on function public.km_delete_my_ad(text, text) from public;
grant execute on function public.km_delete_my_ad(text, text) to anon, authenticated;


-- ============================================================
--  قسم ٢: الحد اليومي — ٥ إعلانات في اليوم
-- ============================================================

-- جدول بيسجّل كل نشر، وبيفضل موجود حتى لو الإعلان اتحذف
create table if not exists public.ad_posts (
  id          bigserial primary key,
  ad_id       text,
  device      text not null default '',
  seller_name text,
  phone       text not null default '',
  post_day    date not null default ((now() at time zone 'Africa/Cairo')::date),
  posted_at   timestamptz not null default now()
);

-- لو الجدول كان موجود من نسخة قديمة، بنضيف عمود الرقم
alter table public.ad_posts add column if not exists phone text not null default '';

create index if not exists ad_posts_device_day_idx on public.ad_posts (device, post_day);
create index if not exists ad_posts_phone_day_idx  on public.ad_posts (phone, post_day);

alter table public.ad_posts enable row level security;
revoke all on public.ad_posts from anon, authenticated;
revoke all on public.ad_posts from public;

-- عند كل نشر: سجّل النشر، ولو العدد وصل ٥ ارفض
create or replace function public.km_log_ad_post()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d text := coalesce(new.device, '');
  day date := (now() at time zone 'Africa/Cairo')::date;
  n int;
begin
  -- إعلان من غير جهاز (أجهزة قديمة) مابنحسبهوش هنا — العميل هو اللي بيراقبه
  if length(trim(d)) < 8 then
    return new;
  end if;

  -- الحد على الجهاز
  select count(*) into n from public.ad_posts where device = d and post_day = day;
  if n >= 5 then
    raise exception 'DAILY_LIMIT: وصلت لحد ٥ إعلانات في اليوم';
  end if;

  -- ونفس الحد على رقم التليفون (عشان محدش يمسح الكاش ويغيّر الجهاز ويبدأ من جديد)
  if length(coalesce(trim(new.phone), '')) >= 8 then
    select count(*) into n from public.ad_posts
     where post_day = day and phone = trim(new.phone);
    if n >= 5 then
      raise exception 'DAILY_LIMIT: الرقم ده نزّل ٥ إعلانات النهاردة';
    end if;
  end if;

  insert into public.ad_posts (ad_id, device, seller_name, phone, post_day)
  values (new.id, d, new.seller_name, coalesce(trim(new.phone), ''), day);

  return new;
end $$;

drop trigger if exists ads_log_post on public.ads;
create trigger ads_log_post after insert on public.ads
for each row execute function public.km_log_ad_post();

-- كام إعلان نزلهم جهاز معيّن النهاردة
create or replace function public.km_ads_today(p_device text)
returns int
language sql
security definer
set search_path = public
as $$
  select count(*)::int
    from public.ad_posts
   where device = coalesce(trim(p_device), '')
     and post_day = (now() at time zone 'Africa/Cairo')::date;
$$;

revoke all on function public.km_ads_today(text) from public;
grant execute on function public.km_ads_today(text) to anon, authenticated;

notify pgrst, 'reload schema';


-- ============================================================
--  التحقق: بعد التشغيل لازم تشوف الأرقام دي
--  كلهم لازم يكونوا 1 (أو 3 في عدد الدوال) — لو أي واحد 0 يبقى حاجة ماشتغلتش
-- ============================================================
select
  'تم ✅' as "النتيجة",
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'ads' and column_name = 'device') as "عمود device في ads",
  (select count(*) from information_schema.tables
     where table_schema = 'public' and table_name = 'ad_posts') as "جدول ad_posts",
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname in ('km_delete_my_ad', 'km_log_ad_post', 'km_ads_today')) as "الدوال (لازم 3)",
  (select count(*) from pg_trigger where tgname = 'ads_log_post') as "تريجر الحد اليومي";
