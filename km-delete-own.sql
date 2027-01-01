-- ============================================================
--  KM Online — حذف العضو لإعلانه بنفسه (فوري، من غير موافقة)
--
--  بيشتغل مرة واحدة بس، وآمن لو اتشغّل أكتر من مرة.
--  الخطوات: Supabase → SQL Editor → New query → الصق الكل → Run
--
--  اللي بيعمله:
--   ١) بيضيف عمود device على جدول ads (عشان نعرف مين صاحب الإعلان)
--   ٢) بيمنع الحذف/التعديل المباشر على الجدول من المتصفح
--   ٣) بيعمل دالة km_delete_my_ad اللي بتتحقق من الملكية على السيرفر
--   ٤) بيسجّل كل حذف في ad_edits (بحالة approved) عشان الإدارة تشوفه
-- ============================================================

-- ---------- ١) عمود صاحب الإعلان ----------
alter table public.ads add column if not exists device text;
create index if not exists ads_device_idx on public.ads (device);

-- ---------- ٢) مفيش حذف أو تعديل مباشر من المتصفح ----------
revoke delete on public.ads from anon, authenticated;
revoke update on public.ads from anon, authenticated;
revoke delete on public.ads from public;
revoke update on public.ads from public;

-- ---------- ٣) حذف إعلان العضو نفسه ----------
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
      'action', 'delete',
      'by', 'owner',
      'device', d,
      'title', a.title,
      'price', a.price,
      'category', a.category,
      'city', a.city,
      'seller_name', a.seller_name,
      'phone', a.phone
    ),
    'approved'
  )
  on conflict (id) do nothing;

  return true;
end $$;

revoke all on function public.km_delete_my_ad(text, text) from public;
grant execute on function public.km_delete_my_ad(text, text) to anon, authenticated;

-- تحديث كاش الـAPI
notify pgrst, 'reload schema';
