import { DEMO_PREVIEW_REVIEWS } from "@/content/demo-reviews";
import { mockSiteContent } from "@/content/site";
import type {
  HomePageContent,
  ProjectItem,
  ReviewsSection,
  ServiceItem,
  SiteContent,
  SiteSettings,
} from "@/types/content";

/**
 * Content access layer.
 * Components should read editable content exclusively through these functions
 * so the data source can later transition from mock data to Supabase without UI rewrites.
 */
export async function getSiteContent(): Promise<SiteContent> {
  return mockSiteContent;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return mockSiteContent.settings;
}

function sortProjectsByOrder(projects: ProjectItem[]): ProjectItem[] {
  return [...projects].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getProjects(): Promise<ProjectItem[]> {
  return sortProjectsByOrder(mockSiteContent.projects);
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectItem | undefined> {
  return mockSiteContent.projects.find((project) => project.slug === slug);
}

export async function getServices(): Promise<ServiceItem[]> {
  return mockSiteContent.services;
}

export async function getFeaturedProjects(): Promise<ProjectItem[]> {
  return sortProjectsByOrder(
    mockSiteContent.projects.filter((project) => project.featured)
  );
}

export async function getHomePageContent(): Promise<HomePageContent> {
  return mockSiteContent.home;
}

/**
 * Whether sample (demo) review cards may be shown.
 * Always on in development; in production only when the explicit
 * client-demo flag `REVIEWS_CLIENT_DEMO=true` is set (e.g. in Vercel).
 */
export function isReviewsClientDemoEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" ||
    process.env.REVIEWS_CLIENT_DEMO === "true"
  );
}

/**
 * Accepts only https Google Business Profile / Maps links, so the
 * "View Google Reviews" button stays disabled until a real URL is configured.
 */
export function isValidGoogleBusinessProfileUrl(
  url: string | undefined
): url is string {
  if (!url) return false;
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "https:") return false;
    return (
      /(^|\.)google\.[a-z.]+$/.test(hostname) ||
      hostname === "g.page" ||
      hostname === "maps.app.goo.gl"
    );
  } catch {
    return false;
  }
}

/**
 * Returns verified Google Reviews for public display.
 * Verified reviews always take precedence. Unverified sample reviews are
 * exposed only when `isReviewsClientDemoEnabled()` is true, and are never
 * used for structured data.
 */
export async function getReviewsSectionContent(): Promise<ReviewsSection> {
  const base = mockSiteContent.home.reviews;
  const verifiedItems = base.items.filter((item) => item.verified);

  if (verifiedItems.length > 0 && base.summary.verified) {
    return {
      ...base,
      items: verifiedItems,
      isDemoPreview: false,
    };
  }

  if (isReviewsClientDemoEnabled()) {
    return {
      ...base,
      items: DEMO_PREVIEW_REVIEWS,
      isDemoPreview: true,
    };
  }

  return {
    ...base,
    summary: {
      overallRating: null,
      totalReviewCount: null,
      verified: false,
    },
    items: [],
    isDemoPreview: false,
  };
}
