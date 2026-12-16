# Design System

> **Status**: Foundation v1 established (tokens, typography, primitives). Homepage built on it (see §11).
> **Source of truth for values**: `src/app/globals.css`. This document explains how to use them.

## 1. Direction

Premium, architectural, quiet. The site should feel like a well-made building: a calm sand ground, a dark forest structure, and one precise purple detail.

- **Restraint over decoration.** No gradients, glows, blobs, glassmorphism, or ornamental dividers. Photography of the built work carries the visual weight.
- **Structure means something.** Borders, numbering, and labels appear only when they encode information (a real sequence, a real category). Never number items that are not a sequence.
- **Purple is a signal, not a theme.** Electric Purple marks focus, the active state, and at most one emphasis action per view.
- **Crisp geometry.** Small radii (4–6px) on controls and cards; images square-cornered.
- **Copy rules.** Sentence case everywhere. No all-caps labels, no eyebrow labels above every heading, no single highlighted word inside a headline, no `→` appended to button text.

## 2. Color

### Brand scales (raw values — do not use directly in components)

| Token | Hex | Use |
| --- | --- | --- |
| `--forest-950` | `#0F1C14` | Deepest forest surface |
| `--forest-900` | `#16261C` | Ink (body text), forest section background |
| `--forest-800` | `#1F4430` | **Forest Green** — primary brand color |
| `--forest-700` | `#2A5A40` | Primary hover |
| `--forest-600` | `#3B7254` | Charts, secondary green |
| `--forest-200` / `100` | `#C6D4C8` / `#E2EAE2` | Tints |
| `--sand-50` | `#FAF6EE` | Page background |
| `--sand-100` | `#F4EEE2` | Muted surface; text on forest |
| `--sand-200` | `#EEE5D3` | **Sand Beige** — banded sections, secondary buttons |
| `--sand-300` | `#DDD2BE` | Hairline borders (decorative) |
| `--sand-500` | `#8E8270` | Control borders (meets 3:1) |
| `--sand-700` | `#5C665D` | Secondary text (green-grey) |
| `--electric-700` | `#5B21C4` | Accent hover, link hover |
| `--electric-600` | `#6A2BE0` | **Electric Purple** — accent, focus ring |
| `--electric-300` | `#B39DFF` | Accent on forest surfaces |
| `--electric-100` | `#ECE6FF` | Selection, subtle accent fill |
| `--danger-600` | `#B3261E` | Errors |

### Semantic tokens (use these via Tailwind)

| Tailwind class | Light (sand) | Forest (`.dark`) | Role |
| --- | --- | --- | --- |
| `bg-background` / `text-foreground` | sand-50 / forest-900 | forest-900 / sand-100 | Page |
| `bg-surface-sunken` | sand-200 | forest-950 | Banded section, sunken card |
| `bg-surface-raised`, `bg-card` | `#FFFDF9` | forest-800 | Cards, inputs, popovers |
| `bg-primary` / `text-primary-foreground` | forest-800 / sand-50 | sand-100 / forest-900 | Primary action |
| `hover:bg-primary-hover` | forest-700 | white | |
| `bg-secondary` | sand-200 | forest-700 | Low-emphasis action |
| `text-muted-foreground` | sand-700 | `#A9B5AA` | Secondary text, metadata |
| `bg-accent` | sand-200 | forest-700 | Hover/selected background (shadcn meaning) |
| `bg-electric` / `text-electric` | electric-600 | electric-300 | Brand accent |
| `bg-electric-subtle` | electric-100 | purple 16% | Accent tint |
| `border-border` | sand-300 | sand 14% | Decorative hairlines |
| `border-border-strong`, `border-input` | sand-500 | sand 42% | Control and outline borders |
| `outline-ring` | electric-600 | electric-300 | Focus |
| `text-link` / `hover:text-link-hover` | forest-800 / electric-700 | sand-100 / electric-300 | Inline links |
| `text-destructive` | danger-600 | `#FF9A8F` | Errors |

> Note: shadcn's `accent` is a neutral hover background. The brand accent is **`electric`**.

### Verified contrast (WCAG 2.1)

| Pair | Ratio | Passes |
| --- | --- | --- |
| forest-900 on sand-50 (body) | 14.67 | AAA |
| forest-800 on sand-50 (links, primary) | 10.11 | AAA |
| sand-50 on forest-800 (primary button text) | 10.11 | AAA |
| sand-700 on sand-50 (muted text) | 5.54 | AA |
| sand-700 on sand-200 (muted on band) | 4.78 | AA |
| electric-600 on sand-50 | 6.42 | AA |
| white on electric-600 (accent button) | 6.92 | AA |
| electric-300 on forest-900 | 6.91 | AA |
| sand-100 on forest-900 | 13.21 | AAA |
| `#A9B5AA` on forest-900 (muted on forest) | 7.44 | AAA |
| danger-600 on sand-50 | 6.06 | AA |
| sand-500 on sand-50 (control border) | 3.49 | 3:1 non-text |

Rules: body text ≥ 4.5:1, large text and UI boundaries ≥ 3:1. Never place `text-muted-foreground` below `type-small` on `bg-surface-sunken`. Do not set purple text on forest-800 (4.76 is the floor; use forest-900 behind it). Re-run the check when adding a pair.

### Theming sections

`.dark` is the **forest** theme, not an OS dark mode. Apply it to any element to invert that subtree (`<section className="dark bg-background">`). Every semantic token and every primitive adapts automatically. Do not follow `prefers-color-scheme`.

## 3. Typography

**Family**: Archivo (variable, Google Fonts via `next/font`, `wght` 100–900 + `wdth` 62–125), loaded once in `src/app/layout.tsx` as `--font-archivo`. One family; the **width axis** is the expressive device: headings run expanded (104–118%), like lettering on an architectural title block, while body copy stays at normal width. No second display face, no monospace for labels.

| Utility | Size (360px → 1440px) | Weight / width | Line height | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| `type-display` | 44 → 96px | 560 / 118% | 0.98 | -0.03em | One hero statement per page |
| `type-h1` | 36 → 68px | 560 / 115% | 1.04 | -0.025em | Page title |
| `type-h2` | 28 → 48px | 560 / 112% | 1.10 | -0.02em | Section title |
| `type-h3` | 22 → 32px | 580 / 108% | 1.20 | -0.012em | Subsection, project name |
| `type-h4` | 18 → 22px | 600 / 104% | 1.30 | -0.005em | Card title |
| `type-lead` | 18 → 22px | 400 | 1.55 | — | Intro paragraph |
| `type-body` | 16px | 400 | 1.65 | — | Body (default on `<body>`) |
| `type-small` | 14px | 400 | 1.50 | — | Hints, captions |
| `type-meta` | 13px | 500, tabular nums | 1.40 | 0.01em | Location, year, area |

- `h1`–`h6` receive the matching style by default (zero-specificity `:where()`), so any utility overrides them. Choose the heading **level** for document outline and the `type-*` utility for **appearance**.
- Utilities are named `type-*` (not `text-*`) so `cn()` never strips them when merged with a `text-{color}` class.
- Paragraphs and blockquotes cap at `68ch` (`--container-measure`); add `max-w-measure` to prose lists explicitly. Use `max-w-none` on a `<p>` that must span a layout column. Headings use `text-wrap: balance`; paragraphs use `pretty`.
- Metadata is sentence case: "Whitefield, Bengaluru · 2025" is fine as content, but do not invent "LOCATION —" labels.

## 4. Layout and spacing

**Spacing scale**: Tailwind's default 4px step (`p-4` = 16px). Prefer steps 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24.

**Fluid tokens**

| Token / class | Value | Use |
| --- | --- | --- |
| `px-gutter`, `gap-gutter` | `clamp(1.25rem, …, 2.5rem)` | Page side padding, grid gaps |
| `py-section` | `clamp(4rem, …, 8rem)` | Vertical padding of a top-level section |
| `py-section-sm` | `clamp(2.5rem, …, 4.5rem)` | Compact sections, footer |

**Containers**

| Class | Max width | Use |
| --- | --- | --- |
| `page-container` | 76rem (1216px) + gutter | Default content |
| `page-container-wide` | 90rem (1440px) + gutter | Project galleries, full grids |
| `page-container-narrow` | 46rem (736px) + gutter | Forms, articles |
| `max-w-measure` | 68ch | Running text |

**Grid**: 12 columns at `lg`, 6 at `md`, 4 (or a single stack) below. Gap `gap-gutter`. Content is left-aligned; centering is reserved for short, standalone statements.

**Breakpoints** (Tailwind defaults, mobile first): `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536. Design at 360, 768, 1280, and 1440 wide. Minimum supported width: 320px.

## 5. Shape and elevation

| Radius | Value | Use |
| --- | --- | --- |
| `rounded-sm` | 2px | Tags, small chips |
| `rounded-lg` | 4px | Buttons, inputs |
| `rounded-xl` | 6px | Cards, dialogs |
| `rounded-none` | 0 | Photography, full-bleed media |

Avoid `rounded-full` except for avatars and icon-only round buttons.

**Borders**: 1px. `border-border` for dividers and card edges; `border-border-strong` for interactive outlines.

**Shadows** (forest-tinted, low): `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`. Default surfaces are flat. Use `shadow-md` only for content floating over imagery (e.g. a card on a hero photo) and `shadow-lg` for popovers and dialogs. Never shadow every card in a grid.

## 6. Components (`src/components/ui/`)

### Buttons — `button.tsx`

| Variant | Use |
| --- | --- |
| `default` | Forest primary action. One or two per view. |
| `electric` | The single highest-intent action on a page (e.g. "Book a site visit"). Never more than one visible at a time. |
| `outline` | Secondary action beside a primary |
| `secondary` | Low-emphasis action on sand |
| `ghost` | Navigation toggles, icon actions |
| `destructive` | Irreversible admin actions only |
| `link` | Inline text action styled as a link |

Sizes: `xs` 32px, `sm` 36px, `default` 44px, `lg` 48px; `icon*` square equivalents. Public-facing touch targets use `default` or larger.
Labels are verbs that say what happens ("View project", "Send enquiry"), never "Submit" or "Click here".
For navigation use `<Link className={buttonVariants({ variant, size })}>`; do not nest a `<button>` in an `<a>`. `buttonVariants()` always merges through `cn`, so variant borders and a passed `className` override base classes. Icon-only buttons require `aria-label`.

### Links — `text-link.tsx`

`<TextLink href>` renders `next/link` for internal paths and `<a>` for `http`, `mailto`, `tel`. Underlined at rest (1px, 45% opacity), full-color underline and purple on hover. `newTab` adds `target="_blank"`, `rel`, and screen-reader text. For raw anchors in rich text, apply the `link-inline` utility.

### Cards — `card.tsx`

`Card`, `CardHeader`, `CardTitle` (`as="h2|h3|h4"`, default `h3`), `CardDescription`, `CardContent`, `CardFooter`.
Variants: `default` (raised + hairline), `sunken` (sand band, no border), `elevated` (only over imagery). Padding: `default` (24 → 32px), `compact` (20px), `none` (media cards).
`interactive` cards change border color on hover (no lift, no scale) and show the focus outline when their inner link is focused. Make the whole card clickable with a single stretched link (`after:absolute after:inset-0` on the title link), not by wrapping the card in `<a>`.

### Forms — `input.tsx`, `textarea.tsx`, `label.tsx`

- `Input` (44px), `Textarea` (min 128px, vertical resize) share `fieldClassName`: raised surface, `border-input` (3:1), purple focus outline, red border when `aria-invalid`.
- `Label` always sits visibly above its control; placeholders are examples, never labels.
- `FieldHint` and `FieldError` sit below the control and are linked with `aria-describedby`. Errors state what is wrong and how to fix it ("Enter a 10-digit phone number").
- Vertical rhythm: `gap-2` between label/control/hint, `gap-6` between fields.

### Placeholder marker — `placeholder-tag.tsx`

`<PlaceholderTag show={item.placeholder}>{settings.placeholderLabel}</PlaceholderTag>`: a dashed-outline `type-meta` tag (the drafting convention for "not final"). Every content item or image flagged `placeholder: true` must render it. Renders nothing when `show` is false.

### Typography stacking

Never pass two `type-*` utilities to one element (e.g. `CardTitle` already has `type-h4`; use a plain `<h3 className="type-h3">` instead of overriding). `cn` does not know they conflict, so both would apply.

## 7. Interaction and focus

- **Focus**: every focusable element shows a 2px `outline-ring` (Electric Purple) with 2px offset on `:focus-visible` (inputs use 0 offset). Never remove it without an equal replacement.
- **Hover**: color and border changes only. No scale, lift, or shadow growth on hover.
- **Active**: buttons shift 1px down.
- **Disabled**: 50–60% opacity, no pointer events.
- **Selection**: `electric-subtle` background.

## 8. Motion

| Token | Value | Use |
| --- | --- | --- |
| `duration-(--duration-fast)` | 120ms | Color/border feedback |
| `duration-(--duration-base)` | 200ms | Disclosure, menus |
| `duration-(--duration-slow)` | 320ms | Dialog/drawer enter |
| `ease-(--ease-standard)` | `cubic-bezier(0.2,0,0,1)` | Enter / change |
| `ease-(--ease-exit)` | `cubic-bezier(0.4,0,1,1)` | Exit |

Motion responds to a user action (opening, expanding, confirming). No scroll-triggered fade-ins on sections, no parallax, no autoplaying carousels. At most one orchestrated moment per page (e.g. the hero image settling), and only if it serves the content.
`prefers-reduced-motion: reduce` collapses all animations and transitions to ~0ms and disables smooth scrolling globally; `tw-animate-css` classes inherit this.

## 9. Content separation

Components in `ui/`, `layout/`, `sections/` receive text, images, and links via props. Editable copy comes from `src/lib/content.ts` (typed by `src/types/content.ts`). The only strings allowed inside primitives are accessibility text (e.g. "(opens in a new tab)").

## 10. Page composition (homepage reference)

| Order | Component (`src/components/…`) | Surface | Notes |
| --- | --- | --- | --- |
| Header | `layout/site-header.tsx` + `layout/desktop-nav.tsx` + `layout/mobile-nav.tsx` | Forest top bar + sticky Sand Beige (`bg-surface-sunken`) nav | Skip link; original client logo; centered nav with `Services` dropdown and Electric Purple active underline; `Enquire Now` CTA (`electric`); disclosure menu below `lg` |
| Hero | `sections/hero-section.tsx` | background | `type-display` h1, drawing in `page-container-wide`, captioned; the page's one load motion |
| About | `sections/intro-section.tsx` | background | 5/6 column split |
| Services | `sections/services-section.tsx` | `bg-surface-sunken` | Ruled rows, not cards |
| Projects | `sections/featured-projects-section.tsx` | background | Asymmetric 7/5 columns, second card offset; `Card padding="none"` |
| Approach | `sections/strengths-section.tsx` | `.dark` forest | Unnumbered principles with top rules |
| Contact | `sections/contact-section.tsx` | background, 2px forest top rule | Holds the page's only `electric` button |
| Footer | `layout/site-footer.tsx` | `.dark` `bg-surface-sunken` | |

Sections set `id={anchorId}` from content plus `scroll-mt-20` so header nav anchors land below the sticky header. `SectionHeading` renders the placeholder tag, h2, and lead.

## 11. Checklist for new UI

1. Uses semantic tokens (`bg-primary`, `text-muted-foreground`), never raw hex or brand scale vars.
2. Uses `type-*` utilities for type; `page-container*` and `py-section` for layout.
3. Purple appears only as focus, active state, or one `electric` action.
4. Keyboard reachable, visible focus, icon-only controls labelled, images have meaningful `alt`.
5. Works at 320px and with reduced motion.
6. Content comes from the content layer; placeholder content shows `PlaceholderTag`.
