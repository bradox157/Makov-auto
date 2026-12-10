# Project memory

## Product intent & audience

- "Makov Auto Euro Parts": Kenya-based storefront ordering exclusive German car parts (BMW, Mercedes-Benz, Audi, Volkswagen), sourced/shipped from China.
- Flow: browse → search/filter → shortlist (cart-like drawer) → quote/order request form capturing vehicle and location details.
- Audience: Kenyan vehicle owners/mechanics needing imported German parts; trust signals matter (fitment checks, delivery timelines, nationwide Kenya shipping, China-sourcing transparency).

## Brand personality & voice

- Lively, impressive, premium-automotive; trustworthy and clear about sourcing and logistics.
- Communicates process expectations explicitly (sourcing origin, fitment verification, delivery timelines).

## Visual design & UX direction

- Light theme, explicitly no dark backgrounds; warm ivory base with cobalt blue and signal red accents.
- Crisp automotive detailing around the supplied brand mark.
- Patterns in use: search, category filtering, shortlist drawer, request/quote form with confirmation messaging.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react, `@/` path alias (per `.bolt/prompt`; no extra UI/icon packages).
- Orders stored via a table with public submission only — customer details kept private (no public reads).
- Build and type-check pass; quality-checked for lint issues (e.g., unused imports).

## Open questions & assumptions

- Pricing/currency display (KES vs quote-only) not yet defined.
- Payment method, order tracking after request submission, and admin fulfillment flow are unresolved.
- Exact delivery timeline promises and carrier details assumed illustrative, not finalized.