-- ============================================================
--  KM Online — حد ٥ إعلانات في اليوم للعضو (بتوقيت القاهرة)
--
--  بيشتغل مرة واحدة بس، وآمن لو اتشغّل أكتر من مرة.
--  الخطوات: Supabase → SQL Editor → New query → الصق الكل → Run
--
--  ليه جدول لوحده؟ عشان الحذف مايرجّعش رصيد اليوم:
--  بنسجّل كل نشر في ad_posts، والصف بيفضل موجود حتى لو الإعلان اتحذف.
-- ============================================================

create table if not exists public.ad_posts (
  id          bigserial primary key,
  ad_id       text,
  device      text not null default '',
  seller_name text,
  post_day    date not null default ((now() at time zone 'Africa/Cairo')::date),
  posted_at   timestamptz not null default now()
);

create index if not exists ad_posts_device_day_idx on public.ad_posts (device, post_day);

alter table public.ad_posts enable row level security;
revoke all on public.ad_posts from anon, authenticated;
revoke all on public.ad_posts from public;

-- ---------- تسجيل كل نشر + منع السادس ----------
create or replace function public.km_log_ad_post()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d text := coalesce(new.device, '');
  day date := (now() at time zone 'Africa/Cairo')::date;
  n int;
begin
  /* إعلان من غير جهاز (أجهزة قديمة) مابنحسبهوش هنا — العميل هو اللي بيراقب */
  if length(trim(d)) < 8 then
    return new;
  end if;

  select count(*) into n from public.ad_posts where device = d and post_day = day;
  if n >= 5 then
    raise exception 'DAILY_LIMIT: وصلت لحد ٥ إعلانات في اليوم';
  end if;

  insert into public.ad_posts (ad_id, device, seller_name, post_day)
  values (new.id, d, new.seller_name, day);

  return new;
end $$;

drop trigger if exists ads_log_post on public.ads;
create trigger ads_log_post after insert on public.ads
for each row execute function public.km_log_ad_post();

-- ---------- عدد إعلانات النهاردة لجهاز معيّن ----------
create or replace function public.km_ads_today(p_device text)
returns int
language sql
security definer
set search_path = public
as $$
  select count(*)::int
    from public.ad_posts
   where device = coalesce(trim(p_device), '')
     and post_day = (now() at time zone 'Africa/Cairo')::date;
$$;

revoke all on function public.km_ads_today(text) from public;
grant execute on function public.km_ads_today(text) to anon, authenticated;

notify pgrst, 'reload schema';
