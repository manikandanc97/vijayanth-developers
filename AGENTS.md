# Vijayanth Developers — Shared Development Rules

## Project Context
- **Product**: Vijayanth Developers — premium real estate and construction portfolio website.
- **Stack**: Next.js (App Router, `src/`), TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons, npm.
- **Phase**: Public website first using structured mock content; later, all editable content will be managed via a secure Supabase + Next.js API CMS dashboard.

## Core Engineering Rules
1. **Separate Content from UI**: Never hardcode editable copy, labels, project listings, or settings inside UI components. Read all editable content through the server-only queries in `src/lib/content.ts`, backed by typed models in `src/types/content.ts` and local data in `src/content/site.ts`. Pass data to Client Components as props.
2. **Minimal Dependencies**: Prefer built-in Next.js, Tailwind CSS, shadcn/ui, and `lucide-react` primitives. Avoid unnecessary packages and overengineering.
3. **UI Consistency & Accessibility**: Use semantic HTML, keyboard-accessible controls, sufficient color contrast, and responsive layouts. Reuse `src/components/ui/` (primitives), `src/components/layout/` (`PageShell`, header, footer) and `src/components/shared/` (`PageBanner`, `PageIntro`, `SectionHeading`, `EmptyState`, `FaqList`, `JsonLd`). Page-owned sections live in `src/features/<area>/`; feature folders never import each other. Do not redesign the approved Homepage and About page. Folder and import rules: `docs/ARCHITECTURE.md`.
4. **Performance & SEO**: Favor React Server Components by default; use `"use client"` only for interactive islands. Build metadata with `buildPageMetadata()` and structured data with `JsonLd` + `src/lib/seo/`; never fabricate structured data. Use `next/image` with `sizes` on every `fill` image.
5. **Security**: Never expose service-role keys or admin secrets to client bundles; read env vars only in server-only modules (`src/lib/env.ts`). Validate editable URLs with `src/lib/validation/urls.ts`. Never render CMS HTML. Validate, authenticate, authorize, rate-limit and audit all future mutations, with RLS enforced, before enabling CMS writes.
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
