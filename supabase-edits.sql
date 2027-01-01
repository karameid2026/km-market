-- ============================================================
--  KM — طلبات تعديل الإعلانات (خاصية تعديل الإعلان بموافقة الإدارة)
--
--  الطريقة: افتح Supabase → SQL Editor → New query → الصق الملف
--  كله → Run.  السكربت آمن لو اتشغل أكتر من مرة.
--
--  بعد ما يتشغل: صاحب الإعلان يقدر يبعت طلب تعديل، وبيظهر في
--  لوحة الإدارة (تاب «مستنية الموافقة» → طلبات تعديل) بفرق
--  قبل/بعد، والإدارة توافق أو ترفض. الموافقة هي اللي بتطبّق
--  التعديل على الإعلان المنشور.
--
--  المفتاح السري مش محتاجه هنا — الدالة بتستخدم نفس
--  km_admin_ok الموجودة عندك.
-- ============================================================

-- ---------- 1) جدول طلبات التعديل ----------
create table if not exists public.ad_edits (
  id         text primary key,               -- 'ed:' + رقم الإعلان (طلب واحد لكل إعلان)
  ad_id      text not null,
  payload    jsonb not null default '{}'::jsonb,
  status     text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create index if not exists ad_edits_status_created_idx on public.ad_edits (status, created_at desc);
create index if not exists ad_edits_ad_idx on public.ad_edits (ad_id);

-- ---------- 2) الصلاحيات ----------
alter table public.ad_edits enable row level security;
grant select, insert on public.ad_edits to anon, authenticated;

-- أي حد يقدر يبعت طلب تعديل، بس دايمًا بحالة "مستني"
drop policy if exists ad_edits_insert on public.ad_edits;
create policy ad_edits_insert on public.ad_edits
  for insert to anon, authenticated
  with check (status = 'pending');

-- القراءة: عشان صاحب الإعلان يشوف حالة طلبه، والأدمن يشوف الطلبات
drop policy if exists ad_edits_read on public.ad_edits;
create policy ad_edits_read on public.ad_edits
  for select to anon, authenticated
  using (true);

-- التعديل والحذف: ممنوعين على anon (مفيش policy ليهم = مرفوضين)

-- ---------- 3) قرار الإدارة: موافقة (تطبيق التعديل) أو رفض ----------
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

  if p_approve then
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

-- ---------- 4) تأكيد ----------
select 'ad_edits جاهز' as "النتيجة";
