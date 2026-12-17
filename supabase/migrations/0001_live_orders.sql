-- DanyJ Food Market: live orders for partner stores and drivers.
-- Customers place orders; each order is split into one job per partner store. Stores
-- accept/decline and pack; "ready" offers the job to the nearest free online driver,
-- who has 60 seconds to accept before it passes to the next nearest.
--
-- Security model: every table has row-level security. Clients can only READ what is
-- theirs; every change goes through the security-definer functions below, which check
-- who is calling and that the change is allowed.

-- ---------- Tables ----------
create table public.stores (
  id text primary key,
  name text not null,
  area text not null default '',
  lat double precision not null,
  lng double precision not null,
  active boolean not null default true
);

create table public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create table public.store_staff (
  user_id uuid primary key references auth.users on delete cascade,
  store_id text not null references public.stores
);

create table public.drivers (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Driver' check (char_length(name) <= 40),
  vehicle text not null default 'Car' check (char_length(vehicle) <= 20),
  approved boolean not null default false,
  online boolean not null default false,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  seen timestamptz
);

create table public.products (
  id text primary key,
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  store_id text not null references public.stores,
  active boolean not null default true
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  free_delivery_over numeric(10, 2) not null default 60,
  delivery_fee numeric(10, 2) not null default 4.99,
  saver_fee numeric(10, 2) not null default 2.99
);
insert into public.settings default values;

create table public.orders (
  id bigint generated always as identity primary key,
  customer_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  fee numeric(10, 2) not null,
  tip numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  slot_date date not null,
  slot_time text not null,
  customer_name text not null default '',
  phone text not null default '',
  address text not null,
  safe_place text not null default '',
  notes text not null default '',
  subs text not null default 'similar' check (subs in ('similar', 'refund', 'call')),
  no_swap text[] not null default '{}'
);
create index orders_customer_idx on public.orders (customer_id);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  order_id bigint not null references public.orders on delete cascade,
  store_id text not null references public.stores,
  status text not null default 'new' check (status in ('new', 'accepted', 'ready', 'assigned', 'picked', 'delivered', 'declined')),
  items jsonb not null,
  out_items text[] not null default '{}',
  picked text[] not null default '{}',
  prep_mins int,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  ready_at timestamptz,
  picked_at timestamptz,
  delivered_at timestamptz,
  decline_reason text,
  driver_id uuid references public.drivers,
  offer_driver uuid references public.drivers,
  offer_expires timestamptz,
  tried uuid[] not null default '{}',
  last_try timestamptz,
  -- what the store and driver need to know (copied from the order)
  customer text not null default '',
  phone text not null default '',
  address text not null default '',
  slot text not null default '',
  subs text not null default 'similar',
  no_swap text[] not null default '{}',
  notes text not null default '',
  safe_place text not null default '',
  tip numeric(10, 2) not null default 0
);
create index jobs_store_idx on public.jobs (store_id, status);
create index jobs_order_idx on public.jobs (order_id);
create index jobs_driver_idx on public.jobs (driver_id);
create index jobs_offer_idx on public.jobs (offer_driver);

-- ---------- Who is calling ----------
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create function public.my_store() returns text language sql stable security definer set search_path = public as
$$ select store_id from public.store_staff where user_id = auth.uid() $$;

create function public.is_driver() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.drivers where id = auth.uid() and approved) $$;

-- ---------- Row-level security (read access) ----------
alter table public.stores enable row level security;
alter table public.admins enable row level security;
alter table public.store_staff enable row level security;
alter table public.drivers enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;
alter table public.orders enable row level security;
alter table public.jobs enable row level security;

create policy "stores readable by signed-in users" on public.stores for select to authenticated using (true);
create policy "own admin row" on public.admins for select to authenticated using (user_id = auth.uid());
create policy "own staff row" on public.store_staff for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "products are public" on public.products for select to anon, authenticated using (active);
create policy "settings are public" on public.settings for select to anon, authenticated using (true);
create policy "customers see own orders" on public.orders for select to authenticated using (customer_id = auth.uid() or public.is_admin());

-- A driver sees themself; stores and admins see approved drivers (name and position, for dispatch);
-- customers see the driver delivering one of their orders.
create policy "drivers visible where needed" on public.drivers for select to authenticated using (
  id = auth.uid() or public.is_admin()
  or (approved and public.my_store() is not null)
  or exists (select 1 from public.jobs j join public.orders o on o.id = j.order_id where j.driver_id = drivers.id and o.customer_id = auth.uid())
);

-- A store sees its own jobs; a driver sees jobs offered to or assigned to them; a customer sees jobs for their orders.
create policy "jobs visible to their store, driver and customer" on public.jobs for select to authenticated using (
  public.is_admin()
  or store_id = public.my_store()
  or driver_id = auth.uid()
  or (offer_driver = auth.uid() and status = 'ready')
  or exists (select 1 from public.orders o where o.id = jobs.order_id and o.customer_id = auth.uid())
);
-- No insert/update/delete policies: all writes go through the functions below.

-- ---------- Distance ----------
create function public.km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable as $$
  select 2 * 6371 * asin(sqrt(power(sin(radians(lat2 - lat1) / 2), 2) + cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)))
$$;

-- ---------- Dispatch (internal) ----------
-- Offer a ready job to the nearest approved, online, free driver who hasn't turned it down.
create function public.dispatch_offer(p_job uuid) returns void language plpgsql security definer set search_path = public as $$
declare j public.jobs; s public.stores; d uuid;
begin
  select * into j from public.jobs where id = p_job for update;
  if not found or j.status <> 'ready' then return; end if;
  select * into s from public.stores where id = j.store_id;
  select dr.id into d from public.drivers dr
   where dr.approved and dr.online and dr.seen > now() - interval '90 seconds' and dr.lat is not null
     and not (dr.id = any (j.tried))
     and not exists (select 1 from public.jobs b where b.driver_id = dr.id and b.status in ('assigned', 'picked'))
     and not exists (select 1 from public.jobs o where o.id <> j.id and o.offer_driver = dr.id and o.offer_expires > now() and o.status = 'ready')
   order by public.km(dr.lat, dr.lng, s.lat, s.lng)
   limit 1;
  update public.jobs set offer_driver = d, offer_expires = case when d is null then null else now() + interval '60 seconds' end, last_try = now() where id = p_job;
end $$;

-- Expire unanswered offers and retry jobs still waiting for a driver. Run every minute by pg_cron,
-- and called every few seconds by the open store and driver apps (it is cheap and idempotent).
create function public.dispatch_tick() returns void language plpgsql security definer set search_path = public as $$
declare j record;
begin
  for j in select id, offer_driver, offer_expires, last_try, tried from public.jobs where status = 'ready' loop
    if j.offer_driver is not null and j.offer_expires <= now() then
      update public.jobs set tried = array_append(tried, j.offer_driver) where id = j.id;
      perform public.dispatch_offer(j.id);
    elsif j.offer_driver is null and (j.last_try is null or j.last_try < now() - interval '15 seconds') then
      perform public.dispatch_offer(j.id);
      -- everyone nearby said no: start again from the nearest
      if (select offer_driver from public.jobs where id = j.id) is null and cardinality(j.tried) > 0 then
        update public.jobs set tried = '{}' where id = j.id;
        perform public.dispatch_offer(j.id);
      end if;
    end if;
  end loop;
end $$;

-- ---------- Customers ----------
-- Place an order. Prices, fees and store split are worked out here from the products table,
-- never trusted from the browser.
create function public.place_order(p jsonb) returns bigint language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); st public.settings; k text; q int; pr public.products;
  v_items jsonb := '{}'; sub numeric := 0; fee numeric; tip numeric; oid bigint; slot_d date; slot_t text; subs_v text; first_name text; label text;
begin
  if uid is null then raise exception 'Sign in to place an order'; end if;
  if jsonb_typeof(p->'items') <> 'object' then raise exception 'No items'; end if;
  select * into st from public.settings where id = 1;
  for k, q in select key, least(greatest((value)::text::int, 0), 99) from jsonb_each(p->'items') loop
    if q > 0 then
      select * into pr from public.products where id = k and active;
      if not found then raise exception 'Product % is not available', k; end if;
      v_items := v_items || jsonb_build_object(k, q);
      sub := sub + pr.price * q;
    end if;
  end loop;
  if v_items = '{}' then raise exception 'No items'; end if;
  if (select count(*) from jsonb_object_keys(v_items)) > 80 then raise exception 'Too many lines'; end if;
  slot_d := (p->>'slot_date')::date;
  if slot_d < current_date or slot_d > current_date + 14 then raise exception 'Pick a delivery day in the next two weeks'; end if;
  slot_t := left(coalesce(p->>'slot_time', ''), 40);
  fee := case when sub >= st.free_delivery_over then 0 when slot_t like 'Saver%' then st.saver_fee else st.delivery_fee end;
  tip := case when (p->>'tip') in ('0', '1', '2', '3') then (p->>'tip')::numeric else 0 end;
  subs_v := case when p->>'subs' in ('similar', 'refund', 'call') then p->>'subs' else 'similar' end;
  first_name := split_part(left(coalesce(p->>'customer_name', ''), 80), ' ', 1);
  label := first_name || coalesce(' ' || nullif(left(split_part(p->>'customer_name', ' ', 2), 1), '') || '.', '');
  insert into public.orders (customer_id, items, subtotal, fee, tip, total, slot_date, slot_time, customer_name, phone, address, safe_place, notes, subs, no_swap)
  values (uid, v_items, sub, fee, tip, sub + fee + tip, slot_d, slot_t, left(coalesce(p->>'customer_name', ''), 80), left(coalesce(p->>'phone', ''), 30),
          left(coalesce(p->>'address', ''), 160), left(coalesce(p->>'safe_place', ''), 60), left(coalesce(p->>'notes', ''), 200), subs_v,
          coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p->'no_swap', '[]')) x where v_items ? x), '{}'))
  returning id into oid;
  -- one job per partner store; the tip goes with the first one
  insert into public.jobs (order_id, store_id, items, customer, phone, address, slot, subs, no_swap, notes, safe_place, tip)
  select oid, g.store_id, g.items, label, o.phone, o.address, to_char(o.slot_date, 'Dy DD Mon') || ', ' || o.slot_time, o.subs,
         coalesce((select array_agg(x) from unnest(o.no_swap) x where g.items ? x), '{}'), o.notes, o.safe_place,
         case when g.rn = 1 then o.tip else 0 end
    from public.orders o,
         (select pr2.store_id, jsonb_object_agg(e.key, e.value) as items, row_number() over (order by pr2.store_id) as rn
            from jsonb_each(v_items) e join public.products pr2 on pr2.id = e.key group by pr2.store_id) g
   where o.id = oid;
  return oid;
end $$;

-- ---------- Store staff ----------
create function public.store_job(p_job uuid, p_status text) returns public.jobs language plpgsql security definer set search_path = public as $$
declare j public.jobs;
begin
  select * into j from public.jobs where id = p_job for update;
  if not found or j.store_id is distinct from public.my_store() then raise exception 'Not your order'; end if;
  if j.status <> p_status then raise exception 'This order has already moved on'; end if;
  return j;
end $$;

create function public.store_accept(p_job uuid, p_prep int, p_out text[]) returns void language plpgsql security definer set search_path = public as $$
declare j public.jobs; outs text[];
begin
  j := public.store_job(p_job, 'new');
  if p_prep not in (10, 15, 20, 30, 45) then raise exception 'Pick a prep time'; end if;
  outs := coalesce((select array_agg(x) from unnest(p_out) x where j.items ? x), '{}');
  if cardinality(outs) >= (select count(*) from jsonb_object_keys(j.items)) then raise exception 'Everything is out of stock: decline instead'; end if;
  update public.jobs set status = 'accepted', accepted_at = now(), prep_mins = p_prep, out_items = outs where id = p_job;
end $$;

create function public.store_decline(p_job uuid, p_reason text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.store_job(p_job, 'new');
  update public.jobs set status = 'declined', decline_reason = left(coalesce(p_reason, ''), 80) where id = p_job;
end $$;

create function public.store_toggle_pick(p_job uuid, p_item text) returns void language plpgsql security definer set search_path = public as $$
declare j public.jobs;
begin
  j := public.store_job(p_job, 'accepted');
  if not (j.items ? p_item) then return; end if;
  update public.jobs set picked = case when p_item = any (picked) then array_remove(picked, p_item) else array_append(picked, p_item) end where id = p_job;
end $$;

create function public.store_ready(p_job uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.store_job(p_job, 'accepted');
  update public.jobs set status = 'ready', ready_at = now(), tried = '{}' where id = p_job;
  perform public.dispatch_offer(p_job);
end $$;

-- ---------- Drivers ----------
create function public.register_driver(p_name text, p_vehicle text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into public.drivers (id, name, vehicle) values (auth.uid(), left(coalesce(nullif(trim(p_name), ''), 'Driver'), 40), left(coalesce(nullif(trim(p_vehicle), ''), 'Car'), 20))
  on conflict (id) do update set name = excluded.name, vehicle = excluded.vehicle;
end $$;

create function public.driver_update(p_online boolean, p_lat double precision, p_lng double precision) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_driver() then raise exception 'Not an approved driver'; end if;
  if p_lat is not null and (p_lat not between -90 and 90 or p_lng not between -180 and 180) then raise exception 'Bad location'; end if;
  update public.drivers set online = p_online, lat = coalesce(p_lat, lat), lng = coalesce(p_lng, lng), seen = now() where id = auth.uid();
end $$;

create function public.driver_accept(p_job uuid) returns boolean language plpgsql security definer set search_path = public as $$
declare j public.jobs;
begin
  if not public.is_driver() then raise exception 'Not an approved driver'; end if;
  select * into j from public.jobs where id = p_job for update;
  if not found or j.status <> 'ready' or j.offer_driver is distinct from auth.uid() or j.offer_expires < now() then return false; end if;
  if exists (select 1 from public.jobs b where b.driver_id = auth.uid() and b.status in ('assigned', 'picked')) then return false; end if;
  update public.jobs set status = 'assigned', driver_id = auth.uid(), offer_driver = null, offer_expires = null where id = p_job;
  return true;
end $$;

create function public.driver_decline(p_job uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.jobs set tried = array_append(tried, auth.uid()), offer_driver = null, offer_expires = null
   where id = p_job and status = 'ready' and offer_driver = auth.uid();
  if found then perform public.dispatch_offer(p_job); end if;
end $$;

create function public.driver_picked(p_job uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.jobs set status = 'picked', picked_at = now() where id = p_job and driver_id = auth.uid() and status = 'assigned';
  if not found then raise exception 'Not your delivery'; end if;
end $$;

create function public.driver_delivered(p_job uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.jobs set status = 'delivered', delivered_at = now() where id = p_job and driver_id = auth.uid() and status = 'picked';
  if not found then raise exception 'Not your delivery'; end if;
end $$;

-- ---------- Admin: link store staff and approve drivers ----------
create function public.admin_link_staff(p_email text, p_store text) returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  select id into uid from auth.users where lower(email) = lower(p_email);
  if uid is null then raise exception 'No account with that email yet'; end if;
  insert into public.store_staff (user_id, store_id) values (uid, p_store) on conflict (user_id) do update set store_id = excluded.store_id;
end $$;

create function public.admin_approve_driver(p_email text, p_approved boolean default true) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  update public.drivers set approved = p_approved where id = (select id from auth.users where lower(email) = lower(p_email));
  if not found then raise exception 'That person has not signed up in the driver app yet'; end if;
end $$;

-- ---------- Function permissions ----------
revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_admin(), public.my_store(), public.is_driver(), public.km(double precision, double precision, double precision, double precision) to authenticated;
grant execute on function public.place_order(jsonb), public.dispatch_tick(),
  public.store_accept(uuid, int, text[]), public.store_decline(uuid, text), public.store_toggle_pick(uuid, text), public.store_ready(uuid),
  public.register_driver(text, text), public.driver_update(boolean, double precision, double precision), public.driver_accept(uuid),
  public.driver_decline(uuid), public.driver_picked(uuid), public.driver_delivered(uuid),
  public.admin_link_staff(text, text), public.admin_approve_driver(text, boolean) to authenticated;
revoke execute on function public.dispatch_offer(uuid), public.store_job(uuid, text) from authenticated;

-- ---------- Live updates ----------
alter publication supabase_realtime add table public.jobs, public.drivers;

-- ---------- Background dispatch ----------
-- Every minute, even when no store or driver app is open: expire old offers, retry waiting jobs.
create extension if not exists pg_cron;
select cron.schedule('dispatch-tick', '* * * * *', 'select public.dispatch_tick()');
