---
name: haushaltsbuch-conventions
description: Use whenever reading, editing, or extending code inside Haushaltsbuch/ (the personal budget-tracking app) — before adding dependencies, data-fetching patterns, new tables, or charts. Explains the project's intentional architectural choices so they aren't accidentally reversed.
---

# Haushaltsbuch — project conventions

This skill documents the established conventions for the `Haushaltsbuch`
personal finance app so future work stays consistent with prior decisions
instead of re-litigating them. Full rationale lives in
[AGENTS.md](../../../AGENTS.md) and the product requirements in
[ANFORDERUNGEN.md](../../../ANFORDERUNGEN.md) — read those for the "why";
this file is the quick-reference "how to work here."

## Before you touch this codebase

1. Read `AGENTS.md` at the project root — it lists every deliberate
   deviation from a "default" implementation (no data-fetching library, no
   `pg_cron`, no bank sync, no signup page, donut chart over bar chart,
   etc.). Don't "fix" these without asking the user first.
2. This is a **single-user, cost-conscious personal app**. Default to the
   simplest correct implementation, not the most scalable one. No feature
   should introduce a recurring cost (bank-sync APIs, paid tiers) without
   explicit user sign-off.
3. UI language is **German**, throughout — labels, error messages, category
   names, route names.

## Data layer

- One hook per entity under `src/hooks/` (`useAccounts`, `useTransactions`,
  `useCategories`, `useBudgets`, `useRecurringTemplates`), each a plain
  `useState`/`useEffect` + `refetch()` — **no React Query, no SWR, no Zustand**.
  Add new entities the same way.
- Supabase client: `src/lib/supabaseClient.ts`, reads `VITE_SUPABASE_URL` /
  `VITE_SUPABASE_ANON_KEY` from env. Never import `@supabase/supabase-js`
  directly elsewhere.
- Every new table needs Row-Level-Security matching the existing pattern in
  `supabase/schema.sql`: `user_id uuid not null default auth.uid()` +
  `for all using (user_id = auth.uid()) with check (user_id = auth.uid())`.
  There is no other authorization layer — no `api/` functions, no server
  code. RLS is the entire security boundary.

## UI layer

- Fluent UI v9 (`@fluentui/react-components`) for every component; Fluent
  icons from `@fluentui/react-icons`. Don't introduce another component
  library or hand-rolled CSS framework.
- Charts: `@fluentui/react-charts` only (`DonutChart`, `GroupedVerticalBarChart`,
  `LineChart` already in use). Colors always come from
  `src/lib/chartColors.ts` — a validated categorical palette from this
  repo's `dataviz` skill (fixed hue order, slot 2 = green = income, slot 8 =
  red = expense). Never pick a new chart color by eye; if a new series slot
  is genuinely needed, re-run that skill's `scripts/validate_palette.js`
  before adding a hex value.
- Routes/pages: add new sections to `src/routes.ts` (path, German label,
  Fluent icon) and a matching file in `src/pages/` — don't wire routes
  ad hoc in `App.tsx`.
- Forms use Fluent `Field`/`Input`/`Dropdown`/`Dialog`. Date inputs are
  native `<input type="date">` by choice (fewer dependencies than Fluent's
  DatePicker) — keep that unless there's a concrete reason to switch.

## Lint note

`react-hooks/set-state-in-effect` is disabled in `eslint.config.js`. It
false-positives on every fetch-on-mount hook in this codebase (flags
`setState` reachable from an effect-triggered async function regardless of
the `await` boundary). This is intentional — don't re-enable it without
restructuring every data hook.

## Scope boundaries (explicitly out of scope, per user decision)

No bank-sync integration, no CSV bank import, no multi-currency, no
multi-user/sharing, no offline mode, no signup page, no device
PIN/biometric lock. If a task seems to require one of these, stop and ask
the user rather than implementing it.
