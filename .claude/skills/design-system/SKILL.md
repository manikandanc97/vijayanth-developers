---
name: design-system
description: Vijayanth Developers visual design rules. Use before building or restyling any page, section, layout, or UI component in this repo, or when choosing colors, typography, spacing, buttons, cards, forms, focus, or motion.
---

# Vijayanth Developers design system

Read `docs/DESIGN_SYSTEM.md` before writing UI. Token values live in `src/app/globals.css`; primitives live in `src/components/ui/`. Content rules are in `AGENTS.md`.

## Non-negotiables

- **Tokens only.** Use semantic classes (`bg-background`, `bg-primary`, `text-muted-foreground`, `border-border-strong`, `bg-electric`). Never raw hex or `--forest-*`/`--sand-*`/`--electric-*` in components.
- **Type via `type-*` utilities** (`type-display`, `type-h1`…`type-h4`, `type-lead`, `type-body`, `type-small`, `type-meta`). Pick the heading level for semantics, the utility for appearance. Do not use `text-3xl`-style sizes for headings.
- **Layout via** `page-container` / `page-container-wide` / `page-container-narrow`, `py-section`, `px-gutter`, `gap-gutter`, `max-w-measure`.
- **Electric Purple is rare**: focus ring, active state, and at most one `variant="electric"` button per view.
- **Forest sections**: add `dark` class to a section to invert it; don't hand-pick inverted colors.
- **Reuse primitives**: `Button`/`buttonVariants`, `TextLink`, `Badge`, `FilterPill`, `Card*`, `Input`, `Textarea`, `Label`, `FieldHint`, `FieldError`. Add new primitives to `src/components/ui/` in the same style (cva + `cn` from `@/lib/utils`, `data-slot`).
- **Reuse shared blocks**: `PageShell`, `PageBanner`, `PageIntro`, `SectionHeading`, `EmptyState`, `FaqList`, `ContactSection`, `JsonLd` (`src/components/layout/`, `src/components/shared/`). The Homepage and About page are the approved visual references.
- **No arbitrary values when a token exists** (durations, easing, header height, spacing, radii). Add a token in `globals.css` instead of a one-off `duration-[…]`.
- **Content stays out of components**: text, labels, images, and links come in as props from `src/lib/content.ts` queries (see `docs/ARCHITECTURE.md`).

## Avoid

Gradients, glows, raw hex values, new font families or a parallel type scale, animation libraries, scroll hijacking, per-frame React state for motion, hidden-by-default content that depends on JS to appear, and `→` characters in button labels (use the Lucide icon).

## Before finishing UI work

1. Keyboard focus visible on every control; icon-only buttons have `aria-label`.
2. Works at 320px and with `prefers-reduced-motion: reduce`.
3. Any new color pair meets WCAG AA (4.5:1 text, 3:1 UI); add it to the contrast table in `docs/DESIGN_SYSTEM.md`.
4. Run `npm run lint`, `npx tsc --noEmit`, `npm run build`.
