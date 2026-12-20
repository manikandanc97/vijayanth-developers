import "server-only";
import { randomUUID } from "node:crypto";
import { readContentForEditing, updateContent } from "@/lib/data/cms-store";
import {
  action,
  assertNonFinancial,
  assertUnique,
  bool,
  CmsValidationError,
  faqItem,
  featureItem,
  image,
  imageSrc,
  int,
  list,
  obj,
  oneOf,
  optHttpsUrl,
  optOneOf,
  optStr,
  recordId,
  seo,
  slug,
  str,
  toSlug,
} from "@/lib/admin/validation";
import type {
  AboutPageEditorInput,
  BlogArticleInput,
  BlogCategoryInput,
  BlogsPageEditorInput,
  CareersInput,
  DashboardCounts,
  GalleryItemInput,
  GalleryPageEditorInput,
  HomePageEditorInput,
  ProjectInput,
  ServiceEditorItem,
  SettingsInput,
} from "@/types/admin";
import type {
  AboutCommitmentIcon,
  AboutValueIcon,
  AboutVisionMissionIcon,
  BlogArticle,
  BlogCategory,
  BlogContentBlock,
  CareerJob,
  GalleryCategory,
  GalleryGridPlacement,
  ProcessStepIcon,
  ProjectCategory,
  ProjectGalleryCategory,
  ProjectItem,
  ProjectStatus,
  PublicGalleryItem,
  SiteContent,
  SocialPlatform,
  WhyVijayanthIcon,
} from "@/types/content";

/*
 * Admin data access: validates admin input and applies it through the CMS store.
 * Callers (Server Actions) must authenticate first. Swapping the store for Supabase leaves
 * these function signatures unchanged.
 */

const PROJECT_STATUSES = ["ongoing", "completed", "upcoming"] as const satisfies readonly ProjectStatus[];
const PROJECT_CATEGORIES = ["residential", "commercial", "mixed-use", "infrastructure"] as const satisfies readonly ProjectCategory[];
const PROJECT_GALLERY_CATEGORIES = ["plots", "customers", "site"] as const satisfies readonly ProjectGalleryCategory[];
const GALLERY_CATEGORIES = [
  "land-developments",
  "residential-construction",
  "development-progress",
  "project-photography",
] as const satisfies readonly GalleryCategory[];
const BLOG_CATEGORIES = [
  "real-estate",
  "plotted-development",
  "residential-construction",
  "apartment-living",
  "property-buying-guides",
] as const satisfies readonly BlogCategory[];
const PUBLICATION_STATUSES = ["draft", "published"] as const;
const SOCIAL_PLATFORMS = ["facebook", "instagram", "linkedin", "youtube"] as const satisfies readonly SocialPlatform[];
const ABOUT_VALUE_ICONS = ["land", "location", "building"] as const satisfies readonly AboutValueIcon[];
const VISION_ICONS = ["compass", "target"] as const satisfies readonly AboutVisionMissionIcon[];
const COMMITMENT_ICONS = ["planning", "communication", "support", "value"] as const satisfies readonly AboutCommitmentIcon[];
const WHY_ICONS = ["planning", "region", "future"] as const satisfies readonly WhyVijayanthIcon[];
const PROCESS_ICONS = ["study", "planning", "execution", "support"] as const satisfies readonly ProcessStepIcon[];
const BADGE_TONES = ["primary", "electric"] as const;
const DEFAULT_GALLERY_PLACEMENT: GalleryGridPlacement = "slot-5-mid-center";

const newId = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;

function findOrFail<T>(items: T[], predicate: (item: T) => boolean, label: string): T {
  const item = items.find(predicate);
  if (!item) throw new CmsValidationError(`${label} was not found. Reload the page and try again.`);
  return item;
}

// ---- Reads ------------------------------------------------------------------

export async function getEditableContent(): Promise<SiteContent> {
  return readContentForEditing();
}

export async function getDashboardCounts(): Promise<DashboardCounts> {
  const content = await readContentForEditing();
  const jobs = content.publicPages.careers.jobs;
  return {
    projects: content.projects.length,
    featuredProjects: content.projects.filter((project) => project.featured).length,
    galleryItems: content.publicPages.gallery.items.length,
    blogs: {
      published: content.blogArticles.filter((article) => article.status === "published").length,
      draft: content.blogArticles.filter((article) => article.status === "draft").length,
    },
    careers: {
      published: jobs.filter((job) => job.status === "published").length,
      draft: jobs.filter((job) => job.status === "draft").length,
      cultureCards: content.publicPages.careers.values.length,
    },
    enquiries: null,
  };
}

// ---- Global settings --------------------------------------------------------

export async function saveSettings(raw: unknown): Promise<void> {
  const input = obj(raw, "Settings") as Partial<Record<keyof SettingsInput, unknown>>;
  const footer = obj(input.footer, "Footer");
  const socialLinks = list(input.socialLinks, "Social links", (item, path) => {
    const link = obj(item, path);
    const verified = bool(link.verified, `${path} verified`);
    const linkHref = optHttpsUrl(link.href, `${path} URL`);
    if (verified && !linkHref) throw new CmsValidationError(`${path}: add an https:// URL before marking it verified`);
    return {
      platform: oneOf(link.platform, `${path} platform`, SOCIAL_PLATFORMS),
      label: str(link.label, `${path} label`, { max: 120 }),
      href: linkHref,
      verified,
    };
  }, { max: SOCIAL_PLATFORMS.length });
  assertUnique(socialLinks, (link) => link.platform, "Social links");

  const whatsappNumber = optStr(input.whatsappNumber, "WhatsApp number", 30);
  if (whatsappNumber && whatsappNumber.replace(/\D/g, "").length < 10) {
    throw new CmsValidationError("WhatsApp number: include the country code and at least 10 digits");
  }
  const siteUrl = optHttpsUrl(input.siteUrl, "Site URL");
  if (!siteUrl) throw new CmsValidationError("Site URL: is required");
  const email = str(input.email, "Email", { max: 160 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new CmsValidationError("Email: enter a valid address");

  const parsed = {
    brandName: str(input.brandName, "Brand name", { max: 120 }),
    tagline: str(input.tagline, "Tagline", { max: 240 }),
    siteUrl,
    email,
    phone: str(input.phone, "Phone", { max: 30 }),
    contactVerified: bool(input.contactVerified, "Contact verified"),
    regionLabel: optStr(input.regionLabel, "Region label", 120),
    address: str(input.address, "Address", { max: 400 }),
    businessHours: str(input.businessHours, "Business hours", { max: 160 }),
    whatsappNumber,
    whatsappMessage: optStr(input.whatsappMessage, "WhatsApp message", 300),
    headerCallLabel: str(input.headerCallLabel, "Header call label", { max: 60 }),
    seo: seo(input.seo, "Default SEO"),
  };

  const headerAction = input.headerAction ? obj(input.headerAction, "Header button") : undefined;
  const logosInput = input.logos ? obj(input.logos, "Brand logos") : undefined;
  const quickLinks = footer.quickLinks
    ? list(footer.quickLinks, "Footer quick links", (item, path) => {
        const entry = obj(item, path);
        return action(entry, path);
      }, { max: 12 })
    : undefined;
  const developmentLinks = footer.developmentLinks
    ? list(footer.developmentLinks, "Footer development links", (item, path) => {
        const entry = obj(item, path);
        return action(entry, path);
      }, { max: 12 })
    : undefined;
  const contactPageInput = input.contactPage ? obj(input.contactPage, "Contact page") : undefined;

  await updateContent((draft) => {
    const settings = draft.settings;
    Object.assign(settings, parsed);
    if (logosInput) {
      settings.logos = {
        gold: logosInput.gold ? image(logosInput.gold, "Logo (gold)") : settings.logos.gold,
        green: logosInput.green ? image(logosInput.green, "Logo (green)") : settings.logos.green,
      };
    }
    if (headerAction) {
      settings.headerAction = action(headerAction, "Header button", settings.headerAction);
    }
    settings.socialLinks = socialLinks.map((link) => {
      const existing = settings.socialLinks.find((item) => item.platform === link.platform);
      return { ...existing, ...link };
    });
    settings.footer = {
      ...settings.footer,
      description: str(footer.description, "Footer description", { max: 500 }),
      navigationHeading: str(footer.navigationHeading, "Footer links heading", { max: 80 }),
      developmentsHeading: str(footer.developmentsHeading, "Footer developments heading", { max: 80 }),
      contactHeading: str(footer.contactHeading, "Footer contact heading", { max: 80 }),
      copyrightName: str(footer.copyrightName, "Copyright name", { max: 120 }),
      ...(quickLinks ? { quickLinks } : {}),
      ...(developmentLinks ? { developmentLinks } : {}),
    };
    if (contactPageInput) {
      const contact = draft.publicPages.contact;
      const banner = contactPageInput.banner ? obj(contactPageInput.banner, "Contact banner") : undefined;
      if (contactPageInput.seo) contact.seo = seo(contactPageInput.seo, "Contact SEO");
      if (banner) {
        contact.banner = {
          ...contact.banner,
          heading: str(banner.heading, "Contact banner heading", { max: 160 }),
          lead: str(banner.lead, "Contact banner lead", { max: 500 }),
        };
      }
      contact.eyebrow = str(contactPageInput.eyebrow, "Contact eyebrow", { max: 80 });
      contact.heading = str(contactPageInput.heading, "Contact heading", { max: 160 });
      contact.lead = str(contactPageInput.lead, "Contact lead", { max: 600 });
      contact.formHeading = str(contactPageInput.formHeading, "Contact form heading", { max: 160 });
      contact.formLead = str(contactPageInput.formLead, "Contact form lead", { max: 600 });
      contact.unavailableMessage = str(contactPageInput.unavailableMessage, "Unavailable message", { max: 400 });
    }
  }, { syncTables: ["site_settings"] });
}

// ---- Home Page (1:1 with public `/`) ---------------------------------------

export async function saveHomePage(raw: unknown): Promise<void> {
  const input = obj(raw, "Home page") as Partial<Record<keyof HomePageEditorInput, unknown>>;
  const homeSeo = seo(input.seo, "Home SEO");

  const heroSlides = list(input.heroSlides, "Hero slides", (item, path) => {
    const slide = obj(item, path);
    return {
      id: recordId(slide.id, `${path} id`),
      eyebrow: str(slide.eyebrow, `${path} eyebrow`, { max: 120 }),
      headlineLead: str(slide.headlineLead, `${path} headline`, { max: 160 }),
      headlineAccent: str(slide.headlineAccent, `${path} headline accent`, { max: 160 }),
      description: str(slide.description, `${path} description`, { max: 500 }),
      primaryAction: obj(slide.primaryAction, `${path} primary button`),
      secondaryAction: obj(slide.secondaryAction, `${path} secondary button`),
      image: image(slide.image, path),
    };
  }, { min: 1, max: 8 });
  assertUnique(heroSlides, (slide) => slide.id, "Hero slides");

  const intro = obj(input.intro, "Intro");
  const vision = obj(intro.vision, "Intro vision card");
  const introAction = intro.action ? obj(intro.action, "Intro button") : undefined;
  const introValues = list(intro.values, "Intro values", (item, path) => {
    const value = obj(item, path);
    return {
      id: recordId(value.id, `${path} id`),
      label: str(value.label, `${path} label`, { max: 120 }),
      icon: oneOf(value.icon, `${path} icon`, ABOUT_VALUE_ICONS),
    };
  }, { max: 6 });

  const stats = list(input.stats, "Stats", (item, path) => {
    const stat = obj(item, path);
    return {
      id: recordId(stat.id, `${path} id`),
      value: str(stat.value, `${path} value`, { max: 20 }),
      isMinimum: bool(stat.isMinimum, `${path} "plus" marker`),
      label: str(stat.label, `${path} label`, { max: 80 }),
      description: str(stat.description, `${path} description`, { max: 200 }),
    };
  }, { max: 8 });

  const servicesSection = obj(input.servicesSection, "Services section");
  const projectsSection = obj(input.projectsSection, "Projects section");
  const why = obj(input.whyVijayanth, "Why Vijayanth");
  const locationCard = obj(why.locationCard, "Location card");
  const whyFeatures = list(why.features, "Why features", (item, path) => {
    const entry = obj(item, path);
    return {
      id: recordId(entry.id, `${path} id`),
      title: str(entry.title, `${path} title`, { max: 120 }),
      description: str(entry.description, `${path} description`, { max: 500 }),
      icon: oneOf(entry.icon, `${path} icon`, WHY_ICONS),
    };
  }, { max: 8 });

  const process = obj(input.process, "Process");
  const processSteps = list(process.steps, "Process steps", (item, path) => {
    const entry = obj(item, path);
    return {
      id: recordId(entry.id, `${path} id`),
      stepNumber: str(entry.stepNumber, `${path} step number`, { max: 10 }),
      title: str(entry.title, `${path} title`, { max: 120 }),
      description: str(entry.description, `${path} description`, { max: 500 }),
      icon: oneOf(entry.icon, `${path} icon`, PROCESS_ICONS),
    };
  }, { max: 8 });

  const gallerySection = obj(input.gallerySection, "Gallery section");
  const galleryItems = list(gallerySection.items, "Homepage gallery items", (item, path) => {
    const entry = obj(item, path);
    return {
      id: recordId(entry.id, `${path} id`),
      caption: str(entry.caption, `${path} caption`, { max: 160 }),
      image: image(entry.image, path),
      isIllustrative: bool(entry.isIllustrative, `${path} illustrative`),
      placement: oneOf(
        entry.placement ?? DEFAULT_GALLERY_PLACEMENT,
        `${path} placement`,
        [
          "slot-1-tall-left",
          "slot-2-top-mid",
          "slot-3-wide-top-right",
          "slot-4-mid-left",
          "slot-5-mid-center",
          "slot-6-tall-right",
          "slot-7-wide-bottom-left",
          "slot-8-bottom-center",
        ] as const
      ),
    };
  }, { max: 12 });

  const reviewsSection = obj(input.reviewsSection, "Reviews section");
  const contact = obj(input.contact, "Closing CTA");

  await updateContent((draft) => {
    const { home } = draft;
    home.seo = homeSeo;
    home.hero.slides = heroSlides.map((slide) => {
      const existing = home.hero.slides.find((item) => item.id === slide.id);
      return {
        ...existing,
        ...slide,
        primaryAction: action(slide.primaryAction, "Hero primary button", existing?.primaryAction),
        secondaryAction: action(slide.secondaryAction, "Hero secondary button", existing?.secondaryAction, { optionalHref: true }),
      };
    });
    Object.assign(home.intro, {
      eyebrow: str(intro.eyebrow, "Intro eyebrow", { max: 80 }),
      heading: str(intro.heading, "Intro heading", { max: 200 }),
      lead: optStr(intro.lead, "Intro lead", 400),
      description: str(intro.description, "Intro description", { max: 1500 }),
      ...(introAction ? { action: action(introAction, "Intro button", home.intro.action) } : {}),
      image: image(intro.image, "Intro"),
      vision: {
        eyebrow: str(vision.eyebrow, "Vision eyebrow", { max: 80 }),
        heading: str(vision.heading, "Vision heading", { max: 200 }),
        description: str(vision.description, "Vision description", { max: 500 }),
      },
      values: introValues,
    });
    home.stats.items = stats;
    Object.assign(home.services, {
      eyebrow: str(servicesSection.eyebrow, "Services eyebrow", { max: 80 }),
      heading: str(servicesSection.heading, "Services heading", { max: 200 }),
      headingAccent: optStr(servicesSection.headingAccent, "Services heading accent", 120),
      lead: optStr(servicesSection.lead, "Services lead", 500),
      action: action(servicesSection.action, "Services button", home.services.action),
    });
    Object.assign(home.projects, {
      eyebrow: str(projectsSection.eyebrow, "Projects eyebrow", { max: 80 }),
      heading: str(projectsSection.heading, "Projects heading", { max: 200 }),
      lead: optStr(projectsSection.lead, "Projects lead", 500),
      locations: list(projectsSection.locations, "Project locations", (item, path) => str(item, path, { max: 100 }), { max: 20 }),
      action: action(projectsSection.action, "Projects button", home.projects.action),
      defaultActionLabel: str(projectsSection.defaultActionLabel, "Project card button label", { max: 60 }),
    });
    Object.assign(home.whyVijayanth, {
      eyebrow: str(why.eyebrow, "Why Vijayanth eyebrow", { max: 80 }),
      heading: str(why.heading, "Why Vijayanth heading", { max: 200 }),
      lead: optStr(why.lead, "Why Vijayanth lead", 600),
      image: image(why.image, "Why Vijayanth"),
      locationCard: {
        title: str(locationCard.title, "Location card title", { max: 120 }),
        subtitle: str(locationCard.subtitle, "Location card subtitle", { max: 160 }),
      },
      features: whyFeatures,
    });
    Object.assign(home.process, {
      eyebrow: str(process.eyebrow, "Process eyebrow", { max: 80 }),
      heading: str(process.heading, "Process heading", { max: 200 }),
      lead: optStr(process.lead, "Process lead", 500),
      steps: processSteps,
      ...(process.image ? { image: image(process.image, "Process") } : {}),
    });
    Object.assign(home.gallery, {
      eyebrow: str(gallerySection.eyebrow, "Gallery eyebrow", { max: 80 }),
      heading: str(gallerySection.heading, "Gallery heading", { max: 200 }),
      lead: optStr(gallerySection.lead, "Gallery lead", 500),
      visualDisclosure: str(gallerySection.visualDisclosure, "Visual disclosure", { max: 300 }),
      action: action(gallerySection.action, "Gallery button", home.gallery.action),
      items: galleryItems.map((item, index) => {
        const existing = home.gallery.items.find((entry) => entry.id === item.id);
        return {
          ...existing,
          ...item,
          visualNote: item.isIllustrative ? existing?.visualNote ?? "Illustrative Visual" : undefined,
          displayOrder: index + 1,
        };
      }),
    });
    Object.assign(home.reviews, {
      eyebrow: str(reviewsSection.eyebrow, "Reviews eyebrow", { max: 80 }),
      heading: str(reviewsSection.heading, "Reviews heading", { max: 200 }),
      lead: optStr(reviewsSection.lead, "Reviews lead", 500),
      action: action(reviewsSection.action, "Reviews button", home.reviews.action),
    });
    Object.assign(home.contact, {
      eyebrow: optStr(contact.eyebrow, "Closing CTA eyebrow", 80),
      heading: str(contact.heading, "Closing CTA heading", { max: 200 }),
      lead: optStr(contact.lead, "Closing CTA lead", 600),
      addressLabel: str(contact.addressLabel, "Closing CTA address label", { max: 80 }),
      primaryAction: action(contact.primaryAction, "Closing CTA primary button", home.contact.primaryAction),
      secondaryAction: action(contact.secondaryAction, "Closing CTA secondary button", home.contact.secondaryAction, { optionalHref: true }),
      ...(contact.image ? { image: image(contact.image, "Closing CTA") } : {}),
    });
  }, { syncTables: [] });
}

// ---- About Page (1:1 with public `/about`) ---------------------------------

export async function saveAboutPage(raw: unknown): Promise<void> {
  const input = obj(raw, "About page") as Partial<Record<keyof AboutPageEditorInput, unknown>>;
  const aboutSeo = seo(input.seo, "About SEO");
  const banner = obj(input.banner, "About banner");
  const story = obj(input.story, "Company story");
  const journey = obj(input.journey, "Journey");
  const milestones = list(journey.milestones, "Milestones", (item, path) => {
    const entry = obj(item, path);
    return {
      id: recordId(entry.id, `${path} id`),
      badge: str(entry.badge, `${path} badge`, { max: 40 }),
      badgeTone: oneOf(entry.badgeTone, `${path} badge tone`, BADGE_TONES),
      title: str(entry.title, `${path} title`, { max: 160 }),
      description: str(entry.description, `${path} description`, { max: 600 }),
      image: image(entry.image, path),
    };
  }, { max: 12 });

  const visionMission = obj(input.visionMission, "Vision & mission");
  const vmItems = list(visionMission.items, "Vision & mission items", (item, path) => {
    const entry = obj(item, path);
    return {
      id: recordId(entry.id, `${path} id`),
      eyebrow: str(entry.eyebrow, `${path} eyebrow`, { max: 80 }),
      heading: str(entry.heading, `${path} heading`, { max: 240 }),
      description: str(entry.description, `${path} description`, { max: 500 }),
      icon: oneOf(entry.icon, `${path} icon`, VISION_ICONS),
    };
  }, { max: 4 });

  const commitments = obj(input.commitments, "Commitments");
  const commitmentItems = list(commitments.items, "Commitments", (item, path) => {
    const entry = obj(item, path);
    return {
      id: recordId(entry.id, `${path} id`),
      title: str(entry.title, `${path} title`, { max: 120 }),
      description: str(entry.description, `${path} description`, { max: 500 }),
      icon: oneOf(entry.icon, `${path} icon`, COMMITMENT_ICONS),
    };
  }, { max: 8 });

  const ctaInput = input.contactCta ? obj(input.contactCta, "About CTA override") : undefined;

  await updateContent((draft) => {
    const { about } = draft;
    about.seo = aboutSeo;
    about.banner = {
      ...about.banner,
      heading: str(banner.heading, "About banner heading", { max: 160 }),
      lead: str(banner.lead, "About banner lead", { max: 500 }),
    };
    Object.assign(about.story, {
      eyebrow: str(story.eyebrow, "Story eyebrow", { max: 80 }),
      headingLead: str(story.headingLead, "Story heading", { max: 160 }),
      headingAccent: str(story.headingAccent, "Story heading accent", { max: 160 }),
      description: str(story.description, "Story description", { max: 2000 }),
      image: image(story.image, "Story"),
    });
    Object.assign(about.journey, {
      eyebrow: str(journey.eyebrow, "Journey eyebrow", { max: 80 }),
      headingLead: str(journey.headingLead, "Journey heading", { max: 160 }),
      headingAccent: str(journey.headingAccent, "Journey heading accent", { max: 160 }),
      lead: str(journey.lead, "Journey lead", { max: 600 }),
      milestones: milestones.map((milestone) => {
        const existing = about.journey.milestones.find((item) => item.id === milestone.id);
        return { ...existing, ...milestone };
      }),
    });
    Object.assign(about.visionMission, {
      eyebrow: str(visionMission.eyebrow, "Vision & mission eyebrow", { max: 80 }),
      headingLead: str(visionMission.headingLead, "Vision & mission heading", { max: 160 }),
      headingAccent: str(visionMission.headingAccent, "Vision & mission heading accent", { max: 160 }),
      image: image(visionMission.image, "Vision & mission"),
      items: vmItems,
    });
    Object.assign(about.commitments, {
      eyebrow: str(commitments.eyebrow, "Commitments eyebrow", { max: 80 }),
      headingLead: str(commitments.headingLead, "Commitments heading", { max: 160 }),
      headingAccent: str(commitments.headingAccent, "Commitments heading accent", { max: 160 }),
      lead: str(commitments.lead, "Commitments lead", { max: 500 }),
      items: commitmentItems,
    });
    if (ctaInput) {
      about.contactCta = {
        ...about.contactCta,
        eyebrow: optStr(ctaInput.eyebrow, "About CTA eyebrow", 80),
        heading: optStr(ctaInput.heading, "About CTA heading", 200),
        lead: optStr(ctaInput.lead, "About CTA lead", 600),
      };
    }
  }, { syncTables: [] });
}

// ---- Services ---------------------------------------------------------------

export async function saveServices(raw: unknown): Promise<void> {
  const items = list(raw, "Services", (item, path) => {
    const entry = obj(item, path) as Partial<Record<keyof ServiceEditorItem, unknown>>;
    const card = obj(entry.card, `${path} card`);
    const detail = entry.detail ? obj(entry.detail, `${path} page`) : null;
    const title = str(card.title, `${path} title`, { max: 120 });
    return {
      card: {
        id: recordId(card.id, `${path} id`),
        title,
        description: str(card.description, `${title} description`, { max: 600 }),
        status: optStr(card.status, `${title} status`, 40),
        image: image(card.image, title),
      },
      detail: detail && {
        slug: slug(detail.slug, `${title} slug`),
        eyebrow: str(detail.eyebrow, `${title} page eyebrow`, { max: 80 }),
        heading: str(detail.heading, `${title} page heading`, { max: 160 }),
        headingAccent: optStr(detail.headingAccent, `${title} heading accent`, 160),
        introduction: str(detail.introduction, `${title} introduction`, { max: 2000 }),
        status: optStr(detail.status, `${title} page status`, 40),
        seo: seo(detail.seo, `${title} SEO`),
        banner: detail.banner ? obj(detail.banner, `${title} banner`) : undefined,
        primaryAction: detail.primaryAction ? obj(detail.primaryAction, `${title} primary action`) : undefined,
        featuresEyebrow: optStr(detail.featuresEyebrow, `${title} features eyebrow`, 80),
        featuresHeading: optStr(detail.featuresHeading, `${title} features heading`, 160),
        featuresLead: optStr(detail.featuresLead, `${title} features lead`, 500),
        features: list(detail.features, `${title} features`, featureItem, { max: 12 }),
        approachEyebrow: optStr(detail.approachEyebrow, `${title} approach eyebrow`, 80),
        approachHeading: optStr(detail.approachHeading, `${title} approach heading`, 160),
        approachLead: optStr(detail.approachLead, `${title} approach lead`, 500),
        approach: list(detail.approach, `${title} approach`, featureItem, { max: 12 }),
        projectsEyebrow: optStr(detail.projectsEyebrow, `${title} projects eyebrow`, 80),
        projectsHeading: optStr(detail.projectsHeading, `${title} projects heading`, 160),
        interestHeading: optStr(detail.interestHeading, `${title} interest heading`, 160),
        interestLead: optStr(detail.interestLead, `${title} interest lead`, 500),
        faqs: list(detail.faqs, `${title} FAQs`, faqItem, { max: 20 }),
      },
    };
  }, { max: 8 });

  await updateContent((draft) => {
    for (const { card, detail } of items) {
      const service = findOrFail(draft.services, (item) => item.id === card.id, `Service "${card.title}"`);
      Object.assign(service, card);
      if (!detail) continue;
      const page = findOrFail(
        draft.publicPages.serviceDetails,
        (item) => item.slug === detail.slug,
        `Service page "${detail.slug}"`
      );
      const { banner, primaryAction, ...rest } = detail;
      Object.assign(page, Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined)));
      if (banner) {
        page.banner = {
          ...page.banner,
          heading: str(banner.heading, `${card.title} banner heading`, { max: 160 }),
          lead: str(banner.lead, `${card.title} banner lead`, { max: 500 }),
        };
      }
      if (primaryAction) {
        page.primaryAction = action(primaryAction, `${card.title} primary button`, page.primaryAction);
      }
    }
  }, { syncTables: ["services"] });
}

// ---- Projects ---------------------------------------------------------------

function parseProject(raw: unknown): ProjectInput {
  const input = obj(raw, "Project");
  const title = str(input.title, "Title", { max: 140 });
  const summary = optStr(input.summary, "Summary", 600);
  assertNonFinancial(summary, "Summary");

  const snapshot = list(input.snapshot, "Snapshot", (item, path) => {
    const entry = obj(item, path);
    const result = { label: str(entry.label, `${path} label`, { max: 60 }), value: str(entry.value, `${path} value`, { max: 120 }) };
    assertNonFinancial(result.label, `${path} label`);
    assertNonFinancial(result.value, `${path} value`);
    return result;
  }, { max: 12 });

  const overviewInput = input.overview ? obj(input.overview, "Overview") : undefined;
  const overviewParagraphs = list(overviewInput?.paragraphs, "Overview paragraphs", (item, path) => str(item, path, { max: 2000 }), { max: 10 });
  const overviewBullets = list(overviewInput?.bullets, "Overview bullets", (item, path) => str(item, path, { max: 300 }), { max: 20 });

  const highlights = list(input.highlights, "Highlights", (item, path) => {
    const entry = obj(item, path);
    const result = { title: str(entry.title, `${path} title`, { max: 120 }), description: optStr(entry.description, `${path} description`, 500) };
    assertNonFinancial(result.title, `${path} title`);
    return result;
  }, { max: 16 });

  const gallery = list(input.gallery, "Gallery", (item, path) => {
    const entry = obj(item, path);
    return {
      src: imageSrc(entry.src, `${path} image path`),
      alt: str(entry.alt, `${path} alt text`, { max: 250 }),
      category: optOneOf(entry.category, `${path} category`, PROJECT_GALLERY_CATEGORIES),
    };
  }, { max: 60 });

  const location = input.locationDetails ? obj(input.locationDetails, "Location details") : {};
  const landmarks = list(location.landmarks, "Landmarks", (item, path) => {
    const entry = obj(item, path);
    return { name: str(entry.name, `${path} name`, { max: 120 }), distance: optStr(entry.distance, `${path} distance`, 40) };
  }, { max: 20 });
  const mapEmbedUrl = optHttpsUrl(location.mapEmbedUrl, "Map embed URL");
  if (mapEmbedUrl && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(mapEmbedUrl)) {
    throw new CmsValidationError("Map embed URL: use a Google Maps “Embed a map” link (https://www.google.com/maps/embed?…)");
  }

  const faqs = list(input.faqs, "FAQs", (item, path) => {
    const entry = obj(item, path);
    return { question: str(entry.question, `${path} question`, { max: 250 }), answer: str(entry.answer, `${path} answer`, { max: 1500 }) };
  }, { max: 20 });

  const seoInput = input.seo ? obj(input.seo, "SEO") : {};
  const seoTitle = optStr(seoInput.title, "SEO title", 120);
  const seoDescription = optStr(seoInput.description, "SEO description", 320);

  return {
    id: str(input.id, "Id", { required: false, max: 120 }),
    slug: input.slug ? slug(input.slug, "URL slug") : toSlug(title),
    title,
    location: optStr(input.location, "Location", 120),
    category: optOneOf(input.category, "Category", PROJECT_CATEGORIES),
    status: optOneOf(input.status, "Status", PROJECT_STATUSES),
    projectType: optStr(input.projectType, "Project type", 80),
    summary,
    areaSqFt: optStr(input.areaSqFt, "Total area", 40),
    completionYear: optStr(input.completionYear, "Completion year", 20),
    displayOrder: int(input.displayOrder, "Display order", 0, 10_000),
    featured: bool(input.featured, "Featured"),
    image: image(input.image, "Cover"),
    snapshot: snapshot.length ? snapshot : undefined,
    overview: overviewParagraphs.length || overviewBullets.length
      ? { heading: optStr(overviewInput?.heading, "Overview heading", 160), paragraphs: overviewParagraphs, bullets: overviewBullets.length ? overviewBullets : undefined }
      : undefined,
    highlights: highlights.length ? highlights : undefined,
    gallery: gallery.length ? gallery : undefined,
    locationDetails: mapEmbedUrl || landmarks.length ? { mapEmbedUrl, landmarks: landmarks.length ? landmarks : undefined } : undefined,
    faqs: faqs.length ? faqs : undefined,
    seo: seoTitle && seoDescription ? { title: seoTitle, description: seoDescription } : undefined,
  };
}

/** Creates (empty id) or updates a project. Returns the saved project's id. */
export async function upsertProject(raw: unknown): Promise<string> {
  const parsed = parseProject(raw);
  if (!parsed.slug) throw new CmsValidationError("URL slug: is required");
  let savedId = parsed.id;

  await updateContent((draft) => {
    const clash = draft.projects.find((project) => project.slug === parsed.slug && project.id !== parsed.id);
    if (clash) throw new CmsValidationError(`URL slug: "${parsed.slug}" is already used by ${clash.title}`);

    if (!parsed.id) {
      savedId = draft.projects.some((project) => project.id === parsed.slug) ? newId(parsed.slug) : parsed.slug;
      const created: ProjectItem = { ...parsed, id: savedId, action: { label: "View Project", href: `/projects/${parsed.slug}` } };
      draft.projects.push(created);
      return;
    }

    const index = draft.projects.findIndex((project) => project.id === parsed.id);
    if (index === -1) throw new CmsValidationError("Project was not found. Reload the page and try again.");
    const existing = draft.projects[index];
    const updated: ProjectItem = { ...existing, ...parsed };
    if (existing.action?.href === `/projects/${existing.slug}`) {
      updated.action = { ...existing.action, href: `/projects/${parsed.slug}` };
    }
    draft.projects[index] = updated;
  }, { syncTables: ["projects"] });

  return savedId;
}

export async function deleteProject(id: string): Promise<void> {
  const projectId = recordId(id, "Project id");
  await updateContent((draft) => {
    const project = findOrFail(draft.projects, (item) => item.id === projectId, "Project");
    draft.projects = draft.projects.filter((item) => item.id !== projectId);
    for (const service of draft.publicPages.serviceDetails) {
      service.relatedProjectSlugs = service.relatedProjectSlugs?.filter((projectSlug) => projectSlug !== project.slug);
    }
  }, { syncTables: ["projects", "services"] });
}

// ---- Gallery ----------------------------------------------------------------

export async function saveGallery(raw: unknown): Promise<void> {
  const items = list(raw, "Gallery", (item, path) => {
    const entry = obj(item, path) as Partial<Record<keyof GalleryItemInput, unknown>>;
    return {
      id: recordId(entry.id, `${path} id`),
      image: image(entry.image, path),
      caption: str(entry.caption, `${path} caption`, { max: 160 }),
      category: oneOf(entry.category, `${path} category`, GALLERY_CATEGORIES),
      isIllustrative: bool(entry.isIllustrative, `${path} illustrative`),
    };
  }, { max: 200 });
  assertUnique(items, (item) => item.id, "Gallery");

  await updateContent((draft) => {
    const gallery = draft.publicPages.gallery;
    gallery.items = items.map((item, index): PublicGalleryItem => {
      const existing = gallery.items.find((entry) => entry.id === item.id);
      return {
        placement: DEFAULT_GALLERY_PLACEMENT,
        ...existing,
        ...item,
        visualNote: item.isIllustrative ? existing?.visualNote ?? "Illustrative Visual" : undefined,
        displayOrder: index + 1,
      };
    });
  }, { syncTables: ["gallery_items"] });
}

export async function saveGalleryPage(raw: unknown): Promise<void> {
  const input = obj(raw, "Gallery page") as Partial<Record<keyof GalleryPageEditorInput, unknown>>;
  const gallerySeo = seo(input.seo, "Gallery SEO");
  const banner = obj(input.banner, "Gallery banner");
  const items = list(input.items, "Gallery", (item, path) => {
    const entry = obj(item, path) as Partial<Record<keyof GalleryItemInput, unknown>>;
    return {
      id: recordId(entry.id, `${path} id`),
      image: image(entry.image, path),
      caption: str(entry.caption, `${path} caption`, { max: 160 }),
      category: oneOf(entry.category, `${path} category`, GALLERY_CATEGORIES),
      isIllustrative: bool(entry.isIllustrative, `${path} illustrative`),
    };
  }, { max: 200 });
  assertUnique(items, (item) => item.id, "Gallery");

  await updateContent((draft) => {
    const gallery = draft.publicPages.gallery;
    gallery.seo = gallerySeo;
    gallery.banner = {
      ...gallery.banner,
      heading: str(banner.heading, "Gallery banner heading", { max: 160 }),
      lead: str(banner.lead, "Gallery banner lead", { max: 500 }),
    };
    gallery.eyebrow = str(input.eyebrow, "Gallery eyebrow", { max: 80 });
    gallery.heading = str(input.heading, "Gallery heading", { max: 200 });
    gallery.lead = str(input.lead, "Gallery lead", { max: 600 });
    gallery.visualDisclosure = str(input.visualDisclosure, "Visual disclosure", { max: 300 });
    gallery.allCategoriesLabel = str(input.allCategoriesLabel, "All categories label", { max: 60 });
    gallery.items = items.map((item, index): PublicGalleryItem => {
      const existing = gallery.items.find((entry) => entry.id === item.id);
      return {
        placement: DEFAULT_GALLERY_PLACEMENT,
        ...existing,
        ...item,
        visualNote: item.isIllustrative ? existing?.visualNote ?? "Illustrative Visual" : undefined,
        displayOrder: index + 1,
      };
    });
  }, { syncTables: ["gallery_items"] });
}

// ---- Careers ----------------------------------------------------------------

export async function saveCareers(raw: unknown): Promise<void> {
  const input = obj(raw, "Careers") as Partial<Record<keyof CareersInput, unknown>>;
  const careersSeo = input.seo ? seo(input.seo, "Careers SEO") : undefined;
  const banner = input.banner ? obj(input.banner, "Careers banner") : undefined;
  const enquiryActionInput = input.enquiryAction ? obj(input.enquiryAction, "Enquiry button") : undefined;
  const values = list(input.values, "Culture cards", featureItem, { max: 12 });
  const jobs = list(input.jobs, "Job openings", (item, path): CareerJob => {
    const job = obj(item, path);
    const title = str(job.title, `${path} title`, { max: 120 });
    return {
      id: recordId(job.id, `${title} id`),
      title,
      department: str(job.department, `${title} department`, { max: 80 }),
      location: str(job.location, `${title} location`, { max: 120 }),
      employmentType: str(job.employmentType, `${title} employment type`, { max: 60 }),
      experienceRequirements: str(job.experienceRequirements, `${title} experience`, { max: 300 }),
      description: str(job.description, `${title} description`, { max: 3000 }),
      applicationInstructions: str(job.applicationInstructions, `${title} how to apply`, { max: 1000 }),
      status: oneOf(job.status, `${title} status`, PUBLICATION_STATUSES),
      displayOrder: 0,
    };
  }, { max: 50 });
  assertUnique(values, (value) => value.id, "Culture cards");
  assertUnique(jobs, (job) => job.id, "Job openings");

  await updateContent((draft) => {
    const careers = draft.publicPages.careers;
    if (careersSeo) careers.seo = careersSeo;
    if (banner) {
      careers.banner = {
        ...careers.banner,
        heading: str(banner.heading, "Careers banner heading", { max: 160 }),
        lead: str(banner.lead, "Careers banner lead", { max: 500 }),
      };
    }
    careers.eyebrow = str(input.eyebrow, "Careers eyebrow", { max: 80 });
    careers.heading = str(input.heading, "Careers heading", { max: 160 });
    careers.lead = str(input.lead, "Careers lead", { max: 600 });
    if (input.jobsEyebrow !== undefined) careers.jobsEyebrow = str(input.jobsEyebrow, "Jobs eyebrow", { max: 80 });
    if (input.jobsHeading !== undefined) careers.jobsHeading = str(input.jobsHeading, "Jobs heading", { max: 160 });
    if (input.emptyHeading !== undefined) careers.emptyHeading = str(input.emptyHeading, "Empty heading", { max: 160 });
    if (input.emptyLead !== undefined) careers.emptyLead = str(input.emptyLead, "Empty lead", { max: 500 });
    if (input.enquiryHeading !== undefined) careers.enquiryHeading = str(input.enquiryHeading, "Enquiry heading", { max: 160 });
    if (input.enquiryLead !== undefined) careers.enquiryLead = str(input.enquiryLead, "Enquiry lead", { max: 500 });
    if (enquiryActionInput) careers.enquiryAction = action(enquiryActionInput, "Enquiry button", careers.enquiryAction);
    careers.values = values;
    careers.jobs = jobs.map((job, index) => ({ ...job, displayOrder: index + 1 }));
  }, { syncTables: ["career_jobs"] });
}

// ---- Blogs ------------------------------------------------------------------

function parseBlogBlock(value: unknown, path: string): BlogContentBlock {
  const block = obj(value, path);
  const id = recordId(block.id, `${path} id`);
  const type = oneOf(block.type, `${path} type`, ["paragraph", "heading", "quote", "list"] as const);
  if (type === "list") {
    return { id, type, items: list(block.items, `${path} items`, (item, itemPath) => str(item, itemPath, { max: 500 }), { min: 1, max: 30 }) };
  }
  return { id, type, text: str(block.text, `${path} text`, { max: type === "heading" ? 200 : 4000 }) };
}

/** Creates (empty id) or updates an article. Returns the saved article's id. */
export async function upsertBlogArticle(raw: unknown): Promise<string> {
  const input = obj(raw, "Article") as Partial<Record<keyof BlogArticleInput, unknown>>;
  const title = str(input.title, "Title", { max: 180 });
  const publicationDate = str(input.publicationDate, "Publication date", { max: 10 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publicationDate) || Number.isNaN(Date.parse(publicationDate))) {
    throw new CmsValidationError("Publication date: use the date picker (YYYY-MM-DD)");
  }
  const article: BlogArticle = {
    id: str(input.id, "Id", { required: false, max: 120 }),
    slug: input.slug ? slug(input.slug, "URL slug") : toSlug(title),
    title,
    excerpt: str(input.excerpt, "Excerpt", { max: 400 }),
    category: oneOf(input.category, "Category", BLOG_CATEGORIES),
    publicationDate,
    readingTimeMinutes: int(input.readingTimeMinutes, "Reading time", 1, 120),
    image: image(input.image, "Cover"),
    body: list(input.body, "Body", parseBlogBlock, { min: 1, max: 120 }),
    relatedSlugs: list(input.relatedSlugs, "Related articles", (item, path) => slug(item, path), { max: 6 }),
    status: oneOf(input.status, "Status", PUBLICATION_STATUSES),
    featured: bool(input.featured, "Featured"),
    displayOrder: int(input.displayOrder, "Display order", 0, 10_000),
    seo: seo(input.seo, "SEO"),
  };
  if (!article.slug) throw new CmsValidationError("URL slug: is required");
  let savedId = article.id;

  await updateContent((draft) => {
    const clash = draft.blogArticles.find((item) => item.slug === article.slug && item.id !== article.id);
    if (clash) throw new CmsValidationError(`URL slug: "${article.slug}" is already used by “${clash.title}”`);
    article.relatedSlugs = article.relatedSlugs.filter(
      (relatedSlug) => relatedSlug !== article.slug && draft.blogArticles.some((item) => item.slug === relatedSlug)
    );

    if (article.featured) {
      // A single featured article leads the blog page.
      for (const item of draft.blogArticles) if (item.id !== article.id) item.featured = false;
    }

    if (!article.id) {
      savedId = `blog-${article.slug}`.slice(0, 110);
      if (draft.blogArticles.some((item) => item.id === savedId)) savedId = newId("blog");
      draft.blogArticles.push({ ...article, id: savedId });
      return;
    }
    const index = draft.blogArticles.findIndex((item) => item.id === article.id);
    if (index === -1) throw new CmsValidationError("Article was not found. Reload the page and try again.");
    const previousSlug = draft.blogArticles[index].slug;
    draft.blogArticles[index] = article;
    if (previousSlug !== article.slug) {
      for (const item of draft.blogArticles) {
        item.relatedSlugs = item.relatedSlugs.map((relatedSlug) => (relatedSlug === previousSlug ? article.slug : relatedSlug));
      }
    }
  }, { syncTables: ["blogs"] });

  return savedId;
}

export async function deleteBlogArticle(id: string): Promise<void> {
  const articleId = recordId(id, "Article id");
  await updateContent((draft) => {
    const article = findOrFail(draft.blogArticles, (item) => item.id === articleId, "Article");
    draft.blogArticles = draft.blogArticles
      .filter((item) => item.id !== articleId)
      .map((item) => ({ ...item, relatedSlugs: item.relatedSlugs.filter((relatedSlug) => relatedSlug !== article.slug) }));
  }, { syncTables: ["blogs"] });
}

function parseBlogCategories(raw: unknown): BlogCategoryInput[] {
  const categories = list(raw, "Categories", (item, path): BlogCategoryInput => {
    const entry = obj(item, path);
    return { id: oneOf(entry.id, `${path} id`, BLOG_CATEGORIES), label: str(entry.label, `${path} label`, { max: 60 }) };
  }, { max: BLOG_CATEGORIES.length });
  assertUnique(categories, (category) => category.id, "Categories");
  return categories;
}

export async function saveBlogsPage(raw: unknown): Promise<void> {
  const input = obj(raw, "Blogs page") as Partial<Record<keyof BlogsPageEditorInput, unknown>>;
  const blogsSeo = seo(input.seo, "Blogs SEO");
  const banner = obj(input.banner, "Blogs banner");
  const categories = parseBlogCategories(input.categories);

  await updateContent((draft) => {
    const blogs = draft.publicPages.blogs;
    blogs.seo = blogsSeo;
    blogs.banner = {
      ...blogs.banner,
      heading: str(banner.heading, "Blogs banner heading", { max: 160 }),
      lead: str(banner.lead, "Blogs banner lead", { max: 500 }),
    };
    blogs.eyebrow = str(input.eyebrow, "Blogs eyebrow", { max: 80 });
    blogs.heading = str(input.heading, "Blogs heading", { max: 160 });
    blogs.lead = str(input.lead, "Blogs lead", { max: 600 });
    blogs.featuredLabel = str(input.featuredLabel, "Featured label", { max: 60 });
    blogs.libraryEyebrow = str(input.libraryEyebrow, "Library eyebrow", { max: 80 });
    blogs.latestHeading = str(input.latestHeading, "Latest heading", { max: 160 });
    blogs.allCategoriesLabel = str(input.allCategoriesLabel, "All categories label", { max: 60 });
    blogs.readMoreLabel = str(input.readMoreLabel, "Read more label", { max: 60 });
    blogs.emptyHeading = str(input.emptyHeading, "Empty heading", { max: 160 });
    blogs.emptyLead = str(input.emptyLead, "Empty lead", { max: 500 });
    const loadMoreLabel = optStr(input.loadMoreLabel, "Load more label", 80);
    if (loadMoreLabel) blogs.loadMoreLabel = loadMoreLabel;
    const closingHeading = optStr(input.closingHeading, "Closing heading", 160);
    if (closingHeading) blogs.closingHeading = closingHeading;
    const closingDescription = optStr(input.closingDescription, "Closing description", 500);
    if (closingDescription) blogs.closingDescription = closingDescription;
    if (input.closingPrimaryAction) {
      blogs.closingPrimaryAction = action(input.closingPrimaryAction, "Closing primary button", blogs.closingPrimaryAction);
    }
    if (input.closingSecondaryAction) {
      blogs.closingSecondaryAction = action(input.closingSecondaryAction, "Closing secondary button", blogs.closingSecondaryAction, { optionalHref: true });
    }
    blogs.categories = categories;
  }, { syncTables: ["blogs"] });
}
