# Gasto Buster — UI/UX Guidelines

> Project-specific design and UX rules for Gasto Buster. Based on the actual codebase (React 18, Vite 6, Tailwind v4, Capacitor 8). This is not a Gradex document.

## A. Product identity

- **What it is:** Gasto Buster is a local-first expense-tracking application that helps users (especially students) record income/expenses, understand spending, and manage a daily allowance/budget.
- **Brand identity (actual):** dark onyx surfaces with a yellow accent. Preserve this identity.
  - Base/surfaces: `--bg-base #0a0a0b`, `--bg-surface #141416`, `--bg-elevated #1c1c1f`, `--bg-inset #0e0e10` (`src/styles/tokens.css`).
  - Onyx structure: `--onyx #1a1a1d`, `--onyx-soft #232327`, `--onyx-line #2e2e33`.
  - Text: `--gray-100 #f5f5f6` (primary), `--gray-300/500/700/900` (hierarchy/fills).
  - Accent: `--yellow #ffc300` (+ `--yellow-hi/lo/tint/glow`), text on yellow `--on-yellow #0a0a0b`.
  - Semantic: `--success #4ade80`, `--danger #ff5c5c`, `--info #6ba8ff`.
- **Tone:** clear, trustworthy, practical, low-friction. No gamified/ alarming finance visuals for normal activity.
- **Do not:** introduce a light theme, unrelated palette, or a new brand personality without explicit approval.

## B. Financial information hierarchy

Primary surfaces (actual): Header daily budget bar, Summary Cards (Net Balance / Total Income / Total Expenses), Category Chart, Transaction List, Periods/Period Summary, Export.

Rules:
- **Make key numbers scannable:** Net balance, income, expenses, today's spending vs cap, and period totals must be visible with clear labels.
- **Use meaningful formatting:** all money goes through `formatCurrency`/`formatSignedCurrency` (`src/utils/formatters.js`); use `tabular-nums` for aligned numeric values.
- **Signed values:** income shows `+`, expense shows `-` (see `TransactionList`); do not remove sign meaning.
- **Color meaning:** green/success = income/positive, red/danger = expense/negative/over cap. Yellow/accent = brand/attention (warning threshold). Never rely on color alone; pair with labels, signs, icons, or text ("over", "no cap set").
- **Hierarchy order:** balance/status first, supporting breakdown second, raw transaction detail third.
- **No invented data:** never show placeholder totals as real values; empty/zero states must be explicit.

## C. Expense and income entry

Actual flow: `Add Transaction` button (dashboard/sidebar, shortcut `N`/`+`) opens `ExpenseFormModal` (Sheet). Fields: type (expense/income toggle), title, amount, category, date, optional note. Validation via Zod + react-hook-form.

Rules:
- **Minimize friction:** keep required fields minimal (title, amount, category, date, type). Note stays optional.
- **Input ergonomics:** amount uses `inputMode="decimal"`, `step="0.01"`, min 0; date uses native date input; title/note have max lengths (80/200 per constants/schema).
- **Category integrity:** category options depend on type (expense vs income categories). When switching type, preserve entered values but reset invalid category (existing behavior).
- **Validation:** show field-level errors next to fields (`aria-describedby`, `role="alert"`), keep values on error, focusable/understandable messages. Do not clear form on failure.
- **Feedback:** successful save closes modal and updates list/summary; failures map to fields or a root error.
- **Edit/delete safety:** edit reuses same form with populated values. Delete requires inline confirmation ("Confirm"/"Cancel") before destructive action.
- **Currency display:** show currency symbol in amount field (`formatCurrencySymbol`) and use selected currency/locale consistently.

## D. Budgets and spending limits

Actual behavior: daily allowance (`settings.dailyAllowance`) with warning at 80% (`ALLOWANCE_THRESHOLDS.warning`) and exceeded at 100%; header progress bar shows spent/cap; `BudgetBanner` surfaces status.

Rules:
- **States:** `no cap set` (neutral), `under limit` (normal/success), `approaching limit` (warning, >=80%), `over limit` (danger/exceeded, >100%).
- **Clarity:** always show numeric spent/cap context when cap exists; show "no cap set" when not configured.
- **Tone:** warning is informative, not alarming. Over-limit is clear but not punitive/shaming.
- **Visibility:** do not hide overage behind color-only cues; include text like `(+₱X over)`.
- **Settings:** budget/allowance changes happen in Settings; keep copy precise about what the cap means (daily allowance).

## E. Transaction lists

Actual: `TransactionList` supports search, category filter, sort (newest/highest), CSV export (dashboard), inline edit/delete, empty/no-match states.

Rules:
- **Row readability:** title primary, category + friendly date secondary; amount right-aligned and tabular.
- **Meaningful icons/actions:** icon-only actions must have `aria-label`s (edit/delete already do). Keep touch targets >= 44px.
- **Deletion:** two-step inline confirm; never delete on single accidental tap.
- **Empty states:** distinguish "No transactions yet" from "No matches found" and give appropriate guidance.
- **Long content:** truncate long titles/descriptions; preserve layout on small screens.
- **Filters/sort:** controls must have labels (`aria-label`/visible). Keep result count visible (`N of M`).
- **Mobile:** rows stack/align without horizontal page scroll; actions remain reachable.

## F. Charts and analytics

Actual: lazy-loaded `CategoryChart` (Recharts) with skeleton fallback; period views provide summaries/comparisons.

Rules:
- **Readable labels/legends:** ensure category names and values are legible in dark theme; do not rely on color alone.
- **Honest data:** charts reflect real stored transactions only. No fake trends/placeholders presented as data.
- **Empty states:** when no category data exists, show a clear empty state (not a broken chart).
- **Responsive:** charts must resize within container (no overflow); use skeleton/reserved space to avoid layout jump.
- **Accessible alternatives:** provide text summary/table/list context where possible (transaction list/category totals already support this).
- **Calculated summaries:** label derived values (totals, net balance, averages) clearly as summaries.

## G. Responsive and mobile-first behavior

Actual: `PageShell` provides desktop sidebar + mobile drawer; Sheet modals are full-screen on small screens; safe-area insets used; Android back button handled in `App.jsx`.

Rules:
- **Breakpoints:** design mobile-first; verify 390px, tablet, and desktop. Sidebar collapses to drawer < lg.
- **Touch targets:** minimum practical 44x44px for icon buttons/controls (existing buttons/icons mostly comply).
- **Safe areas:** respect `env(safe-area-inset-*)` for top/bottom bars and PWA/Android.
- **Overlays:** use `Sheet` for dialogs; trap focus, lock scroll, restore focus, Escape to close. Drawer behaves similarly.
- **Keyboard/Android:** do not break Android back-button expectations (close top dialog/drawer first). Handle on-screen keyboard without hiding critical actions.
- **Overflow:** no horizontal page scroll; long text truncates/wraps safely.

## H. Accessibility

Baseline (actual): semantic landmarks (`header`, `main`, `aside`, `nav`), `focus-ring` style, skip/labels in places, dialog roles, `aria-*` on form fields, progressbar for budget.

Rules:
- **Semantics first:** real buttons/links/inputs/labels; no clickable divs.
- **Keyboard:** all interactive controls reachable/operable; visible `:focus-visible` ring (`--yellow` outline + glow). Never remove focus outlines.
- **Dialogs/drawers:** focus trap, initial focus, Escape close, focus restore to trigger (existing hooks/primitives).
- **Forms:** labels for every input; errors associated via `aria-describedby`; invalid fields marked.
- **Contrast:** maintain WCAG AA contrast for text/UI boundaries in the dark theme (verify token pairs when changing).
- **Names:** icon-only controls need accessible names. Decorative icons `aria-hidden="true"`.
- **Charts:** do not convey meaning by color only; provide textual values/context.
- **Motion:** respect `prefers-reduced-motion` (PageShell already gates motion).

## I. Interaction states

Every relevant component must define:
- **Loading:** skeletons/placeholders (chart skeleton exists); avoid layout shift.
- **Empty:** first-use and no-results states are distinct where applicable.
- **Success:** clear confirmation of saved/updated/exported action.
- **Error:** actionable, non-blaming, no raw technical codes for users.
- **Disabled:** visible and explained by context (e.g., export disabled when no data).
- **Validation:** inline, field-specific.
- **Confirmation/cancel:** destructive actions require confirmation; cancel always available.
- **Offline/local:** app is local-first; do not imply cloud sync. Export/share failures must be clear.

## J. Trust and privacy

- **Local-first:** data lives locally (storage/export). Do not add copy implying remote account/sync unless real.
- **No misleading finance UI:** totals/calculations must match real data; labels must match what is computed.
- **Currency clarity:** always format with selected currency/locale; avoid ambiguous plain numbers.
- **Export honesty:** export/share feedback must distinguish success, cancellation, and failure (existing pattern).
- **Destructive clarity:** reset-all-data uses two-step confirmation; keep it obvious and reversible only where actually possible.
- **No fabricated data:** never use fake transactions to make charts/lists look populated.

## K. Design consistency

- **Tokens first:** use `src/styles/tokens.css` and semantic Tailwind theme mappings from `src/index.css`. No hardcoded hex in components unless adding a token with justification.
- **Spacing:** use fluid tokens (`--space-*`, `--gutter`, `--section-gap`, `--stack-gap`) and existing layout primitives (`PageShell`, `Stack`, `Grid`, `Card` padding props).
- **Typography:** use existing scale/classes and `tabular-nums` for money; avoid arbitrary font sizes outside the system.
- **Radii/shadows:** use tokenized radii/shadows (`--r-*`, shadow tokens / Tailwind semantic shadows).
- **Components:** prefer existing primitives (`Button` variants/sizes, `Input`/`FIELD_CLASSES`, `Sheet`, `Chip`, `Card`).
- **Icons:** Lucide icons, decorative icons hidden from SR.
- **Copy:** short, specific, finance-clear. Buttons name actions ("Add Transaction", "Confirm reset?").
- **Changes:** inspect actual source before documenting or changing token/component behavior; update this doc when the design system intentionally changes.