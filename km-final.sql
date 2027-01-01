-- ============================================================
--  KM Online — الملف النهائي (شغّله مرة واحدة بس)
--
--  Supabase → SQL Editor → New query → الصق الكل → Run
--  آمن لو اتشغّل أكتر من مرة (مش بيمسح ولا بيضاعف أي حاجة).
--
--  فيه تلات أقسام:
--    ١) الحذف الفوري: العضو يحذف إعلانه بنفسه، والإدارة تشوف سجل بكل حذف
--    ٢) الحد اليومي للإعلانات: ٥ إعلانات في اليوم (بتوقيت القاهرة)
--    ٣) قسم «مطلوب»: جدول الطلبات + حد ٥ طلبات في اليوم + الإدارة تشيل طلب
--
--  في الآخر سطر تحقق بيرجّع «تم ✅» وكل الأرقام — لو أي رقم غلط يبقى حاجة ماشتغلتش.
-- ============================================================


-- ============================================================
--  قسم ١: الحذف الفوري لإعلان العضو
-- ============================================================

-- عمود صاحب الإعلان (بيتسجل مع كل إعلان جديد)
alter table public.ads add column if not exists device text;
create index if not exists ads_device_idx on public.ads (device);

-- مفيش حذف أو تعديل مباشر على جدول الإعلانات من المتصفح
revoke delete on public.ads from anon, authenticated;
revoke update on public.ads from anon, authenticated;
revoke delete on public.ads from public;
revoke update on public.ads from public;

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
--  قسم ٢: الحد اليومي للإعلانات — ٥ إعلانات في اليوم
-- ============================================================

-- سجل النشر اليومي: بيفضل موجود حتى لو الإعلان اتحذف (عشان الحذف مابيرجّعش رصيد اليوم)
create table if not exists public.ad_posts (
  id          bigserial primary key,
  ad_id       text,
  device      text not null default '',
  seller_name text,
  phone       text not null default '',
  post_day    date not null default ((now() at time zone 'Africa/Cairo')::date),
  posted_at   timestamptz not null default now()
);

alter table public.ad_posts add column if not exists kind  text not null default 'ad';
alter table public.ad_posts add column if not exists phone text not null default '';

create index if not exists ad_posts_device_day_kind_idx on public.ad_posts (device, post_day, kind);
create index if not exists ad_posts_phone_day_kind_idx  on public.ad_posts (phone, post_day, kind);

alter table public.ad_posts enable row level security;
revoke all on public.ad_posts from anon, authenticated;
revoke all on public.ad_posts from public;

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
  select count(*) into n from public.ad_posts
   where device = d and post_day = day and kind = 'ad';
  if n >= 5 then
    raise exception 'DAILY_LIMIT: وصلت لحد ٥ إعلانات في اليوم';
  end if;

  -- ونفس الحد على رقم التليفون (عشان محدش يمسح الكاش ويغيّر الجهاز ويبدأ من جديد)
  if length(coalesce(trim(new.phone), '')) >= 8 then
    select count(*) into n from public.ad_posts
     where post_day = day and kind = 'ad' and phone = trim(new.phone);
    if n >= 5 then
      raise exception 'DAILY_LIMIT: الرقم ده نزّل ٥ إعلانات النهاردة';
    end if;
  end if;

  insert into public.ad_posts (ad_id, device, seller_name, phone, post_day, kind)
  values (new.id, d, new.seller_name, coalesce(trim(new.phone), ''), day, 'ad');

  return new;
end $$;

drop trigger if exists ads_log_post on public.ads;
create trigger ads_log_post after insert on public.ads
for each row execute function public.km_log_ad_post();

create or replace function public.km_ads_today(p_device text)
returns int
language sql
security definer
set search_path = public
as $$
  select count(*)::int
    from public.ad_posts
   where device = coalesce(trim(p_device), '')
     and kind = 'ad'
     and post_day = (now() at time zone 'Africa/Cairo')::date;
$$;

revoke all on function public.km_ads_today(text) from public;
grant execute on function public.km_ads_today(text) to anon, authenticated;


-- ============================================================
--  قسم ٣: قسم «مطلوب» — طلبات الناس
-- ============================================================

create table if not exists public.requests (
  id          text primary key,
  title       text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  category    text not null default '',
  city        text not null default '',
  area        text,
  budget      numeric,
  person_name text,
  phone       text,
  device      text,
  status      text not null default 'approved' check (status in ('approved','hidden')),
  req_date    date not null default ((now() at time zone 'Africa/Cairo')::date),
  created_at  timestamptz not null default now()
);

create index if not exists requests_status_created_idx on public.requests (status, created_at desc);
create index if not exists requests_category_idx on public.requests (category);

alter table public.requests enable row level security;
grant select, insert on public.requests to anon, authenticated;
revoke update, delete on public.requests from anon, authenticated;
revoke update, delete on public.requests from public;

drop policy if exists requests_read on public.requests;
create policy requests_read on public.requests
  for select using (status = 'approved');

drop policy if exists requests_insert on public.requests;
create policy requests_insert on public.requests
  for insert with check (status = 'approved');

create or replace function public.km_log_request_post()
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
  if length(trim(d)) < 8 then
    return new;
  end if;

  select count(*) into n from public.ad_posts
   where device = d and post_day = day and kind = 'request';
  if n >= 5 then
    raise exception 'DAILY_LIMIT: وصلت لحد ٥ طلبات في اليوم';
  end if;

  if length(coalesce(trim(new.phone), '')) >= 8 then
    select count(*) into n from public.ad_posts
     where post_day = day and kind = 'request' and phone = trim(new.phone);
    if n >= 5 then
      raise exception 'DAILY_LIMIT: الرقم ده نزّل ٥ طلبات النهاردة';
    end if;
  end if;

  insert into public.ad_posts (ad_id, device, seller_name, phone, post_day, kind)
  values (new.id, d, new.person_name, coalesce(trim(new.phone), ''), day, 'request');

  return new;
end $$;

drop trigger if exists requests_log_post on public.requests;
create trigger requests_log_post after insert on public.requests
for each row execute function public.km_log_request_post();

create or replace function public.km_requests_today(p_device text)
returns int
language sql
security definer
set search_path = public
as $$
  select count(*)::int
    from public.ad_posts
   where device = coalesce(trim(p_device), '')
     and kind = 'request'
     and post_day = (now() at time zone 'Africa/Cairo')::date;
$$;

revoke all on function public.km_requests_today(text) from public;
grant execute on function public.km_requests_today(text) to anon, authenticated;

-- الإدارة تشيل طلب
create or replace function public.km_admin_hide_request(p_token text, p_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n int := 0;
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  update public.requests set status = 'hidden' where id = p_id;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.km_admin_hide_request(text, text) from public;
grant execute on function public.km_admin_hide_request(text, text) to anon, authenticated;

notify pgrst, 'reload schema';


-- ============================================================
--  التحقق — لازم تشوف «تم ✅» وكل الأرقام دي مظبوطة
--  عمود device = 1 · ad_posts = 1 · requests = 1 · الدوال = 6 · التريجرات = 2
-- ============================================================
select
  'تم ✅' as "النتيجة",
  (select count(*) from information_schema.columns
     where table_schema='public' and table_name='ads' and column_name='device')      as "عمود device في ads (1)",
  (select count(*) from information_schema.tables
     where table_schema='public' and table_name='ad_posts')                          as "جدول ad_posts (1)",
  (select count(*) from information_schema.tables
     where table_schema='public' and table_name='requests')                          as "جدول requests (1)",
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public' and p.proname in
       ('km_delete_my_ad','km_log_ad_post','km_ads_today',
        'km_log_request_post','km_requests_today','km_admin_hide_request'))          as "الدوال (6)",
  (select count(*) from pg_trigger where tgname in ('ads_log_post','requests_log_post')) as "التريجرات (2)",
  (select count(*) from information_schema.columns
     where table_schema='public' and table_name='ad_posts' and column_name='kind')   as "عمود kind (1)";
