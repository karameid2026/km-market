-- ============================================================
--  KM Online — كل قاعدة البيانات في ملف واحد
--  شغّله مرة واحدة: Supabase → SQL Editor → New query → الصق الكل → Run
--
--  آمن لو اتشغّل أكتر من مرة (مفيش أي أمر بيكسر لو النسخة موجودة).
--  بيجهّز: الإعلانات + الاشتراكات + المفتاح السري + الأعضاء
--          + تعديل/حذف الإعلانات بموافقة الإدارة
--          + الفروع والعروض + عدّاد المشاهدات
--          + نظام الدعوات (٧ أيام + ٧ أيام كل ٣ دعوات)
--
--  مفيش إعلانات تجريبية جوه الملف — الإعلانات الحقيقية بس.
-- ============================================================

-- ============================================================
--  ١) الجداول الأساسية + الإدارة
-- ============================================================

-- ============================================================
--  KM — قاعدة بيانات الإعلانات (Supabase)
--  الطريقة: افتح Supabase → SQL Editor → New query → الصق الملف
--  كله → Run.  السكربت آمن لو اتشغل أكتر من مرة.
--
--  في آخر السكربت هتلاقي صف فيه "المفتاح السري".
--  انسخه وحطه في صفحة الإدارة (admin.html) مرة واحدة على جهازك.
--  لو ضاع: شغّل  select token from public.admin_secrets;
-- ============================================================

-- ---------- 1) جدول الإعلانات ----------
create table if not exists public.ads (
  id          text primary key,
  title       text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  price       numeric not null default 0 check (price >= 0),
  category    text not null,
  city        text not null,
  area        text,
  phone       text,
  images      jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  status      text not null default 'pending' check (status in ('pending','approved','rejected')),
  featured    boolean not null default false,
  cond        text not null default 'used' check (cond in ('new','used')),
  seller_name text,
  ad_date     date not null default current_date,
  created_at  timestamptz not null default now()
);

create index if not exists ads_status_created_idx on public.ads (status, created_at desc);

-- ---------- 2) جدول الاشتراكات (بتظهر كعلامة جنب اسم البائع) ----------
create table if not exists public.seller_plans (
  name       text primary key,
  tier       text not null check (tier in ('basic','premium')),
  updated_at timestamptz not null default now()
);

-- ---------- 3) المفتاح السري للإدارة (محدش يقدر يقراه من الموقع) ----------
create table if not exists public.admin_secrets (
  id         int primary key,
  token      text not null,
  created_at timestamptz not null default now(),
  constraint admin_secrets_singleton check (id = 1)
);

insert into public.admin_secrets (id, token)
select 1, 'km_' || replace(gen_random_uuid()::text, '-', '')
where not exists (select 1 from public.admin_secrets where id = 1);

-- ---------- 4) الصلاحيات + RLS ----------
alter table public.ads enable row level security;
alter table public.seller_plans enable row level security;
alter table public.admin_secrets enable row level security;

grant select, insert on public.ads to anon, authenticated;
grant select on public.seller_plans to anon, authenticated;
revoke all on public.admin_secrets from anon, authenticated;

-- الناس تشوف الإعلانات الموافق عليها بس
drop policy if exists ads_read_approved on public.ads;
create policy ads_read_approved on public.ads
  for select to anon, authenticated
  using (status = 'approved');

-- أي حد يقدر يضيف إعلان، بس دايمًا بحالة "مستني الموافقة" ومن غير تمييز
drop policy if exists ads_insert_pending on public.ads;
create policy ads_insert_pending on public.ads
  for insert to anon, authenticated
  with check (status = 'pending' and featured = false);

-- التعديل والحذف: ممنوعين على anon (مفيش policy ليهم = مرفوضين)
drop policy if exists ads_admin_update on public.ads;
drop policy if exists ads_admin_delete on public.ads;

-- علامات الاشتراك ظاهرة للكل، والتعديل بالمفتاح السري بس
drop policy if exists plans_read on public.seller_plans;
create policy plans_read on public.seller_plans
  for select to anon, authenticated
  using (true);

-- ---------- 5) دوال الإدارة (بتشتغل بالمفتاح السري) ----------
create or replace function public.km_admin_ok(p_token text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_secrets
    where id = 1 and token = coalesce(p_token, '')
  );
$$;

create or replace function public.km_admin_list(p_token text, p_status text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  if not public.km_admin_ok(p_token) then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at desc), '[]'::jsonb)
    into r
  from public.ads a
  where p_status is null or a.status = p_status;
  return r;
end;
$$;

create or replace function public.km_admin_counts(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  if not public.km_admin_ok(p_token) then return '{}'::jsonb; end if;
  select jsonb_build_object(
    'pending',  count(*) filter (where status = 'pending'),
    'approved', count(*) filter (where status = 'approved'),
    'rejected', count(*) filter (where status = 'rejected'),
    'total',    count(*)
  ) into r from public.ads;
  return r;
end;
$$;

create or replace function public.km_admin_set(
  p_token text,
  p_id text,
  p_status text default null,
  p_featured boolean default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  if p_status is not null and p_status not in ('pending','approved','rejected') then return false; end if;
  update public.ads
     set status = coalesce(p_status, status),
         featured = coalesce(p_featured, featured)
   where id = p_id;
  return found;
end;
$$;

create or replace function public.km_admin_delete(p_token text, p_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  delete from public.ads where id = p_id;
  return found;
end;
$$;

create or replace function public.km_admin_sellers(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  if not public.km_admin_ok(p_token) then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'name', x.nm, 'ads', x.n, 'tier', coalesce(p.tier, 'free')
         ) order by x.n desc, x.nm), '[]'::jsonb)
    into r
  from (
    select coalesce(nullif(btrim(seller_name), ''), 'مستخدم KM') as nm, count(*)::int as n
    from public.ads
    group by 1
  ) x
  left join public.seller_plans p on p.name = x.nm;
  return r;
end;
$$;

create or replace function public.km_admin_set_plan(p_token text, p_name text, p_tier text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  if p_name is null or btrim(p_name) = '' then return false; end if;
  if p_tier = 'free' then
    delete from public.seller_plans where name = btrim(p_name);
    return true;
  end if;
  if p_tier not in ('basic','premium') then return false; end if;
  insert into public.seller_plans (name, tier)
  values (btrim(p_name), p_tier)
  on conflict (name) do update set tier = excluded.tier, updated_at = now();
  return true;
end;
$$;

grant execute on function public.km_admin_ok(text) to anon, authenticated;
grant execute on function public.km_admin_list(text, text) to anon, authenticated;
grant execute on function public.km_admin_counts(text) to anon, authenticated;
grant execute on function public.km_admin_set(text, text, text, boolean) to anon, authenticated;
grant execute on function public.km_admin_delete(text, text) to anon, authenticated;
grant execute on function public.km_admin_sellers(text) to anon, authenticated;
grant execute on function public.km_admin_set_plan(text, text, text) to anon, authenticated;

-- ============================================================
--  ٢) عدّاد الأعضاء
-- ============================================================

-- KM — عدّاد الأعضاء (شغّله مرة واحدة من SQL Editor في Supabase)
create table if not exists public.members (
  device     text primary key,
  joined_at  timestamptz not null default now()
);

alter table public.members enable row level security;
-- مفيش أي policy: anon ما يقدرش يقرا أو يكتب في الجدول مباشرة
revoke all on public.members from anon, authenticated;

create or replace function public.km_members_count()
returns bigint
language sql
security definer
set search_path = public
as $$ select count(*) from public.members $$;

create or replace function public.km_join(p_device text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare n bigint;
begin
  if p_device is not null and length(trim(p_device)) >= 8 then
    insert into public.members(device) values (left(trim(p_device), 64))
    on conflict (device) do nothing;
  end if;
  select count(*) into n from public.members;
  return n;
end $$;

revoke all on function public.km_members_count() from public;
revoke all on function public.km_join(text) from public;
grant execute on function public.km_members_count() to anon, authenticated;
grant execute on function public.km_join(text) to anon, authenticated;

-- تحديث كاش الـAPI بعد الإنشاء

-- ============================================================
--  ٣) تعديل/حذف الإعلانات بموافقة الإدارة
-- ============================================================

-- ============================================================
--  KM Online — سكربت واحد نهائي (شغّله مرة واحدة بس)
--
--  بيعمل ٣ حاجات:
--   ١) يفعّل خاصية «عدّل إعلانك» + «احذف إعلاني» بموافقة الإدارة
--   ٢) يشيل ٣ إعلانات فحص من الموقع
--   ٣) يرجّع عدّاد الأعضاء زي ما كان (بيشيل الزيارات التجريبية)
--
--  آمن لو اتشغل أكتر من مرة — مش بيمسح أي إعلان حقيقي.
--  الخطوات: Supabase → SQL Editor → New query → الصق الكل → Run
-- ============================================================

-- ---------- ١) جدول طلبات التعديل والحذف ----------
create table if not exists public.ad_edits (
  id         text primary key,               -- 'ed:<رقم الإعلان>:<وقت>' أو 'del:<رقم الإعلان>:<وقت>'
  ad_id      text not null,
  payload    jsonb not null default '{}'::jsonb,
  status     text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create index if not exists ad_edits_status_created_idx on public.ad_edits (status, created_at desc);
create index if not exists ad_edits_ad_idx on public.ad_edits (ad_id);

-- طلب واحد بس «مستني» لكل إعلان (بعد ما يتحسم، صاحبه يقدر يبعت تاني)
create unique index if not exists ad_edits_one_pending
  on public.ad_edits (ad_id) where status = 'pending';

alter table public.ad_edits enable row level security;
grant select, insert on public.ad_edits to anon, authenticated;

drop policy if exists ad_edits_insert on public.ad_edits;
create policy ad_edits_insert on public.ad_edits
  for insert to anon, authenticated
  with check (status = 'pending');

-- ممنوع قراءة مباشرة لجدول الطلبات: أي حد كان يقدر يقرا بيانات إعلانات
-- لسه مستنية موافقة (منها أرقام التليفونات). القراءة بقت من الدوال تحت بس.
drop policy if exists ad_edits_read on public.ad_edits;
revoke select on public.ad_edits from anon, authenticated;

-- صاحب الإعلان بس يشوف حالة طلبه (بالجهاز اللي بعته)
create or replace function public.km_my_edit(p_ad_id text, p_device text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(
    (select jsonb_build_object('status', e.status, 'payload', e.payload, 'created_at', e.created_at)
       from public.ad_edits e
      where e.ad_id = p_ad_id
        and coalesce(e.payload->>'device', '') = coalesce(p_device, '')
      order by e.created_at desc
      limit 1),
    '{}'::jsonb);
$$;

-- الإدارة: كل الطلبات المستنية (تعديل + حذف)
create or replace function public.km_admin_edits(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.km_admin_ok(p_token) then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id, 'ad_id', e.ad_id, 'payload', e.payload,
      'status', e.status, 'created_at', e.created_at
    ) order by e.created_at desc)
    from public.ad_edits e
    where e.status = 'pending'
  ), '[]'::jsonb);
end;
$$;

grant execute on function public.km_my_edit(text, text) to anon, authenticated;
grant execute on function public.km_admin_edits(text) to anon, authenticated;

-- ---------- ٢) قرار الإدارة (موافقة = تطبيق التعديل / رفض) ----------
create or replace function public.km_admin_decide_edit(p_token text, p_id text, p_approve boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare e public.ad_edits; n int := 0;
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  select * into e from public.ad_edits where id = p_id and status = 'pending';
  if not found then return false; end if;

  if p_approve and coalesce(e.payload->>'action', '') <> 'delete' then
    update public.ads set
      title       = coalesce(nullif(e.payload->>'title', ''), title),
      description = coalesce(e.payload->>'description', description),
      price       = coalesce(nullif(e.payload->>'price', '')::numeric, price),
      category    = coalesce(nullif(e.payload->>'category', ''), category),
      city        = coalesce(nullif(e.payload->>'city', ''), city),
      area        = coalesce(e.payload->>'area', area),
      cond        = coalesce(nullif(e.payload->>'cond', ''), cond),
      phone       = coalesce(e.payload->>'phone', phone),
      seller_name = coalesce(e.payload->>'seller_name', seller_name),
      images      = coalesce(e.payload->'images', images)
    where id = e.ad_id;
    get diagnostics n = row_count;
    if n = 0 then return false; end if;
  end if;

  update public.ad_edits
     set status = case when p_approve then 'approved' else 'rejected' end,
         decided_at = now()
   where id = p_id;
  return true;
end;
$$;

grant execute on function public.km_admin_decide_edit(text, text, boolean) to anon, authenticated;

-- ---------- ٣) تنضيف إعلانات الفحص (٣ إعلانات بس بالرقم) ----------
delete from public.ad_edits
 where ad_id in ('uQA1798767727014','uQAphone1','u1798767956093');

delete from public.ads
 where id in ('uQA1798767727014','uQAphone1','u1798767956093');

-- ---------- ٤) ترجيع عدّاد الأعضاء ----------
-- بيشيل أجهزة الفحص بس، بالرقم واحد واحد. مفيش حذف بالتاريخ خالص،
-- فأي حد حقيقي سجّل النهاردة مش هيتأثر.
delete from public.members
 where device in (
   'k6c65d03ec58ca2211c39367c'
 );

-- تحديث كاش الـAPI
notify pgrst, 'reload schema';

-- ---------- ٥) تأكيد ----------

-- ============================================================
--  ٤ و ٥) الفروع والعروض + عدّاد المشاهدات
-- ============================================================

-- ============================================================
--  KM Online — سكربت ٢ (الأقسام والفروع + العروض + عدّاد المشاهدات)
--
--  شغّله بعد supabase-final.sql. آمن لو اتشغل أكتر من مرة.
--  الخطوات: Supabase → SQL Editor → New query → الصق الكل → Run
-- ============================================================

-- ---------- ١) عمود الفرع + أعمدة العرض على الإعلانات ----------
alter table public.ads add column if not exists sub        text;
alter table public.ads add column if not exists is_offer   boolean not null default false;
alter table public.ads add column if not exists old_price  numeric;
alter table public.ads add column if not exists offer_end  date;

create index if not exists ads_offer_idx on public.ads (is_offer, offer_end desc);

-- الإعلانات القديمة: قسمها موجود زي ما هو، والفرع فاضي (بيبان في «كل الفروع»)
update public.ads set is_offer = false where is_offer is null;

-- ---------- ٢) عدّاد المشاهدات (على السيرفر) ----------
create table if not exists public.ad_views (
  ad_id      text primary key references public.ads(id) on delete cascade,
  views      bigint not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists ad_views_top_idx on public.ad_views (views desc);

alter table public.ad_views enable row level security;
-- محدش بيقرا أو يكتب الجدول ده مباشرة — بس من خلال الدوال تحت
revoke all on public.ad_views from anon, authenticated;

create or replace function public.km_view(p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_id is null or p_id = '' then return; end if;
  if not exists (select 1 from public.ads where id = p_id and status = 'approved') then return; end if;
  insert into public.ad_views (ad_id, views) values (p_id, 1)
  on conflict (ad_id) do update set views = public.ad_views.views + 1, updated_at = now();
end;
$$;

grant execute on function public.km_view(text) to anon, authenticated;

create or replace function public.km_top_viewed(p_limit int default 6)
returns table(id text, views bigint)
language sql
security definer
set search_path = public
as $$
  select v.ad_id as id, v.views
    from public.ad_views v
    join public.ads a on a.id = v.ad_id
   where a.status = 'approved'
   order by v.views desc, v.updated_at desc
   limit greatest(1, least(coalesce(p_limit, 6), 20));
$$;

grant execute on function public.km_top_viewed(int) to anon, authenticated;

-- ---------- ٣) موافقة الإدارة على التعديل: بقت بتشمل الفرع والعرض ----------
create or replace function public.km_admin_decide_edit(p_token text, p_id text, p_approve boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare e public.ad_edits; n int := 0;
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  select * into e from public.ad_edits where id = p_id and status = 'pending';
  if not found then return false; end if;

  if p_approve and coalesce(e.payload->>'action', '') <> 'delete' then
    update public.ads set
      title       = coalesce(nullif(e.payload->>'title', ''), title),
      description = coalesce(e.payload->>'description', description),
      price       = coalesce(nullif(e.payload->>'price', '')::numeric, price),
      category    = coalesce(nullif(e.payload->>'category', ''), category),
      sub         = coalesce(e.payload->>'sub', sub),
      is_offer    = coalesce((e.payload->>'is_offer')::boolean, is_offer),
      old_price   = coalesce(nullif(e.payload->>'old_price', '')::numeric, old_price),
      offer_end   = coalesce(nullif(e.payload->>'offer_end', '')::date, offer_end),
      city        = coalesce(nullif(e.payload->>'city', ''), city),
      area        = coalesce(e.payload->>'area', area),
      cond        = coalesce(nullif(e.payload->>'cond', ''), cond),
      phone       = coalesce(e.payload->>'phone', phone),
      seller_name = coalesce(e.payload->>'seller_name', seller_name),
      images      = coalesce(e.payload->'images', images)
    where id = e.ad_id;
    get diagnostics n = row_count;
    if n = 0 then return false; end if;
  end if;

  update public.ad_edits
     set status = case when p_approve then 'approved' else 'rejected' end,
         decided_at = now()
   where id = p_id;
  return true;
end;
$$;

grant execute on function public.km_admin_decide_edit(text, text, boolean) to anon, authenticated;

-- تحديث كاش الـAPI
notify pgrst, 'reload schema';

-- ---------- تأكيد ----------

-- ============================================================
--  ٦) نظام الدعوات: ٧ أيام مجانية + ٧ أيام كل ٣ دعوات
--     (الشهر التجريبي بيتحكم فيه من الموقع نفسه، مش من هنا)
-- ============================================================
alter table public.members add column if not exists name       text;
alter table public.members add column if not exists ref_code   text;
alter table public.members add column if not exists invited_by text;
alter table public.members add column if not exists invites    integer not null default 0;
alter table public.members add column if not exists bonus_days integer not null default 0;
alter table public.members add column if not exists plan       text not null default 'free';
alter table public.members add column if not exists plan_until timestamptz;
alter table public.members add column if not exists joined_at  timestamptz not null default now();

-- كود دعوة ثابت لكل عضو قديم + ٧ أيام من تاريخ انضمامه
update public.members set ref_code = upper(substr(md5(device), 1, 6)) where ref_code is null;
update public.members set plan_until = joined_at + interval '7 days' where plan_until is null;

create unique index if not exists members_ref_code_uidx on public.members (ref_code) where ref_code is not null;
create index if not exists members_invited_by_idx on public.members (invited_by);

-- إعدادات صغيرة على السيرفر (تاريخ إطلاق نظام الدعوات مثلاً)
create table if not exists public.km_settings (
  key   text primary key,
  value text not null
);
alter table public.km_settings enable row level security;
revoke all on public.km_settings from anon, authenticated;
insert into public.km_settings (key, value)
values ('referral_launch', current_date::text)
on conflict (key) do nothing;

create or replace function public.km_setting(p_key text)
returns text
language sql
security definer
set search_path = public
as $$ select value from public.km_settings where key = p_key $$;

grant execute on function public.km_setting(text) to anon, authenticated;

-- حالة العضو: أيام فاضلة + عدد الدعوات (كل الحساب على السيرفر)
create or replace function public.km_member_state(p_device text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare m public.members;
begin
  if p_device is null or length(trim(p_device)) < 8 then
    return jsonb_build_object('member', false);
  end if;
  select * into m from public.members where device = left(trim(p_device), 64);
  if not found then return jsonb_build_object('member', false); end if;
  -- أي عضو انضم قبل إطلاق نظام الدعوات: الـ٧ أيام بتبدأ من يوم الإطلاق
  -- عشان محدش يتفاجئ إنه مقفول من أول يوم.
  if m.joined_at < (coalesce(public.km_setting('referral_launch'), current_date::text))::timestamptz then
    m.plan_until := greatest(m.plan_until,
      (coalesce(public.km_setting('referral_launch'), current_date::text))::timestamptz + interval '7 days');
  end if;

  return jsonb_build_object(
    'member', true,
    'ref_code', m.ref_code,
    'invites', m.invites,
    'invites_left', greatest(0, 3 - (m.invites % 3)),
    'bonus_days', m.bonus_days,
    'plan', m.plan,
    'joined_at', m.joined_at,
    'plan_until', m.plan_until,
    'days_left', greatest(0, ceil(extract(epoch from (m.plan_until - now())) / 86400))::int,
    'active', m.plan_until > now(),
    'launch', public.km_setting('referral_launch')
  );
end;
$$;

-- الانضمام (بيقبل كود دعوة): العضو الجديد ياخد ٧ أيام،
-- وصاحب الكود ياخد ٧ أيام كل ما ٣ جدد ينضموا بكوده.
drop function if exists public.km_join(text);
create or replace function public.km_join(p_device text, p_ref text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  d text;
  code text;
  ref_n text;
  inv public.members;
  is_new boolean := false;
begin
  if p_device is null or length(trim(p_device)) < 8 then
    return jsonb_build_object('member', false);
  end if;
  d := left(trim(p_device), 64);
  code := upper(substr(md5(d), 1, 6));

  insert into public.members (device, ref_code, plan_until)
  values (d, code, now() + interval '7 days')
  on conflict (device) do nothing;
  is_new := found;

  ref_n := upper(nullif(trim(coalesce(p_ref, '')), ''));
  if is_new and ref_n is not null and ref_n <> code then
    select * into inv from public.members where ref_code = ref_n;
    if found then
      update public.members set invited_by = inv.device
       where device = d and invited_by is null;
      update public.members
         set invites    = invites + 1,
             bonus_days = bonus_days + case when (invites + 1) % 3 = 0 then 7 else 0 end,
             plan_until = case when (invites + 1) % 3 = 0
                               then greatest(plan_until, now()) + interval '7 days'
                               else plan_until end
       where device = inv.device;
    end if;
  end if;

  return public.km_member_state(d);
end;
$$;

-- الإدارة: قايمة الأعضاء
create or replace function public.km_admin_members(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.km_admin_ok(p_token) then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'device', m.device,
      'name', coalesce(m.name, ''),
      'joined_at', m.joined_at,
      'invites', m.invites,
      'bonus_days', m.bonus_days,
      'plan', m.plan,
      'plan_until', m.plan_until,
      'days_left', greatest(0, ceil(extract(epoch from (m.plan_until - now())) / 86400))::int,
      'active', m.plan_until > now()
    ) order by m.joined_at desc)
    from public.members m
  ), '[]'::jsonb);
end;
$$;

-- الإدارة: تحدد نوع الاشتراك والمدة لعضو
create or replace function public.km_admin_member_plan(p_token text, p_device text, p_plan text, p_days integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.km_admin_ok(p_token) then return jsonb_build_object('ok', false); end if;
  if coalesce(p_plan, '') not in ('free', 'paid') then return jsonb_build_object('ok', false); end if;
  if coalesce(p_days, 0) not in (7, 15, 30, 60, 90) then return jsonb_build_object('ok', false); end if;
  update public.members
     set plan = p_plan,
         plan_until = now() + make_interval(days => p_days)
   where device = left(trim(p_device), 64);
  if not found then return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.km_member_state(text) to anon, authenticated;
grant execute on function public.km_join(text, text) to anon, authenticated;
grant execute on function public.km_admin_members(text) to anon, authenticated;
grant execute on function public.km_admin_member_plan(text, text, text, integer) to anon, authenticated;


-- ============================================================
--  آخر خطوة: تحديث كاش الـAPI
-- ============================================================
notify pgrst, 'reload schema';

-- ============================================================
--  تنضيف اختياري (مش بيتنفذ — شيل الكومنت لو عايز)
--  صفوف أجهزة الاختبار اللي اتسجلت في members أثناء التجارب:
-- -- truncate public.members;
--  أو بالتاريخ:
-- -- delete from public.members where joined_at::date = '2027-01-01';
-- ============================================================

select 'تم — قاعدة البيانات جاهزة بالكامل' as "النتيجة";
