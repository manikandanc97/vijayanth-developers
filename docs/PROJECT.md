# Project Requirements & Scope

## Overview
**Vijayanth Developers** is a premium real estate and construction portfolio website.

## Goals
1. **Phase 1 — Public Website (Mock Content)**:
   - Build a fast, accessible, SEO-ready public portfolio website.
   - Drive all editable text, labels, project listings, services, and metadata from a typed content layer (`src/content/` read only through the server-only queries in `src/lib/data/content.ts`).
2. **Phase 2 — CMS & Admin Dashboard (Future)**:
   - Integrate Supabase (Database, Auth, Storage) and Next.js Route Handlers / Server Actions.
   - Build a secure admin dashboard so all public website content can be edited without code changes.

## Public routes
`/`, `/about`, `/services/real-estate`, `/services/plotted-development`, `/services/residential-construction`, `/services/apartment-sales`, `/projects`, `/projects/[slug]`, `/gallery`, `/careers`, `/blogs`, `/blogs/[slug]`, `/contact`.
Services is a navigation dropdown (no overview screen; `/services` redirects to Real Estate). Contact is reached through Enquire Now and contextual links, not a main nav item.

## Business scope
- Current services: Real Estate, Plotted Development. Upcoming in Chennai: Residential Construction, Apartment Sales.
- Project statuses: Ongoing, Completed, Upcoming.
- Never invent company or project details; unverified data stays optional or flagged as placeholder.

## Out of scope until the CMS phase
- Supabase project configuration, schema, auth, storage
- CMS APIs, admin dashboard UI, enquiry submission backend
