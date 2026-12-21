# Architecture

Pragmatic modular monolith on the Next.js App Router. One deployable app; boundaries are folders and import rules, not packages or services.

## Tech stack
- **Framework**: Next.js 16 (App Router, `src/`, TypeScript strict, `cacheComponents` enabled)
- **Styling**: Tailwind CSS v4 + shadcn/ui primitives (`base-nova`), tokens in `src/app/globals.css`
- **Icons**: `lucide-react` · **Package manager**: npm · **Tests**: `node --test` (`tests/*.test.mjs`)

## Folder responsibilities

```text
src/
├── app/                  Routes only: metadata, data loading via content queries, page composition
├── components/
│   ├── ui/               Design-system primitives (Button, Badge, Card, Input, FilterPill, TextLink …). No content, no data.
│   ├── layout/           Site chrome: PageShell, SiteHeader, DesktopNav, MobileNav, SiteFooter
│   ├── shared/           Website building blocks used by 2+ pages: PageBanner, PageIntro, SectionHeading,
│   │                     ContactSection, FaqList, EmptyState, GalleryLightbox, JsonLd, useLightboxDialog
│   ├── admin/            CMS building blocks: SectionEditorShell (View/Edit), section-view, form-kit,
│   │                     AdminImageField (code-split via lazy-admin-image-field), admin nav, delete button
│   └── motion/           RevealObserver (the single page-level IntersectionObserver)
├── features/             Page-owned sections, one folder per area of the site
│   ├── home/  about/  services/  projects/  gallery/  blogs/  contact/
│   └── admin/            One editor per /admin route (home, about, services, projects, gallery, …)
├── content/              Seed content (site.ts) + local JSON store (cms-data.json) used without Supabase
├── lib/
│   ├── data/             content.ts (public queries, cached) · cms-store.ts (storage adapter) ·
│   │                     admin-content.ts (validated admin reads/writes) — all server-only
│   ├── supabase/         server.ts — PostgREST/Storage access with the service-role key (server-only)
│   ├── admin/            auth, session-token, api-guard, validation (admin input schemas)
│   ├── security/         request.ts — same-origin check, client IP, size-capped JSON (public + admin routes)
│   ├── env.ts            Server environment flags (server-only)
│   ├── seo/              buildPageMetadata, buildBreadcrumbJsonLd, serializeJsonLd
│   ├── validation/       urls.ts — URL/link validation for editable content
│   ├── motion.ts         Reveal helpers + viewport policy (tokens live in globals.css)
│   ├── format.ts         Display formatting (dates)
│   └── utils.ts          cn()
└── types/              content.ts (content models / DB contract) · admin.ts (admin input contracts)
```

### Import rules
- `app/` → `features/`, `components/`, `lib/`, `types/`.
- `features/<area>/` → `components/`, `lib/`, `types/`, and its own folder. **No imports between feature folders**; promote to `components/shared/` once a second page needs it.
- `components/` never imports from `features/` or `app/`. `components/ui/` imports only `lib/utils` and libraries. Public routes never import `components/admin/` or `features/admin/`.
- Public routes (including `app/api/contact`) never import `lib/admin/`; request helpers they share with admin routes live in `lib/security/`.
- Only `lib/data/` touches `src/content/*` or `lib/supabase/`. Nothing else imports a data client.
- Client Components (`"use client"`) never import `lib/data/*`, `lib/supabase/*`, `lib/admin/*` (except `session-token` in Proxy) or `lib/env.ts` (both are `server-only`; the build fails if they do). They receive data as props.

### Naming
Files kebab-case, components PascalCase, one primary export per file. Feature sections end in `-section.tsx`; interactive islands are named for their behavior (`*-explorer`, `*-carousel`, `*-lightbox`). Content types end in `Content`, `Section`, `Item` or `Labels`.

## Rendering and performance
- Server Components by default. Client islands today: header/nav, footer active links, reveal observer, carousels/deck, gallery lightbox, listing filters (`*-explorer`), contact form.
- Every route uses `PageShell` (header, `<main>`, optional contact CTA, footer, `RevealObserver` last). `overlayHeader` is for the homepage hero only.
- `next/image` everywhere, with `sizes` on every `fill` image and `priority` only on the first visible hero/media.
- Service detail streams its body inside `<Suspense>` and mounts its own `RevealObserver` after the content resolves.
- No global state, no client-side data fetching, no animation libraries.

## Content and data access

```text
Today:   Server page ──► lib/data/content.ts query ──► lib/data/cms-store.ts ──► src/content/cms-data.json
                                                     (cached, tag "cms-content"; seeded from src/content/site.ts)
         (Supabase mode: cms-store.ts ──► lib/supabase/server.ts ──► cms_documents + normalized tables)
Admin:   Admin UI ──► Server Action / Route Handler ──► validate ──► authenticate + authorize
                  ──► data access ──► Postgres (RLS) ──► audit log ──► revalidateTag/revalidatePath
```

- **Queries are per page/domain**: `getSiteSettings`, `getHomePageContent`, `getAboutPageContent`, `getReviewsSectionContent`, `getServices`, `getServiceDetails`, `getServiceDetail`, `getServiceDetailLabels`, `getProjectsPageContent`, `getProjects`, `getFeaturedProjects`, `getProjectBySlug`, `getProjectsBySlugs`, `getGalleryPageContent`, `getCareersPageContent`, `getPublishedJobs`, `getBlogsPageContent`, `getPublishedBlogArticles`, `getPublishedBlogArticleBySlug`, `getContactPageContent`.
- Queries return render-ready, **published-only**, `displayOrder`-sorted data. Components never filter drafts.
- Keep query signatures stable; a Supabase migration changes function bodies only. Server Components must not call the app's own HTTP API to read data.
- **Content vs. presentation**: editable copy, labels, images (with alt), links and SEO live in content; layout, design tokens, component behavior and security rules stay in code. Page compositions are chosen by typed enums (e.g. `ServiceDetailTemplate`), never by stored markup.
- **CMS-ready model conventions**: stable `id`, unique `slug` for routable records, `displayOrder` for ordering, `status: PublicationStatus` (`draft` | `published`) for editorial records (blog articles, jobs), optional fields for unverified data, `ImageAsset` (`src`, `alt`, `width`, `height`) for every image. Add `createdAt`/`updatedAt` when the database introduces them.
- Rich text is stored as typed blocks (`BlogContentBlock`) and rendered as React text — never raw HTML.

### Mapping to future tables (indicative)
`site_settings` (settings, navigation, footer, logos) · `pages` (home/about/inner page singletons + labels) · `services` + `service_details` · `projects` (+ `project_media`, `project_faqs`) · `gallery_items` · `jobs` · `blog_articles` + `blog_categories` · `reviews` · `enquiries` (write-only from the public site) · `audit_log`.

## SEO
- `buildPageMetadata()` for every route: title, description, canonical, Open Graph (`siteName`, `en_IN`, optional image; `article` type for blog posts). `metadataBase` comes from `settings.siteUrl` in the root layout.
- `JsonLd` is the only inline JSON-LD renderer (`<` escaped). Breadcrumb data is built from the same crumbs the visible `PageBanner` shows. Organization JSON-LD is on the homepage; no reviews/ratings until verified.
- `app/sitemap.ts` lists static routes plus service, project and published blog slugs.

## Backend and admin integration points (not implemented)
| Concern | Where it will live |
| --- | --- |
| Supabase clients | `src/lib/supabase/server.ts` (server-only; service-role key never in client code) |
| Data access | `src/lib/data/content.ts` (public), `src/lib/data/admin-content.ts` (admin) |
| Validation | `src/lib/validation/` schemas shared by forms and server mutations |
| Mutations | Server Actions colocated with admin routes, or Route Handlers for uploads/webhooks |
| Enquiries | Server Action behind `ContactEnquiryForm` (today it validates in the browser only and sends nothing) |
| Cache invalidation | `revalidateTag`/`revalidatePath` after each successful admin write |
| Admin UI | A separate route group (e.g. `src/app/(admin)/`) with its own layout and auth gate |

Every future mutation must: validate on the server (schema + size limits), authenticate, authorize by role, return safe errors (no stack traces/DB messages), rate-limit public endpoints (enquiries), and write an audit record for admin actions.

## Security responsibilities
- **Today (verified)**: no secrets in the repo (`.env*` git-ignored); the only env var is server-read (`REVIEWS_CLIENT_DEMO`); `server-only` guards the content and env modules; content renders as React text; JSON-LD is escaped; editable link targets pass `lib/validation/urls.ts` (https/site-relative only; Google review links restricted to Google hosts).
- **Required before the CMS goes live (not yet implemented)**: Supabase Auth with secure session cookies; server-side authorization on every action; least-privilege roles; RLS on every table (public read only for published rows); private storage buckets with MIME/size validation and signed uploads; audit logging; a draft → review → publish workflow; no user-supplied HTML, CSS or scripts.

## Admin panel (demo phase)
- Routes: `/admin/login`, `/admin` (dashboard), `/admin/{home,about,services,projects,projects/[id],gallery,careers,blogs,blogs/[id],settings}`. `[id]` = `new` creates a record. `/admin/home-about` redirects to `/admin/home` (next.config).
- Auth (TEMPORARY): `POST/DELETE /api/admin/auth` sets/clears an HttpOnly HMAC-signed cookie (`lib/admin/session-token.ts`). `src/proxy.ts` redirects signed-out visitors; every admin page and Server Action calls `requireAdmin()` (`lib/admin/auth.ts`). Production requires `ADMIN_SESSION_SECRET` (32+ chars); `ADMIN_USERNAME` / `ADMIN_PASSWORD` override the demo `admin` / `admin@123`.
- Writes: page → Server Action (`app/admin/actions.ts`) → `lib/data/admin-content.ts` (validates via `lib/admin/validation.ts`, merges onto stored records) → `lib/data/cms-store.ts` (atomic JSON write) → `updateTag("cms-content")` + `revalidatePath("/", "layout")`.
- Supabase migration: replace the bodies of `readPublishedContent`, `readContentForEditing` and `updateContent` (or the domain functions in `admin-content.ts`), and swap `authenticateAdmin` / `getAdminSession` for Supabase Auth.
- The JSON store needs a writable filesystem (`next dev` / `next start`); serverless hosts discard runtime writes. Hand-editing `cms-data.json` is only picked up after the next admin save or a server restart.
- Projects never carry pricing: the server rejects price/cost/EMI/rate/currency wording in snapshot, highlight titles and summary.
