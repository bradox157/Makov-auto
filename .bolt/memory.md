# Project memory

## Product intent & audience

- "Makov Auto Euro Parts": Kenya-based storefront for exclusive German car parts (BMW, Mercedes-Benz, Audi, Volkswagen), sourced from China with fitment verification and nationwide Kenya delivery.
- Flow: browse → search/category filter → shortlist drawer → quote/order request modal capturing name, phone, delivery area, vehicle, part description; success confirmation promises response within 24 hours.
- Audience: Kenyan vehicle owners/mechanics; trust signals matter (fitment checks, 2–4 week door-to-door timelines, China-sourcing transparency, quote-within-24h).

## Brand personality & voice

- Lively, premium-automotive, editorial; trustworthy and explicit about sourcing, fitment, and logistics.
- Voice examples: "The right part, without the runaround." / "Fitment checked · Before we ship".

## Visual design & UX direction

- Light theme only — no dark page backgrounds, no purple/indigo/violet.
- Warm ivory base (#f7f5ef), white sections, cobalt blue primary, signal red accent, pale blue tints, golden yellow highlights, navy for text only.
- Typography: Manrope or DM Sans for UI; Playfair Display italic for editorial emphasis; ≤3 font weights; 8px spacing rhythm; sparing rounded corners; floating cards, hover lift/zoom, subtle micro-interactions; responsive on desktop/tablet/mobile.
- Layout: sticky header with logo (circular crop, gold border), nav (Shop parts, How it works, Why Makov, Contact), phone +254 726 900 402, "My list" shortlist button; slim cobalt announcement bar above.
- Sections: hero with floating badges + Pexels workshop/engine photography; trust ribbon; three benefit cards (first cobalt); catalog with category pills (Braking, Engine, Suspension, Service parts), search, product grid (6 seeded products with KES prices and badges), empty-search state; numbered "How it works" split layout; cobalt testimonial band; golden yellow contact callout (hello@makovauto.co.ke); navy footer.
- Interactions: right-side shortlist drawer with quantity controls, KES estimated total, empty state; quote modal with required/optional fields, loading/error states, attached shortlist items.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react, `@/` path alias (per `.bolt/prompt`; no extra UI/icon packages).
- Products and pricing are seed content: KES estimates with note "Prices are estimates before delivery" — quote-first model, no payments, no auth.
- Orders stored in Supabase table `public.order_requests` (uuid id, customer_name, phone, email, delivery_area, vehicle, parts_description, items jsonb, estimated_total, status default 'new', created_at) with RLS enabled; anonymous insert only, no public select/update/delete.
- Duplicate-project prompt exists (full recreation spec incl. exact copy, image URLs, schema); alternatively Bolt's duplicate-project feature copies structure + tables (not user data/uploads).
- Build and type-check pass; keep code split by responsibility, lint-clean.

## Open questions & assumptions

- Final pricing policy (estimates vs firm quotes) and payment method unresolved.
- Order tracking after submission and admin/fulfillment flow unresolved.
- Delivery timeline promises (2–4 weeks) and carrier details assumed illustrative.
- Logo file must be attached manually — not reproducible via prompt text.