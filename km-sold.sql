-- ============================================================
--  KM Online — «تم البيع»
--
--  Supabase → SQL Editor → New query → الصق الكل → Run
--  آمن لو اتشغّل أكتر من مرة (مش بيمسح ولا بيضاعف أي حاجة).
--
--  بيعمل حاجتين بس:
--    ١) عمود sold_at على جدول الإعلانات — بيقول الإعلان اتباع امتى
--    ٢) دالتين: صاحب الجهاز يعلّم إعلانه «تم البيع»، ويرجّعه تاني
--
--  مابيلمسش أي إعلان موجود: كل الإعلانات القديمة بتفضل زي ما هي
--  (sold_at فاضي = لسه معروض للبيع)، والعدّاد اليومي مابيتأثرش خالص.
-- ============================================================


-- عمود «اتباع امتى»
alter table public.ads add column if not exists sold_at timestamptz;
create index if not exists ads_sold_at_idx on public.ads (sold_at);


-- ============================================================
--  ١) تعليم الإعلان «تم البيع»
--  بيرجع true لو الإعلان بقى متباع (أو كان متباع خلاص)،
--  و false لو الإعلان مش موجود أو مش بتاع الجهاز ده.
-- ============================================================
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


-- ============================================================
--  ٢) ترجيع الإعلان (يلغي «تم البيع»)
-- ============================================================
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


-- عشان الـAPI يشوف العمود والدوال الجديدة على طول
notify pgrst, 'reload schema';


-- ============================================================
--  التحقق — لازم تشوف «تم ✅» وكل الأرقام دي مظبوطة
--  عمود sold_at = 1 · الدوال = 2 · الفهرس = 1 · إعلانات متعلّمة = 0
-- ============================================================
select
  'تم ✅' as "النتيجة",
  (select count(*) from information_schema.columns
     where table_schema='public' and table_name='ads' and column_name='sold_at')      as "عمود sold_at في ads (1)",
  (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public' and p.proname in ('km_mark_sold','km_unsold'))          as "الدوال (2)",
  (select count(*) from pg_indexes
     where schemaname='public' and indexname='ads_sold_at_idx')                       as "الفهرس (1)",
  (select count(*) from public.ads where sold_at is not null)                         as "إعلانات متعلّمة «تم البيع» (0)";
