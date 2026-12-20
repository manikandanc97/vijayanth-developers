# Vijayanth Developers — Shared Development Rules

## Project Context
- **Product**: Vijayanth Developers — premium real estate and construction portfolio website.
- **Stack**: Next.js (App Router, `src/`), TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons, npm.
- **Phase**: Public website first using structured mock content; later, all editable content will be managed via a secure Supabase + Next.js API CMS dashboard.

## Core Engineering Rules
1. **Separate Content from UI**: Never hardcode editable copy, labels, project listings, or settings inside UI components. Read all editable content through the server-only queries in `src/lib/data/content.ts`, backed by typed models in `src/types/content.ts` and the CMS store (`src/lib/data/cms-store.ts`: Supabase when configured, else `src/content/cms-data.json`, seeded from `src/content/site.ts`). Pass data to Client Components as props.
2. **Minimal Dependencies & Free shadcn/ui First**: Use free, official shadcn/ui primitives in `src/components/ui/` (add missing ones with the shadcn CLI, `base-nova` style) and `lucide-react`. Never add paid UI kits, state-management libraries or duplicate hand-rolled versions of an existing primitive. Build a custom component only when shadcn/ui has no equivalent (editorial sections, lightboxes, CMS View/Edit shell), and theme it with the semantic tokens in `globals.css` (`primary` #1F4430, `secondary` #EEE5D3, `background` #FAF6EE, `electric` #6A2BE0, `foreground` #16261C, `font-heading`/`font-sans`, `rounded-*` radii); never hard-code new hex values.
3. **UI Consistency & Accessibility**: Use semantic HTML, keyboard-accessible controls, sufficient color contrast, and responsive layouts. Reuse `src/components/ui/` (primitives), `src/components/layout/` (`PageShell`, header, footer) and `src/components/shared/` (`PageBanner`, `PageIntro`, `SectionHeading`, `EmptyState`, `FaqList`, `JsonLd`). Page-owned sections live in `src/features/<area>/` (admin section editors in `src/features/admin/`); shared CMS building blocks (View/Edit shell, form kit, image field, nav) live in `src/components/admin/`; feature folders never import each other. Do not redesign the approved Homepage and About page. Folder and import rules: `docs/ARCHITECTURE.md`.
4. **Performance & SEO**: Favor React Server Components by default; use `"use client"` only for interactive islands. Build metadata with `buildPageMetadata()` and structured data with `JsonLd` + `src/lib/seo/`; never fabricate structured data. Use `next/image` with `sizes` on every `fill` image and `preload` (not the deprecated `priority`) only on the above-the-fold LCP image; modal images use `loading="eager"`. Public reads are cached with `use cache` + `cacheTag("cms-content")`; every admin write invalidates that tag (`updateTag` in Server Actions, `revalidateTag(…, { expire: 0 })` in route handlers) and revalidates `/`. Never import admin code into public routes.
5. **Security**: Never expose service-role keys or admin secrets to client bundles; read env vars only in server-only modules (`src/lib/env.ts`); Supabase access lives only in `src/lib/supabase/` (`server-only`). Every admin page and Server Action calls `requireAdmin()`; every `/api/admin/*` handler calls `authorizeAdminApi()` (same-origin on writes), validates input with `src/lib/admin/validation.ts`, and returns safe errors via `handleAdminApiError()` (details only in server logs). Uploads are limited to JPG/PNG/WebP ≤ 5 MB, checked by MIME type and file signature. Validate editable URLs with `src/lib/validation/urls.ts`. Never render CMS HTML.
6. **Git Discipline**: Preserve existing Git configuration and remotes. Do not push unless explicitly requested.

## Verification
Before concluding any implementation task, run:
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
