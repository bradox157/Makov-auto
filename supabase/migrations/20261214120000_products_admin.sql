-- Admin + products setup for Makov Auto

create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security; -- no policies: only the SQL editor can edit this list

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  make text not null default 'Other',
  category text not null,
  vehicle text not null default '',
  price numeric(12, 2) not null default 0,
  image text not null default '',
  badge text not null default '',
  description text not null default '',
  stock text not null default 'in_stock' check (stock in ('in_stock', 'import')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products for select to anon, authenticated using (active = true);
drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products" on public.products for select to authenticated using (public.is_admin());
drop policy if exists "Admins can add products" on public.products;
create policy "Admins can add products" on public.products for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can edit products" on public.products;
create policy "Admins can edit products" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products" on public.products for delete to authenticated using (public.is_admin());

grant select, update on public.order_requests to authenticated;
drop policy if exists "Admins can read orders" on public.order_requests;
create policy "Admins can read orders" on public.order_requests for select to authenticated using (public.is_admin());
drop policy if exists "Admins can update orders" on public.order_requests;
create policy "Admins can update orders" on public.order_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.products (name, make, category, vehicle, price, image, badge, description, stock)
select * from (values
  ('Ceramic Brake Pad Set','BMW','Braking','BMW 3 Series · F30',12800,'https://images.pexels.com/photos/6870319/pexels-photo-6870319.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','Best seller','Low-dust, high-friction pads for confident everyday stops.','in_stock'),
  ('Premium Oil Filter','Mercedes-Benz','Service parts','Mercedes C-Class · W205',4200,'https://images.pexels.com/photos/515674/pexels-photo-515674.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','Workshop pick','Clean oil flow and reliable filtration for your next service.','in_stock'),
  ('Front Control Arm','Audi','Suspension','Audi Q5 · 8R',18900,'https://images.pexels.com/photos/8986036/pexels-photo-8986036.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','New arrival','Restores tight steering feel and composed road handling.','import'),
  ('Platinum Spark Plugs','Volkswagen','Engine','VW Golf GTI · Mk7',6900,'https://images.pexels.com/photos/26871058/pexels-photo-26871058.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','Fast moving','Consistent ignition and smooth performance from cold start.','in_stock'),
  ('Rear Air Suspension Bag','Mercedes-Benz','Suspension','Mercedes E-Class · W213',26400,'https://images.pexels.com/photos/8310758/pexels-photo-8310758.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','Special order','A durable replacement built for a level, comfortable ride.','import'),
  ('Hydraulic Engine Mount','BMW','Engine','BMW X5 · F15',15300,'https://images.pexels.com/photos/12658309/pexels-photo-12658309.jpeg?auto=compress&cs=tinysrgb&h=650&w=940','OEM match','Reduce cabin vibration and bring back the factory feel.','import')
) as seed(name, make, category, vehicle, price, image, badge, description, stock)
where not exists (select 1 from public.products);
