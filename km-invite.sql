-- ============================================================
--  KM Online — دعوات الأعضاء + تاب «النشاط» في لوحة الإدارة
--
--  Supabase → SQL Editor → New query → الصق الكل → Run
--  آمن لو اتشغّل أكتر من مرة (مش بيمسح ولا بيضاعف أي حاجة).
--
--  بيعمل حاجتين:
--    ١) يتأكد إن «مين جاب مين» متسجل على السيرفر (عمود invited_by)
--    ٢) دالة واحدة بترجّع آخر النشاط: انضمامات + إعلانات + طلبات + حذف
--
--  مابيغيّرش أي إعلان ولا عضو موجود، ومابيمسحش أي حاجة.
-- ============================================================


-- ============================================================
--  ١) «مين جاب مين» — الأعمدة دي موجودة من سكربت الأعضاء،
--  وبنضيفها تاني بشكل آمن لو السكربت ده اتشغّل على قاعدة ناقصة.
-- ============================================================
alter table public.members add column if not exists invited_by text;
alter table public.members add column if not exists joined_at  timestamptz not null default now();
alter table public.members add column if not exists name       text;
alter table public.members add column if not exists device     text;

create index if not exists members_invited_by_idx on public.members (invited_by);
create index if not exists members_joined_at_idx  on public.members (joined_at desc);

-- كل الانضمامات القديمة اللي اتسجلت من غير كود: مفيش حاجة نعملها،
-- بتفضل «انضم من غير لينك» وده الصح.


-- ============================================================
--  ٢) تاب «النشاط» — آخر الأحداث مرتبة بالأحدث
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


-- عشان الـAPI يشوف الدالة الجديدة على طول
notify pgrst, 'reload schema';


-- ============================================================
--  التحقق — لازم تشوف «تم ✅» وكل الأرقام دي مظبوطة
--  عمود invited_by = 1 · الدالة = 1 · أعضاء مسجلين بكود = أي رقم
-- ============================================================
select
  'تم ✅' as "النتيجة",
  (select count(*) from information_schema.columns
     where table_schema='public' and table_name='members' and column_name='invited_by')   as "عمود invited_by (1)",
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public' and p.proname = 'km_activity')                              as "دالة النشاط (1)",
  (select count(*) from public.members where invited_by is not null)                      as "أعضاء جايين من لينك",
  (select count(*) from public.members)                                                   as "إجمالي الأعضاء";
