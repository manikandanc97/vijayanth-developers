# Stitch Implementation Preparation

> **Stitch Project**: `12934508101075118705`  
> **Approved Homepage**: `node_15028316523819865011` (`1440×7954`, Desktop)  
> **Design System Preview**: `node_14540849777654533921` (`1280×2143`, Soft Architectural Luxury)  
> **Status**: Global design system migrated (`layout.tsx`, `globals.css`, `src/components/ui/*`, `section-heading.tsx`, `docs/DESIGN_SYSTEM.md`). Homepage sections and content schemas are pending next phase.

---

## 1. Approved Section Order

| # | Anchor / ID | Surface | Summary |
|---|---|---|---|
| 1 | `header#site-header` | `bg-background/95` + `backdrop-blur-sm` | Sticky header (`72px` mobile / `88px` desktop), 3-column grid (`1fr auto 1fr`), brand logo, centered 6-link nav (`Home`, `About`, `Services`, `Projects`, `Gallery`, `Contact`), `Enquire Now` CTA (`bg-accent`), mobile drawer. |
| 2 | `section#home` | `bg-foreground` (`#16261C`) | Full-bleed hero carousel (3 slides: Real Estate Development, Plotted Layouts, Upcoming Chennai Apartments), `min-h-[600px] lg:min-h-[700px]`, eyebrow, `display-xl` headline with italic secondary span, primary/secondary CTAs, prev/next circular controls + slide counter. |
| 3 | `section#about` | `bg-background` (`#FAF6EE`) | Intro narrative (`Developing land. Building tomorrow.`), `Discover Our Story` button, asymmetric split with 3 capability highlights (`Residential Land Development`, `Regional Presence`, `Future Residential Construction`) and featured image. |
| 4 | `section#stats` | `bg-primary` (`#1F4430`) | Compact Forest Green metrics band (`py-9 lg:py-11`) with key company/portfolio figures. |
| 5 | `section#services` | `bg-background` (`#FAF6EE`) | `Expertise across land and future living.` + `Explore All Services` CTA + 3 alternating/visual service cards (`Residential Construction`, `Residential Plot Development`, `Real Estate Development`), each with `16:9` imagery, conceptual badge, and `Learn More` link. |
| 6 | `section#projects` | `bg-secondary` (`#EEE5D3`) | `Discover your next destination.` + `View All Projects` CTA + interactive 3-card project deck (`Vruksha Garden` Coimbatore, `Jain Nagar` Periyakulam, `Varsha Garden`) with prev/next controls and slide counter. |
| 7 | `section#why-vijayanth` | `bg-background` (`#FAF6EE`) | `Built on trust. Designed for tomorrow.` — split layout with image + floating `bg-primary` stat/trust badge card (`rounded-project-card`, `shadow-[0_14px_30px_-10px_rgba(22,38,28,0.28)]`) and 4 pillars (`Regional Understanding`, `Thoughtful Planning`, `Transparent Approach`, `Long-Term Value`). |
| 8 | `section#process` | `bg-secondary` (`#EEE5D3`) | `From land to lasting value.` — 4-step development process (`Location & Site Study`, `Planning & Development`, `Infrastructure & Execution`, `Customer Support`) paired with site-survey imagery. |
| 9 | `section#gallery` | `bg-background` (`#FAF6EE`) | `A glimpse into our world.` + `View Full Gallery` button + 8-item responsive photo grid with interactive fullscreen lightbox modal (prev/next, counter, caption, close). |
| 10 | `section#reviews` | `bg-secondary` (`#EEE5D3`) | `Trust, built over time.` — client testimonial carousel with prev/next circular controls and `View Google Reviews` CTA. |
| 11 | `section#contact` | `bg-background` (`#FAF6EE`) | Dark forest feature banner (`Your next chapter starts here.` with `Get in Touch` + `Call Us` CTAs and background visual) + interactive enquiry form (`name`, `email`, `phone`, `service` select, `message`, validation, success/error states). |
| 12 | `footer#footer` | `bg-foreground` (`#16261C`) | Brand logo, description, `Quick Links`, `Our Developments`, `Contact Us`, subtle watermark/accent image, copyright. |

---

## 2. Extracted Design Tokens & Conflicts

### Stitch Tokens (`Soft Architectural Luxury`)
- **Colors**: `primary` `#1F4430`, `on-primary` `#FAF6EE`, `primary-hover` `#113724`, `secondary` `#EEE5D3`, `on-secondary` `#16261C`, `accent` `#6A2BE0`, `on-accent` `#FFFFFF`, `accent-hover` `#5600CA`, `background` `#FAF6EE`, `foreground` `#16261C`, `border` `#CEC6B4`, `muted` `#414843`, `outline-forest` `#416650`, `sand-tint` `#E6E2DA`.
- **Typography**: `Playfair Display` (`display`, `headline`, weight 500, italic accents) + `Raleway` (`title`, `body`, `label`, `numeric`, weights 400/500/600).
  - `display-xl`: `64px/70px` (mobile `32px/38px`), `display-lg`: `48px/54px` (mobile `30px/36px`), `headline-lg`: `36px/44px` (mobile `26px/32px`), `headline-md`: `28px/34px`, `title-lg`: `20px/28px`, `title-md`: `16px/24px`, `body-lg`: `18px/28px`, `body-md`: `15px/24px`, `body-sm`: `13px/20px`, `label-lg`: `14px/20px`, `label-sm`: `12px/16px` (`uppercase`, `tracking-[1.2px]`).
- **Radii**: `button` `12px`, `input` `12px`, `image` `12px`, `service-card` `16px`, `project-card` `16px`, `hero-image` `24px`, `badge` `999px`.
- **Spacing & Layout**: `max-w-[1280px]`, `px-xl` (`32px`) mobile / `px-page-x` (`60px`) desktop, `py-3xl` (`64px`) mobile / `py-section-y` (`96px`) desktop.
- **Motion**: `interactive` `180ms cubic-bezier(0.2, 0, 0, 1)`, `image-reveal` `500ms cubic-bezier(0.16, 1, 0.3, 1)`.

### Conflicts with Existing Project (`src/app/globals.css` & `docs/DESIGN_SYSTEM.md`)
| Area | Existing Project (`DESIGN_SYSTEM.md`) | Stitch Design (`Soft Architectural Luxury`) | Resolution Needed Before Coding |
|---|---|---|---|
| **Typography** | Single family **Archivo** (variable `wdth` 104–118%); sentence-case only; no italic headline spans or uppercase eyebrows. | **Playfair Display** + **Raleway**; italic spans in hero/headings; uppercase `12px` tracked eyebrows (`label-sm`). | Decide whether to adopt Playfair Display + Raleway in `layout.tsx`/`globals.css` or map Stitch hierarchy onto Archivo. |
| **Colors** | `primary-hover` `#2A5A40`, `electric-hover` `#5B21C4`, `border` `#DDD2BE`, `muted-foreground` `#5C665D`. No `outline-forest` or `sand-tint`. | `primary-hover` `#113724`, `accent-hover` `#5600CA`, `border` `#CEC6B4`, `muted` `#414843`, plus `#416650` (`outline-forest`) and `#E6E2DA` (`sand-tint`). | Reconcile hover/border/muted hexes in `globals.css` and verify WCAG contrast (`#414843` on `#FAF6EE` / `#EEE5D3`). |
| **Electric Purple** | Restricted to focus ring, active state, and max 1 `electric` CTA per view. | Used on Header CTA, Hero primary CTA, Contact CTA, and accent highlights. | Confirm whether Stitch's multi-CTA `accent` usage overrides the single-`electric`-CTA rule. |
| **Radii & Shadows** | `4px` buttons/inputs, `6px` cards, `0px` photos, no `rounded-full` pills, flat cards. | `12px` buttons/inputs/images, `16px` cards, `24px` hero, `999px` pill badges, floating shadow on `#why-vijayanth` badge. | Update `--radius-*` tokens in `globals.css` if adopting Stitch's Soft Architectural Luxury geometry. |
| **Spacing & Containers** | `page-container` (`76rem` / `1216px` + fluid `--spacing-gutter`), `py-section` (`clamp(4rem, ..., 8rem)`). | `max-w-[1280px]`, `px-8 lg:px-[60px]`, `py-16 lg:py-24`. | Align `page-container` / `py-section` tokens or add Stitch-aligned spacing utilities. |

---

## 3. Reusable Component Requirements

- **Header (`SiteHeader`, `DesktopNav`, `MobileNav`)**: Sticky `72px/88px` bar with `backdrop-blur-sm`, centered 6-item nav, `Enquire Now` CTA, accessible mobile drawer.
- **Buttons (`Button` / `buttonVariants`)**: `48px` height (`h-12`), `12px` radius, `20px` horizontal padding (`px-5`), plus `44px` circular icon button (`rounded-full size-11`) for carousel prev/next and social links.
- **Badges (`Badge`)**: `999px` pill (`rounded-full`), `12px` uppercase tracked label (`Conceptual Visual`, project status/category).
- **Cards (`ProjectCard`, `ServiceCard`, `StatCard`, `ReviewCard`)**: `16px` radius, `1px` border, `16:9` `rounded-image` (`12px`) media slots.
- **Interactive Client Islands (`"use client"`)**:
  - `HeroCarousel`: 3-slide state, prev/next buttons, slide counter, keyboard navigation, reduced-motion safe.
  - `ProjectsDeck`: Interactive 3-card deck with prev/next controls and counter.
  - `GalleryLightbox`: 8-item grid + accessible modal dialog with prev/next, counter, caption, Escape/close.
  - `ReviewsCarousel`: Testimonial slider with prev/next controls.
  - `EnquiryForm`: Controlled inputs (`48px` height, `12px` radius), client validation, error/success banners (no backend mutation yet).

---

## 4. Available Local Image Paths

Out of 10 embedded `data:image/*` references in `homepage.html` (plus 1 in Design System Preview), deduplication yields **5 unique local assets**:

| Local Path | Dimensions | Format & Size | Used In (Homepage Refs) |
|---|---|---|---|
| `/logo/Vijayan Groups Full logo.webp` | `1468×1468` | WebP (`65.4 KB`, existing; identical to Stitch embedded logo) | `#01` Header logo, `#26` Footer logo |
| `/images/stitch/hero-plotted-development-avenue.webp` | `1376×768` | WebP (`261 KB`, converted from JPEG) | `#02` Hero slide 1, `#05` Hero preview 1 |
| `/images/stitch/plotted-layout-demarcated-plots.webp` | `1376×768` | WebP (`275 KB`, converted from JPEG) | `#03` Hero slide 2, `#06` Hero preview 2, `#10` Services card 2, `#25` Contact banner |
| `/images/stitch/chennai-residential-apartments-concept.webp` | `1376×768` | WebP (`283 KB`, converted from JPEG) | `#04` Hero slide 3, `#07` Hero preview 3 |
| `/images/stitch/design-system-veranda-residences.webp` | `1376×768` | WebP (`261 KB`, from Design System Preview) | Reference / spare architectural visual (`The Veranda Residences`) |

---

## 5. Missing Image Requirements (17 Inaccessible Hosted References)

All 17 `https://lh3.googleusercontent.com/aida/...` references in `homepage.html` are inaccessible externally (14 unique URLs; 3 are duplicated). None should be substituted with random stock images.

| Ref # | Section | Intended Usage (from `alt` / context) | Duplicate of |
|---|---|---|---|
| `#08` | `#about` | Planned residential plotted development in Tamil Nadu with organized plots and paved internal avenue roads | — |
| `#09` | `#services` | Card 1: Contemporary residential apartment architecture planned for Chennai | — |
| `#11` | `#services` | Card 3: Wider view of organized residential land development with internal roads and greenery | — |
| `#12` | `#projects` | Card 1: **Vruksha Garden** (Coimbatore) plotted development | Same URL as `#18` |
| `#13` | `#projects` | Card 2: **Jain Nagar** (Periyakulam) plotted development | — |
| `#14` | `#projects` | Card 3: **Varsha Garden** plotted development | — |
| `#15` | `#why-vijayanth` | Elevated view of well-developed plotted layout with demarcated plots, boundary stones, asphalt roads, streetlights | — |
| `#16` | `#process` | Indian land surveyors and development planners reviewing site layout blueprints on site | Same URL as `#24` |
| `#17` | `#gallery` | Grid 1: Landscaped internal paved road lined with coconut palms | Same URL as `#27` |
| `#18` | `#gallery` | Grid 2: Shaded residential plotted development avenue | Same URL as `#12` |
| `#19` | `#gallery` | Grid 3: Aerial view of planned plotted development with paved grid roads and coconut groves | — |
| `#20` | `#gallery` | Grid 4: Demarcated residential land plots with avenue greenery and distant hills | — |
| `#21` | `#gallery` | Grid 5: Civil engineers and site architects inspecting structural work | — |
| `#22` | `#gallery` | Grid 6: Residential site infrastructure progress (road base, kerbs, coconut trees) | — |
| `#23` | `#gallery` | Grid 7: Planned residential plotted development entrance and avenue road | — |
| `#24` | `#gallery` | Grid 8: Land surveyors and planners reviewing site layout blueprints | Same URL as `#16` |
| `#27` | `#footer` | Subtle background/decorative development image in footer | Same URL as `#17` |

---

## 6. Section-by-Section Implementation Plan

1. **Resolve Design System & Content Schema**:
   - Confirm token resolution (`Playfair Display` + `Raleway` vs `Archivo`, radii `12px/16px/24px`, `accent` CTA policy) in `docs/DESIGN_SYSTEM.md` and `src/app/globals.css`.
   - Extend `src/types/content.ts` and `src/content/site.ts` (preserving `src/lib/content.ts` getters) with typed schemas for `StatsSection`, `ProcessSection`, `GallerySection`, `ReviewsSection`, `WhyVijayanthSection`, hero slides, and enquiry form options.
2. **Update Shared Primitives (`src/components/ui/` & `src/components/layout/`)**:
   - Align `Button` (`48px` height, `44px` circular icon variant), `Badge`, `Input`/`Textarea`/`Select`, `Card` (`16px` radius) with approved tokens.
   - Update `SiteHeader` (3-column layout, 6 links including `Gallery`, `Enquire Now` CTA) and `SiteFooter` (`Quick Links`, `Our Developments`, `Contact Us`).
3. **Implement Homepage Sections (`src/components/sections/`)**:
   - Server Components for `#about`, `#stats`, `#services`, `#why-vijayanth`, `#process` (all copy/images from `src/lib/content.ts`).
   - Client islands (`"use client"`) for `#home` (`HeroCarousel`), `#projects` (`ProjectsDeck`), `#gallery` (`GalleryLightbox`), `#reviews` (`ReviewsCarousel`), and `#contact` (`EnquiryForm`).
   - Mark missing hosted image slots with `placeholder: true` and `<PlaceholderTag>` until real or exported assets are provided.
4. **Verify**:
   - Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and visual/responsive checks at `360px`, `768px`, `1280px`, and `1440px`.
