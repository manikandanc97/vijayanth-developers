# Architecture

## Tech Stack
- **Framework**: Next.js 16 (App Router, `src/` directory, TypeScript)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/turbopack`) + shadcn/ui (`base-nova` style)
- **Icons**: `lucide-react`
- **Package Manager**: npm

## Directory Structure
```text
src/
├── app/                 # App Router routes, layouts, metadata, and global CSS
├── components/
│   ├── layout/          # Shared page shells, header, footer, navigation
│   ├── sections/        # Reusable page sections (hero, featured projects, etc.)
│   └── ui/              # Design-system primitives (button, card, input, textarea, label, text-link)
├── content/             # Structured mock data (separated from UI)
├── lib/
│   ├── content.ts       # Content access layer (async getters)
│   └── utils.ts         # Shared utilities (cn)
└── types/
    └── content.ts       # TypeScript interfaces for editable content
```

## Content Separation Pattern
UI components and App Router pages never import raw mock files directly or hardcode editable copy. Instead, they call async functions in `src/lib/content.ts` (`getSiteContent`, `getSiteSettings`, `getProjects`, `getProjectBySlug`, `getServices`). When Supabase is introduced, only `src/lib/content.ts` needs to swap its data source from `mockSiteContent` to Supabase queries.
