export type ProjectStatus = "completed" | "ongoing" | "upcoming";

export type ProjectCategory =
  | "residential"
  | "commercial"
  | "mixed-use"
  | "infrastructure";

export interface NavChildItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChildItem[];
}

export type SocialPlatform = "facebook" | "instagram" | "linkedin" | "youtube";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  href: string;
}

/** A call to action rendered as a button or link. */
export interface ActionLink {
  label: string;
  href: string;
}

/**
 * An image reference. `placeholder: true` marks stand-in artwork that must be
 * replaced with real, approved imagery before launch.
 */
export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  placeholder?: boolean;
}

export interface SeoMetadata {
  title: string;
  description: string;
}

export interface FooterContent {
  description: string;
  navigationHeading: string;
  contactHeading: string;
  copyright: string;
}

export interface SiteSettings {
  brandName: string;
  logo: ImageAsset;
  tagline: string;
  /** Canonical site origin, used for metadata and structured data. */
  siteUrl: string;
  email: string;
  phone: string;
  address: string;
  businessHours: string;
  socialLinks: SocialLink[];
  navigation: NavItem[];
  headerAction: ActionLink;
  footer: FooterContent;
  /** Label shown next to any content flagged as placeholder. */
  placeholderLabel: string;
  seo: SeoMetadata;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  location: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  areaSqFt?: string;
  completionYear?: string;
  featured: boolean;
  image: ImageAsset;
  /** True for sample listings that are not real company projects. */
  placeholder?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface StrengthItem {
  id: string;
  title: string;
  description: string;
}

/** Fields shared by every homepage section. `anchorId` must match a nav `href` hash. */
export interface SectionBase {
  anchorId: string;
  heading: string;
  lead?: string;
  /** True when the section's copy is placeholder text awaiting approval. */
  placeholder?: boolean;
}

export interface HeroSection {
  headline: string;
  lead: string;
  primaryAction: ActionLink;
  secondaryAction: ActionLink;
  image: ImageAsset;
  imageCaption: string;
}

export interface IntroSection extends SectionBase {
  paragraphs: string[];
}

export interface ProjectsSection extends SectionBase {
  statusLabels: Record<ProjectStatus, string>;
  categoryLabels: Record<ProjectCategory, string>;
  locationLabel: string;
  statusLabel: string;
  areaLabel: string;
  completionLabel: string;
}

export interface StrengthsSection extends SectionBase {
  items: StrengthItem[];
}

export interface ContactSection extends SectionBase {
  primaryAction: ActionLink;
  secondaryAction: ActionLink;
  addressLabel: string;
}

export interface HomePageContent {
  seo: SeoMetadata;
  hero: HeroSection;
  intro: IntroSection;
  services: SectionBase;
  projects: ProjectsSection;
  strengths: StrengthsSection;
  contact: ContactSection;
}

export interface SiteContent {
  settings: SiteSettings;
  home: HomePageContent;
  projects: ProjectItem[];
  services: ServiceItem[];
}
