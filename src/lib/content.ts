import { mockSiteContent } from "@/content/site";
import type {
  HomePageContent,
  ProjectItem,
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

export async function getProjects(): Promise<ProjectItem[]> {
  return mockSiteContent.projects;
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
  return mockSiteContent.projects.filter((project) => project.featured);
}

export async function getHomePageContent(): Promise<HomePageContent> {
  return mockSiteContent.home;
}
