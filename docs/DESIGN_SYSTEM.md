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
| `--electric-100` | `#EFE7FC` | Soft accent background for selection and badges |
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

### Electric Purple usage

Electric Purple is a restrained luxury accent, targeted at roughly 5% of visible UI color. Use semantic `electric` tokens only; never duplicate the palette hex values in components.

- Header: active navigation underline on the light navbar only. Transparent hero navigation keeps white indicators.
- About Us: section eyebrow and value icons.
- Our Expertise: Upcoming badge and active carousel indicator.
- Our Developments: active slide number and secondary-link hover.
- Why Vijayanth: feature icons only; icon backgrounds remain Sand Beige.
- Methodology: step numbers only; cards and step icons remain unchanged.
- Gallery: image hover and selected-image borders/tints.
- Google Reviews: enabled carousel-control hover only. Google logo colors and rating stars remain unchanged.
- Focus: `electric-600` on light surfaces and the lighter `electric-300` token on `.dark` or `.focus-on-dark` forest/photographic surfaces.

Do not use Electric Purple for primary CTAs, gradients, neon effects, large surfaces, the hero, statistics, contact banner, footer, Google branding, or rating stars. Primary CTA buttons remain Forest Green.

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
| `rounded-button` / `rounded-full` | `9999px` | Buttons, filter pills |
| `rounded-input` / `rounded-lg` | `12px` | Form inputs and textareas |
| `rounded-image` / `rounded-lg` | `12px` | Standard inline & card images |
| `rounded-card` / `rounded-xl` | `16px` | Cards, dialogs |
| `rounded-hero` / `rounded-2xl` | `24px` | Hero media containers |
| `rounded-badge` / `rounded-full` | `999px` | Pill badges, circular icon buttons |

**Borders**: 1px. `border-border` (`#CEC6B4`) for dividers and card edges; `border-outline-forest` (`#416650`) for secondary outlined buttons; `border-input` for form fields.

**Shadows**: Default surfaces are flat. Use `shadow-md` (`0 14px 30px -10px rgb(22 38 28 / 0.28)`) for floating stat/trust cards over imagery and `shadow-lg` for popovers and dialogs.

## 6. Components (`src/components/ui/`, `src/components/shared/`, `src/features/`)

**Reuse before building.** Inner pages are composed from `PageShell` → `PageBanner` → `PageIntro` → page sections. Listing filters use `FilterPill` inside a `role="group"` with an `aria-label`; empty listings use `EmptyState`; section titles use `SectionHeading`; FAQs use `FaqList` (service pages keep their approved `ServiceFaq` layout). Genuinely different editorial layouts stay as their own feature sections; do not add a generic "render any section" component.

### Brand logos & site header

The approved logo assets are structured content under `settings.logos`; components must not duplicate their paths or add a separate wordmark.

| Variant | Asset | Surface and placement |
| --- | --- | --- |
| Transparent gold | `public/logo/Vijayan D B.png` | Transparent homepage hero navbar and Forest Green footer |
| Circular green | `public/logo/Vijayan D G.webp` | Solid Light Ivory navbar, light inner-page navbars, and the light mobile navigation panel |

Both source files contain alpha transparency. The gold artwork occupies `(201,273)–(1299,1204)` within its 1500×1500 canvas, so it receives a uniform `1.25` scale inside the stable 52px mobile / 72px desktop logo slot. This compensates for transparent source padding without stretching, cropping, recoloring, or changing the navbar geometry. Both navbar variants are preloaded and layered inside one labelled home link; only the active image is visible.

The homepage header starts transparent with light navigation text. Crossing 72px scroll depth starts a 200ms upward `translateY`/opacity exit; while off-canvas, the header changes to the existing solid Light Ivory treatment and green logo, then enters downward over 400ms. The shared `--ease-reveal` curve (`cubic-bezier(0.22, 1, 0.36, 1)`) applies to both phases. It remains solid until scroll returns to 24px or less, creating hysteresis around the activation point. Non-home routes initialize directly in the solid treatment.

The transition runs only on threshold crossings, initializes from restored scroll position, cancels and redirects cleanly after rapid reversals, and becomes immediate under `prefers-reduced-motion`. It is deferred while the mobile menu is open or focus is within the header so navigation state and keyboard focus are not interrupted. The fixed header dimensions, sticky behavior, anchor offsets, links, and CTA controls remain unchanged.

### Buttons — `button.tsx`

| Variant | Use |
| --- | --- |
| `default` | Primary action on light backgrounds: Forest Green (`#1F4430`), Light Ivory (`#FAF6EE`) text, Deep Forest Green (`#113724`) hover; trailing arrows translate 4px. |
| `outline` | Secondary action on light backgrounds: Forest Green border and text, filling Forest Green with contrasting text on hover. |
| `inverse` | Primary action on dark backgrounds (hero, dark banners): Sand Beige (`#EEE5D3`) with Forest Green (`#1F4430`) text, Light Ivory hover. |
| `inverse-outline` | Secondary action on dark backgrounds: transparent with Sand Beige (`#EEE5D3`) border and Light Ivory (`#FAF6EE`) text. |
| `secondary` | Sand Beige low-emphasis action. |
| `electric` | Restrained non-primary status/action accent (`#6A2BE0` / hover `#5600CA`); never a primary marketing CTA. |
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

`<SectionHeading id eyebrow heading lead align placeholder placeholderLabel eyebrowClassName revealVariant revealOrder />` renders optional `PlaceholderTag`, optional `eyebrow` (`type-label`), `h2` (`type-h2`), and optional `lead` (`type-lead`). Use `eyebrowClassName` only for section-specific semantic color treatment; use `revealVariant` to opt into the section's directional motion rather than repeating a universal heading effect.

## 7. Interaction, focus & motion

- **Focus**: Every focusable element shows a 2px `outline-ring` with 2px offset on `:focus-visible` (inputs use 0 offset). Light surfaces use Electric Purple (`electric-600`); `.dark` forest surfaces and dark photographic surfaces marked `.focus-on-dark` use the lighter contrasting `electric-300` without changing their other theme tokens.
- **Motion tokens**: `--duration-fast` (`180ms`) for non-hover state feedback, `--duration-base` (`240ms`) and `--duration-interaction` (`300ms`) for hover interactions, and `--duration-slow` (`500ms`) for non-hover transitions. Navigation chrome uses `--duration-nav` (`400ms`), `--duration-nav-exit` (`200ms`) and `--duration-link` (`280ms`); the fixed header height is `--header-height` (`72px`) / `--header-height-lg` (`88px`), which `PageShell` uses to offset inner pages. Scroll motion uses `--duration-reveal` (`760ms`), `--duration-reveal-media` (`800ms`), `--duration-image-reveal` (`800ms`), `--duration-count` (`850ms`), `--motion-stagger` (`90ms`), and `--motion-distance` (`22px`). The shared luxury ease is `--ease-reveal: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Reduced motion**: `prefers-reduced-motion: reduce` collapses animations and transitions to `0.01ms` and disables smooth scrolling globally.
- **Scroll reveals** (`globals.css` → "Motion system", `src/lib/motion.ts`, `src/components/motion/reveal-observer.tsx`): one page-level `IntersectionObserver` uses a `0 0 -10% 0` root margin and adaptive `15%`, `20%`, or `25%` target visibility. Exceptionally tall targets cap the ratio at 80% of their maximum reachable intersection so they cannot become permanently pending. Text/card targets (`data-reveal`) and independent image targets (`data-image-reveal`) animate once and are immediately unobserved. Resize, `pageshow`, hash navigation, and the initial restored viewport receive geometry checks without scroll-frame React updates.
- **Hero entrance**: `.motion-hero-title` uses a bottom-up editorial mask; `.motion-hero-rise` staggers supporting content; `.motion-hero-cinematic` provides the active image's 900ms settle without changing layout or carousel behavior.

### Reusable scroll-motion variants

Use `data-reveal` with `revealIndex(n)` rather than component-local observers or scroll listeners:

| Variant | Use |
| --- | --- |
| `data-reveal=""` | Standard opacity + rise for quiet supporting UI only. Do not use it as a universal section-heading effect. |
| `data-reveal="left"` / `"right"` | Editorial directional entrances for split-layout copy and sequential features. |
| `data-reveal="stat"` | Opacity-only support for one-time statistic count-up. |
| `data-reveal="subtle"` | Minimal 16px fade-up for contact banners, footer groups, and quiet supporting UI. |
| `data-image-reveal` | Visible-by-default image entrance: scale `1.03` to `1` over `800ms`. No opacity, visibility, clip-path, or wrapper concealment. |
| `data-reveal="coverflow"` | Right-side translate and `0.985` scale entrance on the expertise carousel wrapper; no scroll-related opacity. |
| `data-reveal="project-deck"` | Sequentially animates `.motion-project-card` with CSS longhand transforms, preserving each card's carousel-owned `transform`; no scroll-related opacity. |
| `data-reveal="gallery"` | Opacity entrance for empty gallery placeholders only; real image tiles use `data-image-reveal`. |
| `data-reveal="review"` | Restrained horizontal card entrance without opacity, so profile images remain visible. |
| `data-reveal="contact"` | Staggered copy only; its image uses `data-image-reveal`. |
| `data-reveal="footer"` | Opacity only. |
| `data-reveal="line-x"` / `"line-y"` | Connector-line drawing only. |

- Scroll-reveal durations stay between 600–800ms, translations between 16–24px, and stagger intervals between 80–100ms. The separate hero cinematic settle may run for `900ms`.
- Mobile uses 620–680ms, 16px translation, and 80ms stagger; spatial complexity and parallax are removed.
- Numeric statistics use `data-count-to` inside an observed reveal. Keep the final formatted value in the server-rendered text and keep suffixes such as `+` outside the animated span.
- `data-image-reveal` keeps wrappers and images visible at every lifecycle stage. Before entry the image is scaled to `1.03`; entry animates it to `1` using `800ms cubic-bezier(0.22, 1, 0.36, 1)`. Reduced motion renders it immediately at `1`. The observer also removes stale inline `opacity`, `visibility`, and `clip-path` values without touching Next.js Image positioning or dimensions.
- Restrained Why Vijayanth image parallax uses `data-parallax` and `.motion-parallax`, is capped at 10px, runs only on desktop with hover/fine-pointer input and without reduced motion, and is coordinated by the existing `RevealObserver` requestAnimationFrame loop.
- Inner pages must render exactly one `<RevealObserver />` after their content. Never create per-section observers, duplicate animation initialization, scroll hijacking, pinned sections, or custom smooth-scroll behavior.
- Observe logical content groups, cards, and media individually. Never put a reveal target on an entire long section or trigger below-fold groups from the section's top boundary. Content is visible by default; `.motion-armed` is added only after registration and is removed on cleanup.
- Put reveal motion on stable outer wrappers when a child already owns `transform` for hover, dragging, coverflow, or stacked-card positioning. Reveal animations use `animation-fill-mode: backwards` and return control to component interaction styles after completion.

### Homepage editorial sequence

| Section | Motion treatment |
| --- | --- |
| Hero | Masked headline, staggered supporting copy, cinematic active-image settle and crossfade. |
| About | Visible image scale settle, opposing copy directions, and staggered vision/value entrances. |
| Statistics | One-time count-up with final server-rendered values as the fallback. |
| Expertise | Left-column reveal and transform-isolated coverflow entrance. |
| Developments | Left editorial copy followed by sequential stacked cards. |
| Why Vijayanth | Desktop-only subtle image parallax and sequential feature entrances. |
| Methodology | Sequential cards with connector-line progression. |
| Gallery | Staggered, always-visible `1.03` to `1` image settles. |
| Reviews | Subtle horizontal card stagger. |
| Contact | Visible image scale settle and staggered text/actions. |
| Footer | Minimal opacity transition. |

### Hover interaction standards

- Hover effects run only inside `(hover: hover) and (pointer: fine)` behavior, either through Tailwind hover variants or the shared interaction utilities in `globals.css`.
- Hover motion lasts 200–400ms and uses smooth ease-out timing. Animate only `color`, `background-color`, `border-color`, `box-shadow`, `opacity`, `scale`, `translate`, or `transform` as needed; never use `transition-all`.
- Primary buttons darken to Deep Forest Green; outline buttons fill Forest Green; trailing arrows move at most 4px.
- `.link-inline` uses an animated 1px underline reveal. Arrow links move at most 4px.
- `.interaction-image-group` with `.interaction-image-zoom` provides a maximum `1.03` image-only zoom, keeping carousel/card transforms isolated.
- `.interaction-card-lift` lifts cards by at most 3px with `shadow-sm`; `.interaction-card-shadow` adds only `shadow-sm` without movement.
- `.interaction-carousel-control` uses Electric Purple hover states on light surfaces only and excludes disabled controls. Dark-surface controls retain their contrasting local treatment.
- `.interaction-expand-icon`, `.interaction-icon-color`, and `.interaction-icon-northeast` provide restrained icon reveal, color, and directional movement without hiding essential content.
- Keyboard focus remains independent of hover. Reduced-motion mode suppresses zoom, lift, and directional movement while preserving immediate color and visibility feedback.

## 8. Content separation

Components in `ui/`, `layout/`, `sections/` receive text, images, and links via props. Editable copy comes from `src/lib/data/content.ts` (typed by `src/types/content.ts`).

## 9. Checklist for new UI

1. Uses semantic tokens (`bg-primary`, `bg-electric`, `text-muted-foreground`), never raw hex values.
2. Uses `type-*` utilities for typography; `page-container` (`1280px`) and `py-section` for layout.
3. Uses standardized radii (`rounded-button`, `rounded-card`, `rounded-image`, `rounded-hero`, `rounded-badge`).
4. Keyboard reachable, visible focus, icon-only controls labelled, images have meaningful `alt`.
5. Works at 320px and with `prefers-reduced-motion: reduce`.
6. Content comes from `src/lib/data/content.ts`; placeholder content shows `PlaceholderTag`.
