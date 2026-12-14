-- Customer accounts: link orders to the signed-in customer

alter table public.order_requests
  add column if not exists user_id uuid references auth.users (id) on delete set null default auth.uid();

drop policy if exists "Public can submit order requests" on public.order_requests;
create policy "Public can submit order requests"
on public.order_requests for insert
to anon, authenticated
with check (user_id is null or user_id = auth.uid());

drop policy if exists "Customers can view their own orders" on public.order_requests;
create policy "Customers can view their own orders"
on public.order_requests for select
to authenticated
using (user_id = auth.uid());
