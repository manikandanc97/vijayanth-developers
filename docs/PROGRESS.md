# Implementation Progress & Handover

## Completed
- [x] Initialized Next.js App Router (`16.5.2`) with TypeScript, Tailwind CSS v4, ESLint, `src/` directory, and npm.
- [x] Preserved existing Git configuration (`main` branch, `origin` remote).
- [x] Configured shadcn/ui (`components.json`, `src/lib/utils.ts`, `src/components/ui/button.tsx`) and `lucide-react`.
- [x] Established folder structure (`src/components/layout`, `src/components/sections`, `src/components/ui`, `src/content`, `src/lib`, `src/types`).
- [x] Created typed content schema (`src/types/content.ts`), structured mock data (`src/content/site.ts`), and async content access layer (`src/lib/content.ts`).
- [x] Added shared documentation (`AGENTS.md`, `CLAUDE.md`, `docs/PROJECT.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/PROGRESS.md`).
- [x] **Design system foundation v1** (see `docs/DESIGN_SYSTEM.md`):
  - `src/app/globals.css`: brand scales (Forest Green, Sand Beige, Electric Purple), semantic light (sand) and `.dark` (forest) tokens mapped to shadcn names, `type-*` fluid typography utilities, `page-container*` layout utilities, fluid `gutter`/`section` spacing, containers, radii, forest-tinted shadows, motion tokens, global purple `:focus-visible`, reduced-motion handling.
  - `src/app/layout.tsx`: Geist replaced by Archivo (variable, `wdth` axis) via `next/font/google`; `viewport.themeColor`.
  - `src/components/ui/`: `button.tsx` restyled (44px default, `electric` variant, outline focus); new `card.tsx`, `input.tsx`, `textarea.tsx`, `label.tsx` (`Label`, `FieldHint`, `FieldError`), `text-link.tsx`.
  - Project skill `.claude/skills/design-system/SKILL.md` summarizing the rules for agents.
  - All brand text/background pairs verified against WCAG AA (table in the design doc).

- [x] **Public homepage** (`src/app/page.tsx`):
  - Content: `src/types/content.ts` adds `ImageAsset`, `ActionLink`, `FooterContent`, section types, and `HomePageContent`; `src/content/site.ts` adds `home`, header/footer settings, `siteUrl`, project images, and two more services; `src/lib/content.ts` adds `getHomePageContent()` and `getFeaturedProjects()`.
  - Layout: `site-header.tsx` (sticky, skip link), `mobile-nav.tsx` (client disclosure menu, Escape returns focus), `site-footer.tsx`, `wordmark.tsx`.
  - Sections: `section-heading`, `hero`, `intro`, `services`, `featured-projects`, `strengths`, `contact`.
  - UI: new `placeholder-tag.tsx`; `buttonVariants()` now merges through `cn` (fixed outline-button border lost on `<Link>`).
  - Imagery: generated placeholder elevation drawings in `public/images/placeholders/` (SVG, labelled "Placeholder drawing / Not a real project" in their title blocks). Removed unused create-next-app SVGs from `public/`.
  - SEO: page metadata (canonical, Open Graph), `metadataBase` from `settings.siteUrl`, Organization JSON-LD.
  - Base CSS: the 68ch measure now applies only to `p` and `blockquote` (it was squeezing layout lists).
  - Visually verified at 1440px, 375px, and 320px (no horizontal overflow; anchors clear the header; no console errors).

- [x] **Header redesign** (`src/components/layout/site-header.tsx`, `desktop-nav.tsx`, `mobile-nav.tsx`, `social-icon.tsx`):
  - Content: `src/types/content.ts` and `src/content/site.ts` add `logo`, `businessHours`, `socialLinks`, `NavChildItem` (for the `Services` dropdown), updated navigation (`Home`, `About`, `Services`, `Projects`, `Insights`, `Contact`), and `Enquire Now` header CTA.
  - Top bar: Forest Green (`bg-primary`) utility bar with phone & email on the left and business hours & social icons on the right, separated by subtle dividers.
  - Main navigation: Sticky Sand Beige (`bg-surface-sunken`) bar with original client logo (`public/logo/Vijayan Groups Full logo.webp`, no text beside it), centered nav with Electric Purple active underline and accessible `Services` dropdown, Electric Purple `Enquire Now` button on the right, and responsive `MobileNav` disclosure drawer below `lg`.
  - Visually verified at `1280×800`, `768×1024`, and `375×812` with no horizontal overflow or console errors.

- [x] **Motion Phase 1** (scroll reveals & micro-interactions): centralized motion tokens and `data-reveal` system (see design doc §7), one page-level `IntersectionObserver` (`RevealObserver`, rendered last in `page.tsx`), CSS-only hero entrance, rAF-throttled header scroll state, sequential methodology timeline with drawn connectors, staggered stats/services/gallery/footer, service-card hover (border, shadow, image settle), button trailing-icon nudge, nav underline easing. No new dependencies; slider logic untouched. Next phase: slider optimization and performance audit.

- [x] **Google Reviews client demo** (`reviews-section.tsx`, `reviews-carousel.tsx`, `src/content/demo-reviews.ts`, `src/lib/content.ts`):
  - Sample review cards render by default in every environment, production included, while no verified reviews exist; `REVIEWS_CLIENT_DEMO=false` hides them (see "Environment variables" below). The "Dev Preview" eyebrow label was removed.
  - Sample cards say "Sample review" / "Demo content", show no names and no ratings (`rating: null` renders unfilled, decorative stars), and are `verified: false`. The summary card reads "Verified reviews coming soon".
  - Verified reviews always win: once `home.reviews.items` contains `verified` items and `summary.verified` is true, they replace the demo cards automatically, flag or not.
  - "View Google Reviews" stays disabled until `summary.verified` is true and `summary.sourceUrl` is a valid https Google Business Profile / Maps link (`isValidGoogleBusinessProfileUrl`).
  - Reviews are not emitted in JSON-LD; only verified data may ever be added there.
- [x] **Favicon**: `src/app/favicon.ico` (16/32/48), `icon.png` (192), and `apple-icon.png` (180) generated from the client logo.
- [x] **Inner pages**: `/about`, `/services/[slug]` (4 services; `/services` permanently redirects to `/services/real-estate`), `/projects`, `/projects/[slug]`, `/gallery`, `/careers`, `/blogs`, `/blogs/[slug]`, `/contact`, `sitemap.ts`.
- [x] **Architecture refactor (2026-12-19)** — see `docs/ARCHITECTURE.md`:
  - `src/components/sections/` (flat, 40 files) split into `src/features/<area>/` (page-owned) and `src/components/shared/` (cross-page). Removed dead `strengths-section`, `wordmark`, the `home.strengths` content/types, unused `/services` overview content, and the duplicate `AboutBreadcrumbBanner` (About now uses `PageBanner`).
  - One `PageShell` for every route (replaces per-page header/main/footer and `InnerPageFrame`); new `PageIntro`, `EmptyState`, `FilterPill`, `JsonLd`, `ArticleMeta`, `ArticleBody`.
  - `lib/content.ts` is `server-only` with per-page queries (`getProjectsPageContent`, `getPublishedJobs`, `getProjectsBySlugs` …); `getPublicPagesContent`/`getSiteContent` removed. Env flag moved to `lib/env.ts`; URL checks to `lib/validation/urls.ts` (Google review hosts tightened).
  - Hardcoded inner-page copy (project, blog, careers, contact, gallery labels) moved into typed content. `CareerJob.published` → `status: PublicationStatus` + `displayOrder`.
  - `buildPageMetadata()` gives every route canonical + Open Graph; breadcrumb JSON-LD on every inner page, built from the visible crumbs.
  - Tokens added for header height and nav/link durations (same values). `sizes` added to the remaining `fill` images. `npm run typecheck` and `npm test` scripts added.

## Environment variables
| Name | Where | Value | Effect |
| --- | --- | --- | --- |
| `REVIEWS_CLIENT_DEMO` (optional) | Vercel → Project → Settings → Environment Variables | `false` | Not required. Unset (default), sample Google Review cards show while no verified reviews exist. Set to `false` to hide the section until verified reviews are available. Read at build time: redeploy after changing it. |

## Placeholder content to replace before launch
Everything flagged `placeholder: true` in `src/content/site.ts` shows a dashed "Placeholder" tag on the page:
- Hero drawing and caption, intro paragraphs, services section, both projects (fictional samples, including their areas and years), and the "How we work" principles.
- Also unverified: phone `+91 00000 00000`, `businessHours`, `socialLinks` URLs, `siteUrl` (assumed from the email domain), footer description, hero lead.

## Notes for the next agent
- `.dark` is the **forest inverted surface**, not OS dark mode. Apply it per section.
- shadcn's `accent` token is a neutral hover background; the brand accent is `electric`.
- Typography utilities are `type-*` (not `text-*`) because `cn` (tailwind-merge) would otherwise strip them against `text-{color}` classes.
- Inline link utility is `link-inline` (`text-link` is the link **color** utility).
- Every route renders through `PageShell` (`src/components/layout/page-shell.tsx`); the homepage passes `overlayHeader`.
- New page-owned sections go in `src/features/<area>/`; move a component to `src/components/shared/` only when a second page needs it.
- `.claude/launch.json` defines a `next-dev` preview config.
- No new dependencies were added.

## Pending / Next Steps
1. Replace placeholder content and imagery with approved copy, real project photography (use `next/image` with real dimensions), and verified figures.
2. Add an Open Graph image once brand photography exists.
3. CMS phase: Supabase schema + RLS, server-only data access behind the existing `lib/content.ts` queries, enquiry Server Action, admin route group with auth, audit log, and tag-based revalidation (integration points in `docs/ARCHITECTURE.md`).
