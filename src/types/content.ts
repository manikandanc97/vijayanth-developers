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
  status?: string;
  image?: ImageAsset;
}

export interface NavItem {
  label: string;
  href?: string;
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
  /** WhatsApp number for enquiry links; falls back to `phone` when omitted. */
  whatsappNumber?: string;
  /** Pre-filled WhatsApp message. `{project}` is replaced with the project title. */
  whatsappMessage?: string;
  socialLinks: SocialLink[];
  navigation: NavItem[];
  headerAction: ActionLink;
  headerCallLabel: string;
  footer: FooterContent;
  /** Label shown next to any content flagged as placeholder. */
  placeholderLabel: string;
  seo: SeoMetadata;
}

export type ProjectGalleryCategory = "plots" | "customers" | "site";

export interface ProjectSnapshotItem {
  label: string;
  value: string;
}

export interface ProjectOverview {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ProjectHighlight {
  title: string;
  description?: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  category?: ProjectGalleryCategory;
}

export interface ProjectLandmark {
  name: string;
  distance?: string;
}

export interface ProjectLocationDetails {
  mapEmbedUrl?: string;
  landmarks?: ProjectLandmark[];
}

export interface ProjectFaqItem {
  question: string;
  answer: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  location?: string;
  category?: ProjectCategory;
  status?: ProjectStatus;
  projectType?: string;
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
  /** Optional extra non-financial specifications shown in the quick snapshot bar. */
  snapshot?: ProjectSnapshotItem[];
  /** Optional editorial overview section. */
  overview?: ProjectOverview;
  /** Optional key highlights & infrastructure cards. */
  highlights?: ProjectHighlight[];
  /** Optional project gallery photos with optional category tags. */
  gallery?: ProjectGalleryItem[];
  /** Optional map embed URL and nearby landmarks. */
  locationDetails?: ProjectLocationDetails;
  /** Optional project-specific FAQs. */
  faqs?: ProjectFaqItem[];
  /** Optional per-project SEO; defaults to "{title} | {brandName}" and the summary. */
  seo?: SeoMetadata;
}

/** Alias for the modular CMS-ready project model. */
export type Project = ProjectItem;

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

/** Per-page overrides for the shared closing ContactSection CTA banner. */
export type ContactCtaOverride = Partial<
  Pick<
    ContactSection,
    "eyebrow" | "heading" | "lead" | "primaryAction" | "secondaryAction" | "image" | "visualNote"
  >
>;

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
  contact: ContactSection;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageBannerContent {
  ariaLabel: string;
  breadcrumbs: BreadcrumbItem[];
  heading: string;
  lead: string;
}

export interface AboutStorySection {
  anchorId: string;
  eyebrow: string;
  headingLead: string;
  headingAccent: string;
  description: string;
  image: ImageAsset;
  visualNote?: string;
  placeholder?: boolean;
}

export interface AboutJourneyMilestone {
  id: string;
  badge: string;
  badgeTone: "primary" | "electric";
  title: string;
  description: string;
  image: ImageAsset;
  visualNote?: string;
}

export interface AboutJourneySection {
  anchorId: string;
  eyebrow: string;
  headingLead: string;
  headingAccent: string;
  lead: string;
  milestones: AboutJourneyMilestone[];
  placeholder?: boolean;
}

export type AboutVisionMissionIcon = "compass" | "target";

export interface AboutVisionMissionItem {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  icon: AboutVisionMissionIcon;
}

export interface AboutVisionMissionSection {
  anchorId: string;
  eyebrow: string;
  headingLead: string;
  headingAccent: string;
  image: ImageAsset;
  visualNote?: string;
  items: AboutVisionMissionItem[];
  draftNote?: string;
  placeholder?: boolean;
}

export type AboutCommitmentIcon =
  | "planning"
  | "communication"
  | "support"
  | "value";

export interface AboutCommitmentItem {
  id: string;
  title: string;
  description: string;
  icon: AboutCommitmentIcon;
}

export interface AboutCommitmentsSection {
  anchorId: string;
  eyebrow: string;
  headingLead: string;
  headingAccent: string;
  lead: string;
  items: AboutCommitmentItem[];
  draftNote?: string;
  placeholder?: boolean;
}

export interface AboutPageContent {
  seo: SeoMetadata;
  banner: PageBannerContent;
  story: AboutStorySection;
  journey: AboutJourneySection;
  visionMission: AboutVisionMissionSection;
  commitments: AboutCommitmentsSection;
  contactCta?: ContactCtaOverride;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type ServiceFeatureIcon =
  | "location"
  | "connectivity"
  | "information"
  | "potential"
  | "site"
  | "layout"
  | "roads"
  | "clarity"
  | "access"
  | "home"
  | "architecture"
  | "living"
  | "city"
  | "planning"
  | "design"
  | "communication"
  | "care"
  | "interest"
  | "verified"
  | "guidance"
  | "notice";

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon?: ServiceFeatureIcon;
}

/** Selects the page composition used to present a service. */
export type ServiceDetailTemplate =
  | "real-estate"
  | "plotted-development"
  | "residential-construction"
  | "apartment-sales";

export interface ServiceVisual {
  image: ImageAsset;
  visualNote?: string;
}

/** Shared, editable labels used across every service detail page. */
export interface ServiceDetailLabels {
  enquireAction: ActionLink;
  projectsAction: ActionLink;
  projectActionLabel: string;
  locationPending: string;
  confirmedRegionNote: string;
  faqEyebrow: string;
  faqHeading: string;
  faqLead: string;
  interestEyebrow: string;
}

export interface ServiceDetailContent {
  slug: string;
  template: ServiceDetailTemplate;
  seo: SeoMetadata;
  banner: PageBannerContent;
  eyebrow: string;
  heading: string;
  headingAccent?: string;
  introduction: string;
  image: ImageAsset;
  visualNote?: string;
  status?: string;
  primaryAction: ActionLink;
  /** Supporting imagery used by the page composition. */
  visuals?: ServiceVisual[];
  featuresEyebrow: string;
  featuresHeading: string;
  featuresLead: string;
  features: FeatureItem[];
  approachEyebrow: string;
  approachHeading: string;
  approachLead: string;
  approach: FeatureItem[];
  locations?: string[];
  relatedProjectSlugs?: string[];
  projectsEyebrow?: string;
  projectsHeading?: string;
  interestHeading?: string;
  interestLead?: string;
  faqs: FaqItem[];
  contactCta?: ContactCtaOverride;
}

/** Services has no overview screen (it is a nav dropdown); only shared detail labels are stored. */
export interface ServicesPageContent {
  detailLabels: ServiceDetailLabels;
}

export type GalleryCategory =
  | "land-developments"
  | "residential-construction"
  | "development-progress"
  | "project-photography";

export interface PublicGalleryItem extends GalleryItem {
  category: GalleryCategory;
}

export interface GalleryPageContent {
  seo: SeoMetadata;
  banner: PageBannerContent;
  eyebrow: string;
  heading: string;
  lead: string;
  visualDisclosure: string;
  allCategoriesLabel: string;
  categoryFilterLabel: string;
  openImageLabel: string;
  categories: { id: GalleryCategory; label: string }[];
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  items: PublicGalleryItem[];
  contactCta?: ContactCtaOverride;
}

export interface CareerJob {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experienceRequirements: string;
  description: string;
  applicationInstructions: string;
  status: PublicationStatus;
  displayOrder: number;
}

export interface CareersPageContent {
  seo: SeoMetadata;
  banner: PageBannerContent;
  eyebrow: string;
  heading: string;
  lead: string;
  values: FeatureItem[];
  jobsEyebrow: string;
  jobsHeading: string;
  emptyHeading: string;
  emptyLead: string;
  enquiryHeading: string;
  enquiryLead: string;
  enquiryAction: ActionLink;
  jobs: CareerJob[];
  contactCta?: ContactCtaOverride;
}

export interface ContactPageContent {
  seo: SeoMetadata;
  banner: PageBannerContent;
  eyebrow: string;
  heading: string;
  lead: string;
  formHeading: string;
  formLead: string;
  unavailableMessage: string;
  channels: ContactChannelLabels;
  form: ContactFormLabels;
}

/** Labels for the contact channel list; "pending" copy shows until `settings.contactVerified`. */
export interface ContactChannelLabels {
  regionLabel: string;
  phoneLabel: string;
  phonePending: string;
  emailLabel: string;
  emailPending: string;
  whatsappLabel: string;
  whatsappPending: string;
}

export interface ContactFormLabels {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  servicePlaceholder: string;
  project: string;
  projectPlaceholder: string;
  optionalHint: string;
  message: string;
  submit: string;
}

export type BlogCategory =
  | "real-estate"
  | "plotted-development"
  | "residential-construction"
  | "apartment-living"
  | "property-buying-guides";

/** Editorial state of CMS-managed records. Only `published` records reach public pages. */
export type PublicationStatus = "draft" | "published";

export type BlogContentBlock =
  | { id: string; type: "paragraph"; text: string }
  | { id: string; type: "heading"; text: string }
  | { id: string; type: "quote"; text: string }
  | { id: string; type: "list"; items: string[] };

export interface BlogChecklistItem {
  title: string;
  description: string;
}

export interface BlogArticleSection {
  id: string;
  heading: string;
  body: string;
  checklistItems?: BlogChecklistItem[];
}

export interface BlogKeyTakeaway {
  label: string;
  heading?: string;
  text: string;
}

export interface BlogSidebarCta {
  heading: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publicationDate: string;
  readingTimeMinutes: number;
  image: ImageAsset;
  authorName?: string;
  authorRole?: string;
  introParagraph?: string;
  sections?: BlogArticleSection[];
  keyTakeaway?: BlogKeyTakeaway;
  sidebarCta?: BlogSidebarCta;
  body: BlogContentBlock[];
  relatedSlugs: string[];
  status: PublicationStatus;
  featured: boolean;
  displayOrder: number;
  seo: SeoMetadata;
}

export interface BlogsPageContent {
  seo: SeoMetadata;
  banner: PageBannerContent;
  eyebrow: string;
  heading: string;
  lead: string;
  featuredLabel: string;
  libraryEyebrow: string;
  latestHeading: string;
  allCategoriesLabel: string;
  categoryFilterLabel: string;
  readMoreLabel: string;
  readingTimeSuffix: string;
  relatedEyebrow: string;
  relatedHeading: string;
  emptyHeading: string;
  emptyLead: string;
  loadMoreLabel?: string;
  closingHeading?: string;
  closingDescription?: string;
  closingPrimaryAction?: ActionLink;
  closingSecondaryAction?: ActionLink;
  categories: { id: BlogCategory; label: string }[];
  contactCta?: ContactCtaOverride;
}

/** Shared, editable labels for the projects listing and project detail pages. */
export interface ProjectLabels {
  allProjects: string;
  statusFilterLabel: string;
  locationFilter: string;
  allLocations: string;
  locationPending: string;
  statusPending: string;
  locationLabel: string;
  projectTypeLabel: string;
  statusLabel: string;
  viewProject: string;
  enquire: string;
  requestSiteVisit: string;
  whatsappEnquire: string;
  projectBadge: string;
  overviewEyebrow: string;
  overviewHeading: string;
  highlightsEyebrow: string;
  highlightsHeading: string;
  locationEyebrow: string;
  locationHeading: string;
  landmarksHeading: string;
  galleryHeading: string;
  faqEyebrow: string;
  /** Appended to the project title, e.g. "Sri Sakthi Nagar questions". */
  faqHeadingSuffix: string;
  exploreOtherEyebrow: string;
  exploreOtherHeading: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
}

export interface ProjectsPageContent {
  seo: SeoMetadata;
  banner: PageBannerContent;
  eyebrow: string;
  heading: string;
  lead: string;
  emptyHeading: string;
  emptyLead: string;
  labels: ProjectLabels;
  contactCta?: ContactCtaOverride;
}

export interface PublicPagesContent {
  services: ServicesPageContent;
  serviceDetails: ServiceDetailContent[];
  projects: ProjectsPageContent;
  gallery: GalleryPageContent;
  careers: CareersPageContent;
  blogs: BlogsPageContent;
  contact: ContactPageContent;
}

export interface SiteContent {
  settings: SiteSettings;
  home: HomePageContent;
  about: AboutPageContent;
  projects: ProjectItem[];
  services: ServiceItem[];
  blogArticles: BlogArticle[];
  publicPages: PublicPagesContent;
}
