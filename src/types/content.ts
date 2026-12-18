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
  href?: string;
  verified?: boolean;
}

/** A call to action rendered as a button or link. */
export interface ActionLink {
  label: string;
  href: string;
  /** Intended inner-page route deferred until dedicated pages exist. */
  deferredHref?: string;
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

export interface BrandLogos {
  /** Transparent gold artwork for dark or photographic surfaces. */
  gold: ImageAsset;
  /** Circular green artwork for light surfaces. */
  green: ImageAsset;
}

export interface SeoMetadata {
  title: string;
  description: string;
}

export interface FooterLinkItem {
  label: string;
  href: string;
  /** Intended inner-page route deferred until dedicated pages exist. */
  deferredHref?: string;
}

export interface FooterContent {
  description: string;
  navigationHeading: string;
  quickLinks: FooterLinkItem[];
  developmentsHeading: string;
  developmentLinks: FooterLinkItem[];
  contactHeading: string;
  copyrightName: string;
  developerPrefix: string;
  developerName: string;
  developerUrl: string;
  backgroundImage?: ImageAsset;
}

export interface SiteSettings {
  brandName: string;
  logos: BrandLogos;
  tagline: string;
  /** Canonical site origin, used for metadata and structured data. */
  siteUrl: string;
  email: string;
  phone: string;
  /** When false/omitted, header contact details render as non-actionable text until verified. */
  contactVerified?: boolean;
  /** Regional descriptor shown in the top utility bar. */
  regionLabel?: string;
  address: string;
  businessHours: string;
  socialLinks: SocialLink[];
  navigation: NavItem[];
  headerAction: ActionLink;
  headerCallLabel: string;
  footer: FooterContent;
  /** Label shown next to any content flagged as placeholder. */
  placeholderLabel: string;
  seo: SeoMetadata;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  location?: string;
  category?: ProjectCategory;
  status?: ProjectStatus;
  summary?: string;
  areaSqFt?: string;
  completionYear?: string;
  displayOrder: number;
  featured: boolean;
  image: ImageAsset;
  visualNote?: string;
  action?: ActionLink;
  /** Intended detail route deferred until dedicated project pages exist. */
  deferredHref?: string;
  /** True for sample listings that are not real company projects. */
  placeholder?: boolean;
}

export type ServiceCardVariant = "featured-horizontal" | "forest" | "light";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  status?: string;
  variant: ServiceCardVariant;
  image: ImageAsset;
  visualNote?: string;
  action: ActionLink;
  /** Intended inner-page route deferred until dedicated service pages exist. */
  deferredHref?: string;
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

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  description: string;
  primaryAction: ActionLink;
  secondaryAction: ActionLink;
  image: ImageAsset;
  visualNote?: string;
}

export interface HeroSection {
  anchorId: string;
  ariaLabel: string;
  slides: HeroSlide[];
}

export type AboutValueIcon = "land" | "location" | "building";

export interface AboutVisionCard {
  eyebrow: string;
  heading: string;
  description: string;
}

export interface AboutValueItem {
  id: string;
  label: string;
  icon: AboutValueIcon;
}

export interface IntroSection extends SectionBase {
  eyebrow: string;
  description: string;
  action: ActionLink;
  image: ImageAsset;
  visualNote?: string;
  vision: AboutVisionCard;
  values: AboutValueItem[];
}

export interface StatItem {
  id: string;
  value: string;
  isMinimum?: boolean;
  label: string;
  description: string;
}

export interface StatsSection {
  anchorId: string;
  ariaLabel: string;
  items: StatItem[];
}

export interface ServicesSection extends SectionBase {
  eyebrow: string;
  headingAccent?: string;
  action: ActionLink;
  /** Intended inner-page route deferred until dedicated service pages exist. */
  deferredHref?: string;
}

export interface ProjectsSection extends SectionBase {
  eyebrow: string;
  ariaLabel: string;
  locations: string[];
  action: ActionLink;
  previousLabel: string;
  nextLabel: string;
  defaultActionLabel: string;
  /** Intended index route deferred until dedicated project pages exist. */
  deferredHref?: string;
}

export interface StrengthsSection extends SectionBase {
  items: StrengthItem[];
}

export type WhyVijayanthIcon = "planning" | "region" | "future";

export interface WhyVijayanthFeature {
  id: string;
  title: string;
  description: string;
  icon: WhyVijayanthIcon;
}

export interface WhyVijayanthLocationCard {
  title: string;
  subtitle: string;
}

export interface WhyVijayanthSection extends SectionBase {
  eyebrow: string;
  image: ImageAsset;
  visualNote?: string;
  locationCard: WhyVijayanthLocationCard;
  features: WhyVijayanthFeature[];
}

export type ProcessStepIcon = "study" | "planning" | "execution" | "support";

export interface ProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  icon: ProcessStepIcon;
}

export interface ProcessSection extends SectionBase {
  eyebrow: string;
  steps: ProcessStep[];
  image?: ImageAsset;
  visualNote?: string;
}

export type GalleryGridPlacement =
  | "slot-1-tall-left"
  | "slot-2-top-mid"
  | "slot-3-wide-top-right"
  | "slot-4-mid-left"
  | "slot-5-mid-center"
  | "slot-6-tall-right"
  | "slot-7-wide-bottom-left"
  | "slot-8-bottom-center";

export interface GalleryItem {
  id: string;
  image: ImageAsset;
  caption: string;
  visualNote?: string;
  isIllustrative?: boolean;
  displayOrder: number;
  placement: GalleryGridPlacement;
}

export interface GallerySection extends SectionBase {
  eyebrow: string;
  action: ActionLink;
  visualDisclosure: string;
  /** Intended full-gallery route deferred until the dedicated /gallery page exists. */
  deferredHref?: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  items: GalleryItem[];
}

export interface GoogleReviewItem {
  id: string;
  googleReviewId: string;
  reviewerName: string;
  profileImage?: ImageAsset;
  /** Star rating; `null` for demo/sample cards, which never show a rating. */
  rating: number | null;
  reviewText: string;
  publishedAt: string;
  sourceUrl?: string;
  verified: boolean;
}

export interface GoogleReviewsSummary {
  overallRating: number | null;
  totalReviewCount: number | null;
  sourceUrl?: string;
  verified: boolean;
}

export interface ReviewsSection extends SectionBase {
  eyebrow: string;
  action: ActionLink;
  deferredHref?: string;
  summary: GoogleReviewsSummary;
  items: GoogleReviewItem[];
  isDemoPreview?: boolean;
}

export interface ContactSection extends SectionBase {
  eyebrow?: string;
  primaryAction: ActionLink;
  secondaryAction: ActionLink;
  addressLabel: string;
  image?: ImageAsset;
  visualNote?: string;
  /** Intended Contact page route deferred until /contact is implemented. */
  deferredHref?: string;
}

export interface HomePageContent {
  seo: SeoMetadata;
  hero: HeroSection;
  intro: IntroSection;
  stats: StatsSection;
  services: ServicesSection;
  projects: ProjectsSection;
  whyVijayanth: WhyVijayanthSection;
  process: ProcessSection;
  gallery: GallerySection;
  reviews: ReviewsSection;
  strengths: StrengthsSection;
  contact: ContactSection;
}

export interface SiteContent {
  settings: SiteSettings;
  home: HomePageContent;
  projects: ProjectItem[];
  services: ServiceItem[];
}
