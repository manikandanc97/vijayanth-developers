import "server-only";
import { DEMO_PREVIEW_REVIEWS } from "@/content/demo-reviews";
import { readPublishedContent } from "@/lib/data/cms-store";
import { isReviewsClientDemoEnabled } from "@/lib/env";
import type {
  AboutPageContent,
  BlogArticle,
  BlogsPageContent,
  CareerJob,
  CareersPageContent,
  ContactCtaOverride,
  ContactPageContent,
  ContactSection,
  GalleryPageContent,
  HomePageContent,
  ProjectItem,
  ProjectsPageContent,
  ReviewsSection,
  ServiceDetailContent,
  ServiceDetailLabels,
  ServiceItem,
  SiteSettings,
} from "@/types/content";

/*
 * Content query layer — the only module that knows where public content comes from.
 *
 *   Server page/layout -> these queries -> CMS store (`lib/data/cms-store.ts`, local JSON) (today)
 *   Server page/layout -> these queries -> Supabase data access (server-only)     (CMS phase)
 *
 * Rules:
 * - Call only from Server Components, route handlers, `generateMetadata`, sitemap, etc.
 *   (`server-only` makes a Client Component import fail the build). Client islands receive data as props.
 * - Return fully typed, render-ready, *published* data. Filtering drafts and sorting by
 *   `displayOrder` happens here, never in components.
 * - Keep signatures stable when the data source changes; pages and components must not need edits.
 */

const byDisplayOrder = <T extends { displayOrder: number }>(items: T[]): T[] =>
  [...items].sort((a, b) => a.displayOrder - b.displayOrder);

// ---- Global -----------------------------------------------------------------

export async function getSiteSettings(): Promise<SiteSettings> {
  const content = await readPublishedContent();
  const servicesByHref = new Map(
    content.services.map((service) => [service.action.href, service])
  );

  return {
    ...content.settings,
    navigation: content.settings.navigation.map((item) => {
      if (!item.children) return item;
      return {
        ...item,
        children: item.children.map((child) => {
          const service = servicesByHref.get(child.href);
          if (!service) return child;
          return {
            ...child,
            description: child.description ?? service.description,
            status: child.status ?? service.status,
            image: child.image ?? service.image,
          };
        }),
      };
    }),
  };
}

// ---- Home & About -----------------------------------------------------------

export async function getHomePageContent(): Promise<HomePageContent> {
  const content = await readPublishedContent();
  return content.home;
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  const content = await readPublishedContent();
  return content.about;
}

/**
 * Google Reviews for public display. Verified reviews always take precedence. Unverified sample
 * reviews are exposed only when `isReviewsClientDemoEnabled()` is true, and are never used for
 * structured data.
 */
export async function getReviewsSectionContent(): Promise<ReviewsSection> {
  const content = await readPublishedContent();
  const base = content.home.reviews;
  const verifiedItems = base.items.filter((item) => item.verified);

  if (verifiedItems.length > 0 && base.summary.verified) {
    return { ...base, items: verifiedItems, isDemoPreview: false };
  }

  if (isReviewsClientDemoEnabled()) {
    return { ...base, items: DEMO_PREVIEW_REVIEWS, isDemoPreview: true };
  }

  return {
    ...base,
    summary: { overallRating: null, totalReviewCount: null, verified: false },
    items: [],
    isDemoPreview: false,
  };
}

// ---- Services ---------------------------------------------------------------

/** Service cards (homepage, contact form options). */
export async function getServices(): Promise<ServiceItem[]> {
  const content = await readPublishedContent();
  return content.services;
}

export async function getServiceDetails(): Promise<ServiceDetailContent[]> {
  const content = await readPublishedContent();
  return content.publicPages.serviceDetails;
}

export async function getServiceDetail(slug: string): Promise<ServiceDetailContent | undefined> {
  const content = await readPublishedContent();
  return content.publicPages.serviceDetails.find((service) => service.slug === slug);
}

export async function getServiceDetailLabels(): Promise<ServiceDetailLabels> {
  const content = await readPublishedContent();
  return content.publicPages.services.detailLabels;
}

// ---- Projects ---------------------------------------------------------------

export async function getProjectsPageContent(): Promise<ProjectsPageContent> {
  const content = await readPublishedContent();
  return content.publicPages.projects;
}

export async function getProjects(): Promise<ProjectItem[]> {
  const content = await readPublishedContent();
  return byDisplayOrder(content.projects);
}

export async function getFeaturedProjects(): Promise<ProjectItem[]> {
  const content = await readPublishedContent();
  return byDisplayOrder(content.projects.filter((project) => project.featured));
}

export async function getProjectBySlug(slug: string): Promise<ProjectItem | undefined> {
  const content = await readPublishedContent();
  return content.projects.find((project) => project.slug === slug);
}

/** Resolves project slugs in the given order, skipping any that no longer exist. */
export async function getProjectsBySlugs(slugs: string[]): Promise<ProjectItem[]> {
  const projects = await getProjects();
  return slugs.flatMap((slug) => projects.find((project) => project.slug === slug) ?? []);
}

// ---- Gallery ----------------------------------------------------------------

export async function getGalleryPageContent(): Promise<GalleryPageContent> {
  const content = await readPublishedContent();
  const gallery = content.publicPages.gallery;
  return { ...gallery, items: byDisplayOrder(gallery.items) };
}

// ---- Careers ----------------------------------------------------------------

export async function getCareersPageContent(): Promise<CareersPageContent> {
  const content = await readPublishedContent();
  return content.publicPages.careers;
}

export async function getPublishedJobs(): Promise<CareerJob[]> {
  const content = await readPublishedContent();
  return byDisplayOrder(content.publicPages.careers.jobs.filter((job) => job.status === "published"));
}

// ---- Blogs ------------------------------------------------------------------

export async function getBlogsPageContent(): Promise<BlogsPageContent> {
  const content = await readPublishedContent();
  return content.publicPages.blogs;
}

export async function getPublishedBlogArticles(): Promise<BlogArticle[]> {
  const content = await readPublishedContent();
  return byDisplayOrder(content.blogArticles.filter((article) => article.status === "published"));
}

export async function getPublishedBlogArticleBySlug(slug: string): Promise<BlogArticle | undefined> {
  const content = await readPublishedContent();
  return content.blogArticles.find((article) => article.slug === slug && article.status === "published");
}

// ---- Contact ----------------------------------------------------------------

export async function getContactPageContent(): Promise<ContactPageContent> {
  const content = await readPublishedContent();
  return content.publicPages.contact;
}

/**
 * Returns the shared closing CTA banner merged with optional per-page overrides so every route
 * can tailor its copy and actions without duplicating the base banner assets.
 */
export async function getContactCta(override?: ContactCtaOverride): Promise<ContactSection> {
  const content = await readPublishedContent();
  const base = content.home.contact;
  if (!override) return base;
  return {
    ...base,
    ...override,
    primaryAction: override.primaryAction ?? base.primaryAction,
    secondaryAction: override.secondaryAction ?? base.secondaryAction,
    image: override.image ?? base.image,
  };
}
