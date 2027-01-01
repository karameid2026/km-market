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
select 'تم — الفروع والعروض وعدّاد المشاهدات جاهزين' as "النتيجة";
