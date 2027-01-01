-- ============================================================
--  KM Online — الملف الثاني (كمّل بعد km-final.sql)
--
--  Supabase → SQL Editor → New query → الصق الكل → Run
--  شغّله مرة واحدة. آمن لو اتشغّل أكتر من مرة (مش بيمسح ولا بيضاعف حاجة).
--
--  فيه تلات أقسام:
--    ١) «تم البيع»: الإعلان يتعلّم متباع، يفضل ظاهر ٢٤ ساعة وبعدها يختفي
--    ٢) دعوات الأعضاء: مين جاب مين متسجل على السيرفر
--    ٣) تاب «النشاط» في الإدارة: آخر الانضمامات والإعلانات والطلبات والحذف
--
--  مابيلمسش أي إعلان ولا عضو موجود، ومابيغيّرش العدّاد اليومي.
--  في الآخر سطر تحقق بيرجّع «تم ✅» وكل الأرقام — لو أي رقم غلط يبقى حاجة ماشتغلتش.
-- ============================================================


-- ============================================================
--  قسم ١: «تم البيع»
-- ============================================================

-- عمود «اتباع امتى» (فاضي = لسه معروض للبيع)
alter table public.ads add column if not exists sold_at timestamptz;
create index if not exists ads_sold_at_idx on public.ads (sold_at);

-- ١-أ) تعليم الإعلان «تم البيع» — صاحب الجهاز بس
-- بيرجع true لو الإعلان بقى متباع (أو كان متباع خلاص)،
-- و false لو الإعلان مش موجود أو مش بتاع الجهاز ده.
create or replace function public.km_mark_sold(p_id text, p_device text)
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

  -- الملكية: الإعلان لازم يكون متسجل بنفس الجهاز (زي الحذف الفوري)
  if coalesce(a.device, '') = '' or a.device <> d then
    return false;
  end if;

  -- متعلّم خلاص: مابنعيدش تصفير العدّاد ولا بنغيّر الوقت
  if a.sold_at is not null then
    return true;
  end if;

  update public.ads
     set sold_at = now()
   where id = a.id and device = d and sold_at is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.km_mark_sold(text, text) from public;
grant execute on function public.km_mark_sold(text, text) to anon, authenticated;

-- ١-ب) ترجيع الإعلان (يلغي «تم البيع»)
create or replace function public.km_unsold(p_id text, p_device text)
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

  if coalesce(a.device, '') = '' or a.device <> d then
    return false;
  end if;

  if a.sold_at is null then
    return true;   -- مش متعلّم خلاص، مفيش حاجة نعملها
  end if;

  update public.ads
     set sold_at = null
   where id = a.id and device = d and sold_at is not null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.km_unsold(text, text) from public;
grant execute on function public.km_unsold(text, text) to anon, authenticated;


-- ============================================================
--  قسم ٢: دعوات الأعضاء — «مين جاب مين»
--  الأعمدة دي موجودة من سكربت الأعضاء، وبنضيفها تاني بشكل آمن
--  لو السكربت ده اتشغّل على قاعدة ناقصة.
-- ============================================================
alter table public.members add column if not exists invited_by text;
alter table public.members add column if not exists joined_at  timestamptz not null default now();
alter table public.members add column if not exists name       text;

create index if not exists members_invited_by_idx on public.members (invited_by);
create index if not exists members_joined_at_idx  on public.members (joined_at desc);

-- الانضمامات القديمة اللي اتسجلت من غير كود بتفضل «انضم من غير لينك»، وده الصح.


-- ============================================================
--  قسم ٣: تاب «النشاط» في لوحة الإدارة
--  كل حدث شكله: kind + at + title + name + ref
--    join    = عضو جديد (ref = اللي جابه، أو فاضي)
--    ad      = إعلان جديد
--    request = طلب جديد
--    delete  = حذف إعلان
-- ============================================================
create or replace function public.km_activity(p_token text, p_limit integer default 200)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  lim int := least(greatest(coalesce(p_limit, 200), 1), 500);
begin
  if not public.km_admin_ok(p_token) then return '[]'::jsonb; end if;

  return coalesce((
    select jsonb_agg(t.x)
    from (
      /* انضمام عضو جديد + مين جابه */
      select m.joined_at as ev_at,
             jsonb_build_object(
               'kind',  'join',
               'at',    m.joined_at,
               'name',  coalesce(nullif(trim(coalesce(m.name, '')), ''), ''),
               'device', coalesce(m.device, ''),
               'ref',   coalesce(nullif(trim(coalesce(r.name, '')), ''), ''),
               'ref_device', coalesce(m.invited_by, '')
             ) as x
        from public.members m
        left join public.members r on r.device = m.invited_by

      union all

      /* إعلان جديد */
      select a.created_at as ev_at,
             jsonb_build_object(
               'kind',  'ad',
               'at',    a.created_at,
               'title', coalesce(a.title, ''),
               'name',  coalesce(a.seller_name, '')
             ) as x
        from public.ads a

      union all

      /* طلب جديد في «مطلوب» */
      select q.created_at as ev_at,
             jsonb_build_object(
               'kind',  'request',
               'at',    q.created_at,
               'title', coalesce(q.title, ''),
               'name',  coalesce(q.person_name, '')
             ) as x
        from public.requests q

      union all

      /* حذف إعلان (فوري من صاحبه أو بموافقة الإدارة) */
      select e.created_at as ev_at,
             jsonb_build_object(
               'kind',  'delete',
               'at',    e.created_at,
               'title', coalesce(e.payload->>'title', ''),
               'name',  coalesce(e.payload->>'seller_name', '')
             ) as x
        from public.ad_edits e
       where e.payload->>'action' = 'delete'

       order by ev_at desc
       limit lim
    ) t
  ), '[]'::jsonb);
end $$;

revoke all on function public.km_activity(text, integer) from public;
grant execute on function public.km_activity(text, integer) to anon, authenticated;


-- عشان الـAPI يشوف العمود والدوال الجديدة على طول
notify pgrst, 'reload schema';


-- ============================================================
--  التحقق — لازم تشوف «تم ✅» وكل الأرقام دي مظبوطة
--  عمود sold_at = 1 · دالتين البيع = 2 · فهرس sold_at = 1
--  عمود invited_by = 1 · دالة النشاط = 1
--  (إعلانات متعلّمة وأعضاء جايين من لينك = أرقام حقيقية، مش شرط تبقى صفر)
-- ============================================================
select
  'تم ✅' as "النتيجة",
  (select count(*) from information_schema.columns
     where table_schema='public' and table_name='ads' and column_name='sold_at')           as "عمود sold_at (1)",
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public' and p.proname in ('km_mark_sold','km_unsold'))               as "دالتين البيع (2)",
  (select count(*) from pg_indexes
     where schemaname='public' and indexname='ads_sold_at_idx')                            as "فهرس sold_at (1)",
  (select count(*) from information_schema.columns
     where table_schema='public' and table_name='members' and column_name='invited_by')    as "عمود invited_by (1)",
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public' and p.proname = 'km_activity')                               as "دالة النشاط (1)",
  (select count(*) from public.ads where sold_at is not null)                              as "إعلانات متعلّمة «تم البيع»",
  (select count(*) from public.members where invited_by is not null)                       as "أعضاء جايين من لينك";
