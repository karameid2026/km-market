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

drop policy if exists ad_edits_read on public.ad_edits;
create policy ad_edits_read on public.ad_edits
  for select to anon, authenticated
  using (true);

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
-- بيشيل بس الزيارات التجريبية اللي اتسجلت يوم ١ يناير ٢٠٢٧ (يوم الفحص).
-- أي جهاز حقيقي هيتسجل من جديد أول ما يفتح الموقع.
delete from public.members
 where joined_at >= timestamptz '2027-01-01 00:00:00+00'
   and joined_at <  timestamptz '2027-01-02 00:00:00+00';

-- تحديث كاش الـAPI
notify pgrst, 'reload schema';

-- ---------- ٥) تأكيد ----------
select 'تم — كل حاجة جاهزة' as "النتيجة";
