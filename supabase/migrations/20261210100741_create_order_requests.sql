/*
# Create order requests for Makov Auto Euro Parts

1. New Tables
- `order_requests` stores customer enquiries and order requests submitted from the storefront.
- `id` is the internal unique identifier.
- `customer_name`, `phone`, and `email` identify the customer and provide contact details.
- `delivery_area` stores the Kenyan delivery location.
- `vehicle`, `parts_description`, and `items` describe the requested German vehicle parts.
- `estimated_total` stores the displayed cart estimate in Kenyan shillings when available.
- `status` tracks the request lifecycle and starts at `new`.
- `created_at` records when the request was submitted.

2. Security
- Row level security is enabled on `order_requests`.
- Anonymous visitors can submit new requests.
- Submitted order details are not readable, editable, or deletable through the public browser client.
- The authenticated role receives the same least-privilege public submission access for future operational tooling.

3. Important Notes
- This is a single-tenant storefront and does not require customer accounts.
- The browser submits a request without asking customers to manage an account.
- Order contents are stored as JSON so the catalog can grow without changing the table structure.
*/

CREATE TABLE IF NOT EXISTS public.order_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  delivery_area text NOT NULL,
  vehicle text,
  parts_description text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  estimated_total numeric(12, 2),
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_requests ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.order_requests TO anon, authenticated;

DROP POLICY IF EXISTS "Public can submit order requests" ON public.order_requests;
CREATE POLICY "Public can submit order requests"
ON public.order_requests FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Order requests are private" ON public.order_requests;
CREATE POLICY "Order requests are private"
ON public.order_requests FOR SELECT
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "Order requests cannot be changed publicly" ON public.order_requests;
CREATE POLICY "Order requests cannot be changed publicly"
ON public.order_requests FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Order requests cannot be removed publicly" ON public.order_requests;
CREATE POLICY "Order requests cannot be removed publicly"
ON public.order_requests FOR DELETE
TO anon, authenticated
USING (false);
