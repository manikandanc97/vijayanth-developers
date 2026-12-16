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
 * Returns verified Google Reviews for public display.
 * Unverified/demo reviews are strictly excluded in production and only
 * exposed in development preview with clear demo identification.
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

  if (process.env.NODE_ENV === "development") {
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
