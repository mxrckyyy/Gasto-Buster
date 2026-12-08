# Gasto Buster — OpenCode Project Instructions

## Project identity

- **Product:** Gasto Buster, a local-first expense-tracking web/Android app for students (and general personal use).
- **Not Gradex:** this is not a student grading application. Do not import Gradex product assumptions, flows, terminology, or visual decisions.
- **Stack (actual):** React 18 + Vite 6 + Tailwind CSS v4 (`@tailwindcss/vite`), Recharts, Zod + react-hook-form, Vitest + Testing Library, Capacitor 8 (Android `com.mxrckyyy.gastobuster`), PWA via `vite-plugin-pwa`.
- **Architecture (actual):** single-screen app shell with in-place view swap (`dashboard` ⇄ `periods`) in `src/App.jsx`; no router. Global state in `src/context/ExpenseContext.jsx`. UI primitives in `src/components/ui/`. Layout in `src/components/layout/`. Feature components in `src/components/dashboard/`, `src/components/forms/`, `src/components/period/`.
- **Design source of truth:** `src/styles/tokens.css` (tokens) + `src/index.css` (Tailwind `@theme inline` semantic mapping) + `src/constants/ui.js` (`FOCUS_RING_CLASSES`).

## Mandatory skill activation (UI/UX work)

Before designing or changing UI, consult the relevant installed project skills in `.opencode/skills/`:

- `designing-frontend-interfaces` — visual system, hierarchy, typography, spacing, color, layout, component states, responsive craft.
- `designing-user-experience` — flows, IA, forms/validation, loading/empty/error/partial states, feedback, destructive actions, mobile behavior.
- `building-accessible-interfaces` — semantics, keyboard/focus, labels/names, contrast, ARIA, live regions, motion/target-size accessibility.
- `reviewing-interface-quality` — evidence-based audit rubric (use for reviews and as the final quality gate).

Use the matching skill for focused tasks. **For substantial interface work, use all four together** (design + UX + accessibility + review). For audits, the `interface-reviewer` subagent must apply the review skill and report evidence.

## Design-first workflow (required)

1. Inspect the existing application and the actual affected files.
2. Understand the current design system (tokens, primitives, patterns, copy).
3. Identify the specific user problem and the smallest effective scope.
4. Review applicable skill instructions.
5. Propose a focused design/UX improvement with evidence and tradeoffs.
6. **Wait for approval** when the task requires an approval gate (any non-trivial UI change, behavior change, or implementation beyond the requested audit/setup).
7. Implement only the approved scope.
8. Verify functionality, accessibility, and responsive behavior.
9. Run relevant automated tests/builds.
10. Report exact changes, verification evidence, and remaining limitations.

An audit does **not** authorize implementation.

## Approval gates

Always distinguish and label the current phase:

- **Inspection/audit** — read-only evidence gathering.
- **Proposed improvements** — recommendations only; no code changes.
- **Approved implementation** — only after explicit user approval.
- **Verification** — tests/build/manual checks for the approved scope.
- **Commit/push authorization** — explicit user authorization required.

## Preserve application functionality

UI/UX work must preserve:

- Expense/income create, edit, delete, and persistence (local-first storage).
- Transaction validation and field behavior.
- Categories and category meaning.
- Budget/daily allowance behavior and calculations.
- Financial calculations, totals, net balance, and period summaries.
- Currency/locale/number/date formatting.
- CSV export behavior.
- Charts/analytics meaning and data integrity.
- Local-data behavior and privacy model (no invented cloud sync).
- Android/Capacitor behavior (status bar, back button handling, safe areas).
- Web/PWA behavior.

Do not make business-logic changes for purely visual improvements. Never invent or visually imply financial data that does not exist.

## Project UI/UX rules

- Follow `docs/design/UI_UX.md` for Gasto Buster-specific design rules.
- Reuse existing primitives/tokens before adding new ones: `Button`, `Card`, `Chip`, `Input`/`FIELD_CLASSES`, `Sheet`, `PageShell`, `Stack`, `Grid`, `FOCUS_RING_CLASSES`.
- Keep the dark onyx + yellow brand identity defined by tokens (`--bg-*`, `--onyx-*`, `--gray-*`, `--yellow*`, semantic colors). Do not introduce an unrelated visual identity.
- Maintain financial clarity: labels, signed amounts, currency context, tabular numerals, and accessible meaning (not color-only).
- Keep interactions accessible: semantic elements, visible focus, keyboard operation, focus trap/restore for overlays, labels/errors, 44px touch targets where practical.
- Respect responsive/mobile constraints: small screens, safe areas, keyboard-open forms, Android back behavior, overflow.

## Git safety (mandatory)

- Inspect Git state before and after every substantial phase (`git status --short`, branch/HEAD as needed).
- Treat all existing changes as user-owned; never revert or overwrite unrelated work.
- **Never** run: `git reset`, `git clean`, destructive `git checkout`, destructive `git restore`, `git stash`/discard operations on user work.
- **Never** use `git add .` or `git add -A`.
- **Never** commit, push, release, or deploy without explicit user authorization.
- Stage only specific files the user asked for, and only after explicit authorization.

## Verification discipline

- Run relevant tests/builds for the scope (`npm test`, `npm run build`, targeted Vitest files as appropriate).
- For UI changes, verify keyboard flow, focus visibility, mobile layout, and empty/loading/error/success states.
- Distinguish source-code findings, automated-test findings, runtime/browser findings, and unverified observations.
- Do not claim screenshot/browser verification unless it was actually performed.