# Vijayanth Developers — Shared Development Rules

## Project Context
- **Product**: Vijayanth Developers — premium real estate and construction portfolio website.
- **Stack**: Next.js (App Router, `src/`), TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons, npm.
- **Phase**: Public website first using structured mock content; later, all editable content will be managed via a secure Supabase + Next.js API CMS dashboard.

## Core Engineering Rules
1. **Separate Content from UI**: Never hardcode editable copy, project listings, or settings inside UI components. Read all editable content through `src/lib/content.ts` backed by typed schemas in `src/types/content.ts` and mock data in `src/content/site.ts`.
2. **Minimal Dependencies**: Prefer built-in Next.js, Tailwind CSS, shadcn/ui, and `lucide-react` primitives. Avoid unnecessary packages and overengineering.
3. **UI Consistency & Accessibility**: Use semantic HTML, keyboard-accessible controls, sufficient color contrast, and responsive layouts. Reuse components in `src/components/ui/`, `src/components/layout/`, and `src/components/sections/`.
4. **Performance & SEO**: Favor React Server Components by default; use `"use client"` only for interactive islands. Configure metadata via Next.js `generateMetadata` and optimize images with `next/image`.
5. **Security**: Never expose service-role keys or admin secrets to client bundles. Validate all future API inputs and enforce authentication/RLS before enabling CMS mutations.
6. **Git Discipline**: Preserve existing Git configuration and remotes. Do not push unless explicitly requested.

## Verification
Before concluding any implementation task, run:
- `npm run lint`
- `npx tsc --noEmit`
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
