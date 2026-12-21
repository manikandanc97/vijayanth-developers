import type {
  AboutCommitmentsSection,
  AboutJourneySection,
  AboutStorySection,
  AboutVisionMissionSection,
  BlogArticle,
  BlogCategory,
  BlogsPageContent,
  CareerJob,
  CareersPageContent,
  ContactCtaOverride,
  ContactPageContent,
  ContactSection,
  FeatureItem,
  FooterContent,
  GalleryPageContent,
  GallerySection,
  HeroSlide,
  IntroSection,
  NavItem,
  PageBannerContent,
  ProcessSection,
  ProjectItem,
  ProjectsSection,
  PublicGalleryItem,
  ReviewsSection,
  SeoMetadata,
  ServiceDetailContent,
  ServiceItem,
  ServicesSection,
  SiteSettings,
  StatItem,
  WhyVijayanthSection,
} from "@/types/content";

/*
 * Admin (CMS) input contracts. Each describes the editable subset of a content model that an
 * admin form or API route submits; server handlers validate it and merge it onto the stored
 * record, so fields not listed here (deferred routes, visual notes, layout slots…) are preserved.
 */

/** Result returned by every admin Server Action. Errors are human-readable messages. */
export type ActionResult<T = undefined> =
  | { ok: true; message: string; updatedAt: string; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export interface ContactPageInput
  extends Pick<
    ContactPageContent,
    "seo" | "eyebrow" | "heading" | "lead" | "formHeading" | "formLead" | "unavailableMessage"
  > {
  banner: Pick<PageBannerContent, "heading" | "lead">;
}

export interface SettingsInput
  extends Pick<
    SiteSettings,
    | "brandName"
    | "logos"
    | "tagline"
    | "siteUrl"
    | "email"
    | "phone"
    | "contactVerified"
    | "regionLabel"
    | "address"
    | "businessHours"
    | "whatsappNumber"
    | "whatsappMessage"
    | "headerCallLabel"
    | "headerAction"
    | "socialLinks"
    | "seo"
  > {
  footer: Pick<
    FooterContent,
    | "description"
    | "navigationHeading"
    | "quickLinks"
    | "developmentsHeading"
    | "developmentLinks"
    | "contactHeading"
    | "copyrightName"
  >;
  contactPage?: ContactPageInput;
}

export interface HeaderFooterInput {
  logos: SiteSettings["logos"];
  navigation: NavItem[];
  headerCallLabel: string;
  headerAction: SiteSettings["headerAction"];
  footer: Pick<
    FooterContent,
    | "description"
    | "navigationHeading"
    | "quickLinks"
    | "developmentsHeading"
    | "developmentLinks"
    | "contactHeading"
    | "copyrightName"
  >;
}

export interface HomePageEditorInput {
  seo: SeoMetadata;
  heroSlides: HeroSlide[];
  intro: Pick<
    IntroSection,
    "eyebrow" | "heading" | "lead" | "description" | "action" | "image" | "vision" | "values"
  >;
  stats: StatItem[];
  servicesSection: Pick<ServicesSection, "eyebrow" | "heading" | "headingAccent" | "lead" | "action">;
  projectsSection: Pick<
    ProjectsSection,
    "eyebrow" | "heading" | "lead" | "locations" | "action" | "defaultActionLabel"
  >;
  whyVijayanth: Pick<
    WhyVijayanthSection,
    "eyebrow" | "heading" | "lead" | "image" | "locationCard" | "features"
  >;
  process: Pick<ProcessSection, "eyebrow" | "heading" | "lead" | "steps" | "image">;
  gallerySection: Pick<GallerySection, "eyebrow" | "heading" | "lead" | "action" | "visualDisclosure" | "items">;
  reviewsSection: Pick<ReviewsSection, "eyebrow" | "heading" | "lead" | "action">;
  contact: Pick<
    ContactSection,
    "eyebrow" | "heading" | "lead" | "addressLabel" | "primaryAction" | "secondaryAction" | "image"
  >;
}

export interface AboutPageEditorInput {
  seo: SeoMetadata;
  banner: Pick<PageBannerContent, "heading" | "lead">;
  story: Pick<AboutStorySection, "eyebrow" | "headingLead" | "headingAccent" | "description" | "image">;
  journey: Pick<AboutJourneySection, "eyebrow" | "headingLead" | "headingAccent" | "lead" | "milestones">;
  visionMission: Pick<
    AboutVisionMissionSection,
    "eyebrow" | "headingLead" | "headingAccent" | "image" | "items"
  >;
  commitments: Pick<AboutCommitmentsSection, "eyebrow" | "headingLead" | "headingAccent" | "lead" | "items">;
  contactCta?: ContactCtaOverride;
}

export type ServiceDetailInput = Pick<
  ServiceDetailContent,
  | "slug"
  | "eyebrow"
  | "heading"
  | "headingAccent"
  | "introduction"
  | "status"
  | "seo"
  | "features"
  | "approach"
  | "faqs"
> & {
  banner?: Pick<PageBannerContent, "heading" | "lead">;
  primaryAction?: ServiceDetailContent["primaryAction"];
  featuresEyebrow?: string;
  featuresHeading?: string;
  featuresLead?: string;
  approachEyebrow?: string;
  approachHeading?: string;
  approachLead?: string;
  projectsEyebrow?: string;
  projectsHeading?: string;
  interestHeading?: string;
  interestLead?: string;
};

export interface ServiceEditorItem {
  card: Pick<ServiceItem, "id" | "title" | "description" | "status" | "image">;
  detail: ServiceDetailInput | null;
}

/** Projects are strictly non-financial: there are no price, cost or payment fields. */
export type ProjectInput = Pick<
  ProjectItem,
  | "id"
  | "slug"
  | "title"
  | "location"
  | "category"
  | "status"
  | "projectType"
  | "summary"
  | "areaSqFt"
  | "completionYear"
  | "displayOrder"
  | "featured"
  | "image"
  | "snapshot"
  | "overview"
  | "highlights"
  | "gallery"
  | "locationDetails"
  | "faqs"
  | "seo"
>;

export type GalleryItemInput = Pick<
  PublicGalleryItem,
  "id" | "image" | "caption" | "category" | "isIllustrative"
>;

export interface GalleryPageEditorInput
  extends Pick<
    GalleryPageContent,
    "seo" | "eyebrow" | "heading" | "lead" | "visualDisclosure" | "allCategoriesLabel"
  > {
  banner: Pick<PageBannerContent, "heading" | "lead">;
  items: GalleryItemInput[];
}

export interface CareersInput extends Pick<CareersPageContent, "eyebrow" | "heading" | "lead"> {
  seo?: SeoMetadata;
  banner?: Pick<PageBannerContent, "heading" | "lead">;
  jobsEyebrow?: string;
  jobsHeading?: string;
  emptyHeading?: string;
  emptyLead?: string;
  enquiryHeading?: string;
  enquiryLead?: string;
  enquiryAction?: CareersPageContent["enquiryAction"];
  values: FeatureItem[];
  jobs: CareerJob[];
}

export type BlogArticleInput = BlogArticle;

export interface BlogCategoryInput {
  id: BlogCategory;
  label: string;
}

export interface BlogsPageEditorInput
  extends Pick<
    BlogsPageContent,
    | "seo"
    | "eyebrow"
    | "heading"
    | "lead"
    | "featuredLabel"
    | "libraryEyebrow"
    | "latestHeading"
    | "allCategoriesLabel"
    | "readMoreLabel"
    | "emptyHeading"
    | "emptyLead"
    | "loadMoreLabel"
    | "closingHeading"
    | "closingDescription"
    | "closingPrimaryAction"
    | "closingSecondaryAction"
  > {
  banner: Pick<PageBannerContent, "heading" | "lead">;
  categories: BlogCategoryInput[];
}

export interface DashboardCounts {
  projects: number;
  featuredProjects: number;
  galleryItems: number;
  blogs: { published: number; draft: number };
  careers: { published: number; draft: number; cultureCards: number };
  /** Enquiries are not stored yet: the contact form does not submit anywhere. */
  enquiries: number | null;
}

export interface AdminCredentialsInfo {
  username: string;
  updatedAt: string | null;
  source: "supabase" | "env";
}

export interface UpdateAdminCredentialsInput {
  currentPassword: string;
  username: string;
  newPassword: string;
  confirmPassword: string;
}
