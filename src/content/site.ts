import type { SiteContent } from "@/types/content";

/**
 * Structured mock content for Vijayanth Developers.
 * Kept separate from UI components so it can be replaced by Supabase CMS data later.
 *
 * Anything marked `placeholder: true` is stand-in copy or artwork. It makes no
 * factual claims about the company and must be replaced with approved content
 * before launch. Projects below are fictional samples.
 */
export const mockSiteContent: SiteContent = {
  settings: {
    brandName: "Vijayanth Developers",
    logo: {
      src: "/logo/Vijayan Groups Full logo.webp",
      alt: "Vijayanth Groups",
      width: 1024,
      height: 1024,
    },
    tagline: "Crafting enduring spaces across residential and commercial landscapes.",
    siteUrl: "https://www.vijayanthdevelopers.com",
    email: "contact@vijayanthdevelopers.com",
    phone: "+91 00000 00000",
    address: "Bengaluru, Karnataka",
    businessHours: "Mon – Sat, 9:30 AM – 6:30 PM",
    socialLinks: [
      {
        platform: "facebook",
        label: "Vijayanth Developers on Facebook",
        href: "https://www.facebook.com",
      },
      {
        platform: "instagram",
        label: "Vijayanth Developers on Instagram",
        href: "https://www.instagram.com",
      },
      {
        platform: "linkedin",
        label: "Vijayanth Developers on LinkedIn",
        href: "https://www.linkedin.com",
      },
      {
        platform: "youtube",
        label: "Vijayanth Developers on YouTube",
        href: "https://www.youtube.com",
      },
    ],
    navigation: [
      { label: "Home", href: "/" },
      { label: "About", href: "/#about" },
      {
        label: "Services",
        href: "/#services",
        children: [
          {
            label: "Residential development",
            href: "/#services",
            description: "Homes and residential communities",
          },
          {
            label: "Commercial construction",
            href: "/#services",
            description: "Office and retail buildings",
          },
          {
            label: "Design and build",
            href: "/#services",
            description: "Design, approvals, and construction",
          },
          {
            label: "Joint development",
            href: "/#services",
            description: "Landowner development partnerships",
          },
        ],
      },
      { label: "Projects", href: "/#projects" },
      { label: "Insights", href: "/#approach" },
      { label: "Contact", href: "/#contact" },
    ],
    headerAction: { label: "Enquire Now", href: "/#contact" },
    footer: {
      description:
        "Real estate development and construction in Bengaluru, Karnataka.",
      navigationHeading: "Explore",
      contactHeading: "Contact",
      copyright: "© 2026 Vijayanth Developers. All rights reserved.",
    },
    placeholderLabel: "Placeholder",
    seo: {
      title: "Vijayanth Developers | Real Estate & Construction",
      description:
        "Premium real estate development and construction portfolio by Vijayanth Developers.",
    },
  },

  home: {
    seo: {
      title: "Vijayanth Developers | Real Estate & Construction in Bengaluru",
      description:
        "Vijayanth Developers plans, builds, and delivers residential and commercial spaces in Bengaluru, Karnataka.",
    },
    hero: {
      headline: "Homes and workplaces, built to endure.",
      lead: "Vijayanth Developers plans, builds, and delivers residential and commercial spaces across Bengaluru.",
      primaryAction: { label: "View projects", href: "/#projects" },
      secondaryAction: { label: "Talk to us", href: "/#contact" },
      image: {
        src: "/images/placeholders/hero-elevation.svg",
        alt: "Placeholder line drawing: street elevation of a low building, a nine-storey glazed block, and a six-storey block with vertical fins.",
        width: 1600,
        height: 900,
        placeholder: true,
      },
      imageCaption:
        "Placeholder drawing. Replace with photography of a completed Vijayanth Developers project.",
    },
    intro: {
      anchorId: "about",
      heading: "A developer and builder under one roof.",
      paragraphs: [
        "Placeholder introduction. Describe who Vijayanth Developers is, where the company works, and how long it has been building. Keep this to verified facts.",
        "Use the second paragraph for how the team works with landowners, buyers, and businesses, from the first site visit to handover.",
      ],
      placeholder: true,
    },
    services: {
      anchorId: "services",
      heading: "What we do",
      lead: "Development and construction services for homes, offices, and retail spaces.",
      placeholder: true,
    },
    projects: {
      anchorId: "projects",
      heading: "Featured projects",
      lead: "Sample listings showing how projects will appear. Replace with real projects, photography, and figures.",
      placeholder: true,
      statusLabels: {
        completed: "Completed",
        ongoing: "Under construction",
        upcoming: "Upcoming",
      },
      categoryLabels: {
        residential: "Residential",
        commercial: "Commercial",
        "mixed-use": "Mixed use",
        infrastructure: "Infrastructure",
      },
      locationLabel: "Location",
      statusLabel: "Status",
      areaLabel: "Built-up area",
      completionLabel: "Completion",
    },
    strengths: {
      anchorId: "approach",
      heading: "How we work",
      lead: "Placeholder principles. Confirm each with the team, or replace them with verified strengths.",
      placeholder: true,
      items: [
        {
          id: "str-1",
          title: "One team, plan to handover",
          description:
            "Design coordination, approvals, and construction managed by a single accountable team.",
        },
        {
          id: "str-2",
          title: "Clear costs and schedules",
          description:
            "Budgets and milestones agreed up front and reported on as the work progresses.",
        },
        {
          id: "str-3",
          title: "Designed for the climate",
          description:
            "Orientation, shading, and ventilation considered early to keep buildings comfortable.",
        },
        {
          id: "str-4",
          title: "Built to be maintained",
          description:
            "Durable materials and accessible services so buildings stay in good order for years.",
        },
      ],
    },
    contact: {
      anchorId: "contact",
      heading: "Planning a home or a commercial space?",
      lead: "Tell us about the site, the brief, and your timeline. We'll reply with next steps.",
      primaryAction: {
        label: "Email us",
        href: "mailto:contact@vijayanthdevelopers.com",
      },
      secondaryAction: { label: "Call us", href: "tel:+910000000000" },
      addressLabel: "Office",
    },
  },

  projects: [
    {
      id: "proj-1",
      slug: "aranya-residences",
      title: "Aranya Residences",
      location: "Whitefield, Bengaluru",
      category: "residential",
      status: "completed",
      summary:
        "Sample listing. Low-density residences arranged around a shared green courtyard.",
      areaSqFt: "185,000 sq. ft.",
      completionYear: "2025",
      featured: true,
      placeholder: true,
      image: {
        src: "/images/placeholders/project-residences.svg",
        alt: "Placeholder line drawing: two three-storey residential blocks either side of a courtyard with trees.",
        width: 1200,
        height: 900,
        placeholder: true,
      },
    },
    {
      id: "proj-2",
      slug: "verdant-commercial-hub",
      title: "Verdant Commercial Hub",
      location: "Indiranagar, Bengaluru",
      category: "commercial",
      status: "ongoing",
      summary:
        "Sample listing. A workspace building with a glazed ground floor and shaded upper floors.",
      areaSqFt: "92,000 sq. ft.",
      completionYear: "2027",
      featured: true,
      placeholder: true,
      image: {
        src: "/images/placeholders/project-commercial.svg",
        alt: "Placeholder line drawing: a six-storey commercial building with vertical fins above a glazed ground floor.",
        width: 1200,
        height: 900,
        placeholder: true,
      },
    },
  ],

  services: [
    {
      id: "svc-1",
      title: "Residential development",
      description:
        "Planning, architectural coordination, and delivery of homes and residential communities.",
    },
    {
      id: "svc-2",
      title: "Commercial construction",
      description:
        "Construction of office and retail buildings, from structure to finished interiors.",
    },
    {
      id: "svc-3",
      title: "Design and build",
      description:
        "A single contract covering design development, approvals, and construction.",
    },
    {
      id: "svc-4",
      title: "Joint development",
      description:
        "Working with landowners to plan and develop their sites.",
    },
  ],
};
