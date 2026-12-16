# Design System

> **Status**: Migrated to approved Stitch **Soft Architectural Luxury** design system (`docs/STITCH_IMPLEMENTATION.md`).
> **Source of truth for values**: `src/app/globals.css`. This document explains how to use them.

## 1. Direction

Soft Architectural Luxury: warm Light Ivory and Sand Beige grounds, anchored by Forest Green and Deep Green surfaces, paired with editorial serif headings and crisp geometric radii.

- **Editorial hierarchy.** `Cormorant Garamond` headlines (including italic emphasis spans) set an architectural tone, balanced by `Inter` UI copy, uppercase tracked eyebrows (`12px`, `tracking-[0.1em]`), and tabular numerals.
- **Restraint over decoration.** Photography of the built work and generous whitespace carry the visual weight.
- **Forest Green (`#1F4430`) as primary action color.** Primary buttons on light surfaces use Forest Green (`#1F4430`) with Light Ivory (`#FAF6EE`) text and Deep Forest Green (`#113724`) hover; primary buttons on dark surfaces (including the hero) use Sand Beige (`#EEE5D3`) with Forest Green text.
- **Electric Purple (`#6A2BE0`) as restrained accent & focus indicator.** Reserved for accessible keyboard focus outlines (`outline-ring`) and subtle restrained accents (such as status badges or selection tint), not primary CTAs.
- **Consistent architectural radii.** `12px` on buttons, inputs, and standard images; `16px` on cards; `24px` on hero media; `999px` pill radius on badges and circular icon buttons.

## 2. Color

### Brand palette & scales (raw values — do not use directly in components)

| Token | Hex | Use |
| --- | --- | --- |
| `--forest-950` | `#0F1C14` | Deepest forest surface |
| `--forest-900` | `#16261C` | **Deep Green** — body ink, hero & footer dark background |
| `--forest-800` | `#1F4430` | **Forest Green** — primary brand color, stats & trust surfaces |
| `--forest-700` | `#113724` | Primary hover |
| `--forest-600` | `#416650` | `outline-forest` — secondary outline borders |
| `--forest-200` / `100` | `#C6D4C8` / `#E2EAE2` | Tints |
| `--sand-50` | `#FAF6EE` | **Light Ivory** — page background, text on forest |
| `--sand-100` | `#F4EEE2` | Muted surface |
| `--sand-tint` | `#E6E2DA` | Subtle sand tint |
| `--sand-200` | `#EEE5D3` | **Sand Beige** — banded sections, secondary buttons |
| `--sand-300` | `#CEC6B4` | Hairline borders |
| `--sand-500` | `#8E8270` | Control borders (meets 3:1) |
| `--sand-700` | `#414843` | Muted secondary text |
| `--electric-700` | `#5600CA` | Restrained accent hover |
| `--electric-600` | `#6A2BE0` | **Electric Purple** — restrained accent, accessible focus ring |
| `--electric-300` | `#B39DFF` | Restrained accent & focus ring on forest surfaces |
| `--electric-100` | `#ECE6FF` | Selection, subtle accent fill |
| `--danger-600` | `#B3261E` | Errors |

### Semantic tokens (use these via Tailwind)

| Tailwind class | Light (ivory/sand) | Forest (`.dark`) | Role |
| --- | --- | --- | --- |
| `bg-background` / `text-foreground` | sand-50 / forest-900 | forest-900 / sand-100 | Page |
| `bg-surface-sunken` | sand-200 | forest-950 | Banded section, sunken card |
| `bg-surface-raised`, `bg-card` | `#FFFDF9` | forest-800 | Cards, inputs, popovers |
| `bg-primary` / `text-primary-foreground` | forest-800 / sand-50 | sand-200 / forest-800 | Primary action / forest band |
| `hover:bg-primary-hover` | `#113724` | sand-50 | Primary hover |
| `bg-secondary` | sand-200 | forest-700 | Low-emphasis action / band |
| `text-muted-foreground` | `#414843` | `#A9B5AA` | Secondary text, metadata |
| `bg-accent` | sand-200 | forest-700 | Hover/selected background (shadcn neutral surface) |
| `bg-electric` / `text-electric` | `#6A2BE0` | `#B39DFF` | Restrained brand accent (badges, highlights) |
| `hover:bg-electric-hover` | `#5600CA` | `#C9BAFF` | Restrained accent hover |
| `bg-electric-subtle` | electric-100 | purple 16% | Accent tint, selection |
| `border-border` | `#CEC6B4` | sand 14% | Decorative hairlines |
| `border-outline-forest` | `#416650` | sand-200 | Secondary outlined button borders |
| `border-border-strong`, `border-input` | sand-500 | sand 42% | Control and input borders |
| `outline-ring` | electric-600 | electric-300 | Focus |
| `text-link` / `hover:text-link-hover` | forest-800 / `#113724` | sand-100 / sand-50 | Inline links |
| `text-destructive` | danger-600 | `#FF9A8F` | Errors |

> Note: shadcn's `accent` token remains the neutral hover background for outline/ghost controls; the Electric Purple brand accent is **`electric`**.

### Verified contrast (WCAG 2.1)

| Pair | Ratio | Passes |
| --- | --- | --- |
| forest-900 (`#16261C`) on sand-50 (`#FAF6EE`) | 14.67 | AAA |
| forest-800 (`#1F4430`) on sand-50 (`#FAF6EE`) | 10.11 | AAA |
| sand-50 (`#FAF6EE`) on forest-800 (`#1F4430`) | 10.11 | AAA |
| `#414843` on sand-50 (`#FAF6EE`) | ~8.7 | AAA |
| `#414843` on sand-200 (`#EEE5D3`) | ~7.5 | AAA |
| forest-800 (`#1F4430`) on sand-200 (`#EEE5D3`) | ~8.77 | AAA |
| electric-600 (`#6A2BE0`) on sand-50 (`#FAF6EE`) | 6.42 | AA |
| white on electric-600 (`#6A2BE0`) | 6.92 | AA |
| `#416650` (`outline-forest`) on sand-50 (`#FAF6EE`) | ~6.3 | AA |
| electric-300 on forest-900 | 6.91 | AA |
| sand-100 on forest-900 | 13.21 | AAA |
| `#A9B5AA` on forest-900 | 7.44 | AAA |
| danger-600 on sand-50 | 6.06 | AA |

### Theming sections

`.dark` is the **forest** theme, not an OS dark mode. Apply it to any element to invert that subtree (`<section className="dark bg-background">`). Every semantic token and every primitive adapts automatically.

## 3. Typography

**Families**:
- **Headings (`--font-heading`)**: `Cormorant Garamond` (variable Google Font via `next/font/google`, normal + italic), loaded in `src/app/layout.tsx` as `--font-cormorant`.
- **Body & UI (`--font-sans`)**: `Inter` (variable Google Font via `next/font/google`), loaded in `src/app/layout.tsx` as `--font-inter`.

Both fonts are self-hosted by Next.js at build time with zero runtime external font requests.

| Utility | Size (mobile → desktop) | Family / Weight | Line height | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| `type-display` | `40px → 76px` | Cormorant Garamond / 600 | 1.06 | -0.02em | Hero display headline |
| `type-h1` | `34px → 56px` | Cormorant Garamond / 600 | 1.10 | -0.02em | Section headings |
| `type-h2` | `30px → 44px` | Cormorant Garamond / 600 | 1.16 | -0.015em | Secondary section headings |
| `type-h3` | `24px → 32px` | Cormorant Garamond / 600 | 1.18 | -0.015em | Project titles, subsections |
| `type-stat` | `40px → 64px` | Cormorant Garamond / 600, tabular nums | 1.05 | -0.02em | Statistics |
| `type-card-title` | `20px → 24px` | Inter / 600 | 1.30 | -0.01em | Service card titles |
| `type-h4` | `18px → 20px` | Inter / 600 | 1.40 | -0.005em | Feature & card titles |
| `type-lead` | `17px → 18px` | Inter / 400 | 1.55 | — | Intro paragraph |
| `type-body` | `16px` | Inter / 400 | 1.625 | — | Body descriptions (default on `<body>`) |
| `type-nav` | `14px` | Inter / 500 | 1.00 | — | Header & mobile navigation |
| `type-button` | `14px` | Inter / 500 | 1.00 | — | Button labels |
| `type-footer` | `14px` | Inter / 400 | 1.55 | — | Footer copy & links |
| `type-small` | `13px` | Inter / 400 | 1.54 | — | Hints, captions |
| `type-label` | `12px` | Inter / 500, uppercase | 1.33 | 0.10em | Eyebrow labels, pill badges |
| `type-meta` | `13px` | Inter / 500, tabular nums | 1.40 | 0.01em | Location, year, area |

- `h1`–`h6` receive matching styles by default via zero-specificity `:where()`, so any `type-*` utility overrides them cleanly.
- Utilities are named `type-*` (not `text-*`) so `cn()` never strips them when merged with a `text-{color}` class.
- Paragraphs and blockquotes cap at `68ch` (`--container-measure`); use `max-w-none` when a `<p>` must span a layout column.

## 4. Layout and spacing

**Fluid tokens**

| Token / class | Value | Use |
| --- | --- | --- |
| `px-gutter`, `gap-gutter` | `clamp(1.5rem, 0.75rem + 2.5vw, 3.75rem)` (24px → 60px) | Page side padding, grid gaps |
| `py-section` | `clamp(4rem, 2.5rem + 4vw, 6rem)` (64px → 96px) | Vertical padding of a top-level section |
| `py-section-sm` | `clamp(2.5rem, 1.75rem + 2vw, 3.5rem)` | Compact sections, stats band |

**Containers**

| Class | Max width | Use |
| --- | --- | --- |
| `page-container` | `80rem` (`1280px`) | Default shared page content container |
| `page-container-wide` | `90rem` (`1440px`) | Full-bleed grids, galleries |
| `page-container-narrow` | `46rem` (`736px`) | Forms, articles |
| `max-w-measure` | `68ch` | Running text |

## 5. Shape and elevation

| Token | Value | Use |
| --- | --- | --- |
| `rounded-button` / `rounded-lg` | `12px` | Buttons |
| `rounded-input` / `rounded-lg` | `12px` | Form inputs and textareas |
| `rounded-image` / `rounded-lg` | `12px` | Standard inline & card images |
| `rounded-card` / `rounded-xl` | `16px` | Cards, dialogs |
| `rounded-hero` / `rounded-2xl` | `24px` | Hero media containers |
| `rounded-badge` / `rounded-full` | `999px` | Pill badges, circular icon buttons |

**Borders**: 1px. `border-border` (`#CEC6B4`) for dividers and card edges; `border-outline-forest` (`#416650`) for secondary outlined buttons; `border-input` for form fields.

**Shadows**: Default surfaces are flat. Use `shadow-md` (`0 14px 30px -10px rgb(22 38 28 / 0.28)`) for floating stat/trust cards over imagery and `shadow-lg` for popovers and dialogs.

## 6. Components (`src/components/ui/` & `src/components/sections/`)

### Buttons — `button.tsx`

| Variant | Use |
| --- | --- |
| `default` | Primary action on light backgrounds: Forest Green (`#1F4430`), Light Ivory (`#FAF6EE`) text, Deep Forest Green (`#113724`) hover. |
| `outline` | Secondary action on light backgrounds: Forest Green border and text. |
| `inverse` | Primary action on dark backgrounds (hero, dark banners): Sand Beige (`#EEE5D3`) with Forest Green (`#1F4430`) text, Light Ivory hover. |
| `inverse-outline` | Secondary action on dark backgrounds: transparent with Sand Beige (`#EEE5D3`) border and Light Ivory (`#FAF6EE`) text. |
| `secondary` | Sand Beige low-emphasis action. |
| `electric` | Restrained Electric Purple accent (`#6A2BE0` / hover `#5600CA`). |
| `ghost` | Navigation toggles, icon actions. |
| `destructive` | Irreversible admin actions only. |
| `link` | Inline text action styled as a link. |

Sizes: `default` (`min-h-12 h-12 px-5`, 48px height), `lg` (`min-h-12 h-13 px-7`), `sm` (`h-10 px-4`), `xs` (`h-8 px-2.5`), `icon` (`size-11 rounded-full`, 44px circular icon button for carousel prev/next and social links), `icon-lg` (`size-12 rounded-full`).

### Links — `text-link.tsx`

`<TextLink href>` renders `next/link` for internal paths and `<a>` for `http`, `mailto`, `tel`. Pass `withArrow` to render a consistent Lucide `ArrowRight` icon with subtle hover translation. `newTab` adds `target="_blank"`, `rel`, and screen-reader text.

### Badges & Placeholder Tags — `badge.tsx`, `placeholder-tag.tsx`

- `<Badge variant="secondary|default|outline|electric|status">` renders a `999px` pill badge (`rounded-badge`) with `type-label` (`12px` uppercase tracked).
- `<PlaceholderTag show={item.placeholder}>` renders a dashed-outline pill tag for non-final content.

### Cards — `card.tsx`

`Card` (`rounded-card`, `16px`), `CardHeader`, `CardTitle` (`as="h2|h3|h4"`, default `h3`), `CardDescription`, `CardContent`, `CardFooter`.
Variants: `default` (raised + border), `sunken` (sand band, no border), `elevated` (floating over imagery with `shadow-md`).

### Forms — `input.tsx`, `textarea.tsx`, `label.tsx`

- `Input` (`h-12`, 48px height) and `Textarea` (`min-h-32`) share `fieldClassName` (`rounded-input` 12px radius, `border-input`, Electric Purple focus outline, red border when `aria-invalid`).
- `Label` always sits visibly above its control; `FieldHint` and `FieldError` sit below and connect via `aria-describedby`.

### Section Heading — `section-heading.tsx`

`<SectionHeading id eyebrow heading lead align placeholder placeholderLabel />` renders optional `PlaceholderTag`, optional `eyebrow` (`type-label`), `h2` (`type-h2`), and optional `lead` (`type-lead`).

## 7. Interaction, focus & motion

- **Focus**: Every focusable element shows a 2px `outline-ring` (Electric Purple) with 2px offset on `:focus-visible` (inputs use 0 offset).
- **Motion tokens**: `--duration-fast` (`180ms`), `--duration-base` (`240ms`), `--duration-slow` (`500ms`); `--ease-standard` (`cubic-bezier(0.2, 0, 0, 1)`), `--ease-reveal` (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Reduced motion**: `prefers-reduced-motion: reduce` collapses animations and transitions to `0.01ms` and disables smooth scrolling globally.
- **Scroll reveals** (`globals.css` → "Motion system", `src/lib/motion.ts`, `src/components/motion/reveal-observer.tsx`): add `data-reveal` (`""` fade + rise, `"media"` fade + image settle, `"line-x"`/`"line-y"` connector draw) and optionally `style={revealIndex(n)}` for stagger. Tokens: `--duration-reveal` 600ms (500ms mobile), `--duration-reveal-media` 650ms, `--motion-stagger` 80ms (60ms mobile; override per group, e.g. `[--motion-stagger:100ms]`), `--motion-distance` 16px (12px mobile). Each element animates once. Content is hidden only while `<html>` has `.motion-armed` (head script; skipped for reduced motion, removed after 4s if the observer never starts), so no-JS and failed hydration stay fully visible. Reveals use `animation-fill-mode: backwards`, so they never override hover transforms.
- **Hero entrance**: `.motion-hero-title` (headline moves only, never transparent, so LCP is not delayed) and `.motion-hero-rise` for supporting copy, CTAs, and controls; pure CSS on first paint.

## 8. Content separation

Components in `ui/`, `layout/`, `sections/` receive text, images, and links via props. Editable copy comes from `src/lib/content.ts` (typed by `src/types/content.ts`).

## 9. Checklist for new UI

1. Uses semantic tokens (`bg-primary`, `bg-electric`, `text-muted-foreground`), never raw hex values.
2. Uses `type-*` utilities for typography; `page-container` (`1280px`) and `py-section` for layout.
3. Uses standardized radii (`rounded-button`, `rounded-card`, `rounded-image`, `rounded-hero`, `rounded-badge`).
4. Keyboard reachable, visible focus, icon-only controls labelled, images have meaningful `alt`.
5. Works at 320px and with `prefers-reduced-motion: reduce`.
6. Content comes from `src/lib/content.ts`; placeholder content shows `PlaceholderTag`.
