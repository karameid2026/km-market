-- ============================================================
--  KM — إصلاح خصوصية سريع (شغّله لو كنت شغّلت supabase-all.sql قبل التعديل ده)
--  بيقفل قراءة جدول طلبات التعديل من الموقع، ويحط مكانها دالتين.
--  آمن لو اتشغّل أكتر من مرة.
-- ============================================================
drop policy if exists ad_edits_read on public.ad_edits;
revoke select on public.ad_edits from anon, authenticated;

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

notify pgrst, 'reload schema';
select 'تم — قراءة الطلبات اتقفلت' as "النتيجة";
