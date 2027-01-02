-- ============================================================
--  KM Online — حذف الإدارة بيسجّل نفسه في «النشاط»
--
--  Supabase → SQL Editor → New query → الصق الكل → Run
--  آمن لو اتشغّل أكتر من مرة (create or replace بس، مش بيمسح حاجة).
--
--  إيه اللي بيتغير؟
--  الدالة km_admin_delete بقت بتسجّل سطر «حذف إعلان» في ad_edits
--  (بنفس الشكل اللي km_delete_my_ad بيسجّل بيه) قبل ما تمسح الإعلان.
--  يعني أي حذف من لوحة الإدارة هيبان في تاب «النشاط» — والصف بيتسجّل
--  بحالة approved فمش هيطلع كطلب مستني موافقة.
--
--  نفس الاسم ونفس التوقيع ونفس اللي بترجّعه — الواجهة مش محتاجة أي تعديل.
-- ============================================================

create or replace function public.km_admin_delete(p_token text, p_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  a public.ads;
  n int := 0;
  v_id text := trim(coalesce(p_id, ''));
begin
  if not public.km_admin_ok(p_token) then return false; end if;
  if v_id = '' then return false; end if;

  select * into a from public.ads s where s.id = v_id;
  if not found then return false; end if;

  -- سجل للإدارة (مش بيمنع الحذف — بيسجله بس)
  insert into public.ad_edits (id, ad_id, payload, status, decided_at)
  values (
    'del:' || a.id || ':' || (extract(epoch from now()) * 1000)::bigint,
    a.id,
    jsonb_build_object(
      'action', 'delete',
      'by', 'admin',
      'title', coalesce(a.title, ''),
      'seller_name', coalesce(a.seller_name, '')
    ),
    'approved',
    now()
  )
  on conflict (id) do nothing;

  delete from public.ads s where s.id = v_id;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

revoke all on function public.km_admin_delete(text, text) from public;
grant execute on function public.km_admin_delete(text, text) to anon, authenticated;

-- تحديث كاش الـAPI
notify pgrst, 'reload schema';

-- تحقق: المفروض ترجع 1
select (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'km_admin_delete') as "دالة حذف الإدارة (1)";
