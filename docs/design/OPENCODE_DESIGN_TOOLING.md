# Gasto Buster — OpenCode Design Tooling Inventory

## Scope

This document records the UI/UX design workflow tooling installed/configured for the Gasto Buster repository in this setup phase. No application source code was modified.

## Installed skills (project-local)

| Skill | Exact installed path | Upstream source | Pinned commit | License | Main responsibility |
|---|---|---|---|---|---|
| `designing-frontend-interfaces` | `.opencode/skills/designing-frontend-interfaces/` | `https://github.com/osmontero/opencode-skills` (`skills/designing-frontend-interfaces`) | `3478280631435fcb9e2d85c5f053f8e8e64364b8` | Apache-2.0 text preserved at `.opencode/skills/designing-frontend-interfaces/LICENSE.txt` (frontmatter declares `Complete terms in LICENSE.txt`) | Visual craft: design brief/tokens, hierarchy, typography, spacing, color, layout, component states, anti-slop, responsive polish. |
| `designing-user-experience` | `.opencode/skills/designing-user-experience/` | `https://github.com/osmontero/opencode-skills` (`skills/designing-user-experience`) | `3478280631435fcb9e2d85c5f053f8e8e64364b8` | Upstream repo MIT license preserved at `.opencode/UPSTREAM_OPENCODE_SKILLS_LICENSE` (no per-skill LICENSE file in upstream) | UX behavior: flows, state matrix, forms/validation, tables, copy, feedback/latency, destructive actions, touch/mobile. |
| `building-accessible-interfaces` | `.opencode/skills/building-accessible-interfaces/` | `https://github.com/osmontero/opencode-skills` (`skills/building-accessible-interfaces`) | `3478280631435fcb9e2d85c5f053f8e8e64364b8` | Upstream repo MIT license preserved at `.opencode/UPSTREAM_OPENCODE_SKILLS_LICENSE` (no per-skill LICENSE file in upstream) | Accessibility: semantics, keyboard/focus, names/ARIA, contrast, forms, live regions, motion/targets, verification. |
| `reviewing-interface-quality` | `.opencode/skills/reviewing-interface-quality/` | `https://github.com/osmontero/opencode-skills` (`skills/reviewing-interface-quality`) | `3478280631435fcb9e2d85c5f053f8e8e64364b8` | Upstream repo MIT license preserved at `.opencode/UPSTREAM_OPENCODE_SKILLS_LICENSE` (no per-skill LICENSE file in upstream) | Evidence-based UI audit rubric: screenshots/states, consistency, a11y, UX states, severity-graded findings. |

## Supporting files preserved

- `designing-frontend-interfaces/references/`: `aesthetic-directions.md`, `app-styles.md`, `color-and-theme.md`, `layout-and-composition.md`, `motion.md`, `typography.md`.
- `designing-user-experience/references/`: `app-ui-numbers.md`, `flow-patterns.md`.
- Root upstream license copy: `.opencode/UPSTREAM_OPENCODE_SKILLS_LICENSE` (MIT, Osmany Montero, from pinned commit).

## Supporting agent

| Agent | Path | Mode | Permission policy | Responsibility |
|---|---|---|---|---|
| `interface-reviewer` | `.opencode/agents/interface-reviewer.md` | `subagent` (read-only) | `permission.edit: deny`, `permission.bash: deny`; instructions also prohibit file mutation, destructive Git, commits/pushes, and unverified runtime claims | Independent Gasto Buster UI/UX audit with evidence, severity, confidence, and concrete recommendations; no implementation. |

## Project instruction / design files

| File | Purpose |
|---|---|
| `AGENTS.md` | Project-level OpenCode instructions: Gasto Buster identity, mandatory skill activation, design-first workflow, approval gates, functionality/Git safety rules. |
| `docs/design/UI_UX.md` | Gasto Buster-specific UI/UX design system and product rules (finance hierarchy, forms, budgets, lists, charts, responsive, a11y, trust/privacy, consistency). |
| `docs/design/references/README.md` | Rules for storing real (non-fabricated) design reference captures. |
| `docs/design/OPENCODE_DESIGN_TOOLING.md` | This inventory. |

## Discovery / compatibility notes

- OpenCode project skills are discoverable from `.opencode/skills/<skill-name>/SKILL.md`.
- Each installed skill contains valid YAML frontmatter (`name`, `description`) and its `SKILL.md`.
- The same four skill names are also visible in the current OpenCode runtime available-skills list, confirming name/metadata compatibility.
- Agent uses OpenCode markdown agent frontmatter (`description`, `mode`, `permission`) consistent with local agent configuration style.

## Manual setup required

- None required for skill/agent/doc discovery in this repo.
- Optional: add real approved screenshots to `docs/design/references/` before future visual redesign phases.
- Optional: if the team wants the agent globally available, copy `.opencode/agents/interface-reviewer.md` to the user OpenCode agents config (not done here).

## Not installed / not claimed

- No Gradex-local skill copies were used (Gradex workspace not found in accessible paths).
- No unverified third-party skill sources were used.
- No external archives or install scripts were executed. Files were fetched directly from the pinned upstream commit raw paths for verification/preservation.