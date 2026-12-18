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
    logos: {
      gold: {
        src: "/logo/Vijayan D B.png",
        alt: "Vijayanth Developers",
        width: 1500,
        height: 1500,
      },
      green: {
        src: "/logo/Vijayan D G.webp",
        alt: "Vijayanth Groups",
        width: 1468,
        height: 1468,
      },
    },
    tagline: "Crafting enduring spaces across residential and commercial landscapes.",
    siteUrl: "https://www.vijayanthdevelopers.com",
    email: "contact@vijayanthdevelopers.com",
    phone: "+91 98765 43210",
    contactVerified: false,
    regionLabel: "Tamil Nadu · Real Estate & Developments",
    address: "Tamil Nadu",
    businessHours: "Mon – Sat, 9:30 AM – 6:30 PM",
    socialLinks: [
      {
        platform: "facebook",
        label: "Vijayanth Developers on Facebook",
        verified: false,
      },
      {
        platform: "instagram",
        label: "Vijayanth Developers on Instagram",
        verified: false,
      },
      {
        platform: "linkedin",
        label: "Vijayanth Developers on LinkedIn",
        verified: false,
      },
      {
        platform: "youtube",
        label: "Vijayanth Developers on YouTube",
        verified: false,
      },
    ],
    navigation: [
      { label: "Home", href: "/" },
      { label: "About", href: "/#about" },
      { label: "Services", href: "/#services" },
      { label: "Projects", href: "/#projects" },
      { label: "Gallery", href: "/#gallery" },
      { label: "Contact", href: "/#contact" },
    ],
    headerAction: { label: "Enquire Now", href: "/#contact" },
    headerCallLabel: "Call Us",
    footer: {
      description:
        "Thoughtfully planned residential plotted developments and future living spaces across Tamil Nadu, built on trust and transparency.",
      navigationHeading: "Quick Links",
      quickLinks: [
        { label: "Home", href: "/" },
        { label: "About Us", href: "/#about", deferredHref: "/about" },
        { label: "Services", href: "/#services", deferredHref: "/services" },
        { label: "Projects", href: "/#projects", deferredHref: "/projects" },
        { label: "Gallery", href: "/#gallery", deferredHref: "/gallery" },
        { label: "Contact", href: "/#contact", deferredHref: "/contact" },
      ],
      developmentsHeading: "Our Developments",
      developmentLinks: [
        {
          label: "Vruksha Garden",
          href: "/#projects",
          deferredHref: "/projects/vruksha-garden",
        },
        {
          label: "Jain Nagar",
          href: "/#projects",
          deferredHref: "/projects/jain-nagar",
        },
        {
          label: "Varsha Garden",
          href: "/#projects",
          deferredHref: "/projects/varsha-garden",
        },
        {
          label: "Residential Construction",
          href: "/#services",
          deferredHref: "/services/residential-construction",
        },
        {
          label: "Residential Plot Development",
          href: "/#services",
          deferredHref: "/services/residential-plot-development",
        },
      ],
      contactHeading: "Contact Us",
      copyrightName: "Vijayanth Developers",
      developerPrefix: "Designed & Developed by",
      developerName: "Simpluxe Technologies",
      developerUrl: "https://simpluxe.in/",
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
      title: "Vijayanth Developers | Real Estate & Construction in Tamil Nadu",
      description:
        "Vijayanth Developers plans, builds, and delivers residential and commercial spaces across Tamil Nadu.",
    },
    hero: {
      anchorId: "home",
      ariaLabel: "Featured Vijayanth Developers highlights",
      slides: [
        {
          id: "slide-real-estate-development",
          eyebrow: "Real Estate Development",
          headlineLead: "Crafting enduring",
          headlineAccent: "living spaces.",
          description:
            "Thoughtfully planned residential developments and land layouts across Tamil Nadu, built around clear titles, lasting infrastructure, and calm surroundings.",
          primaryAction: { label: "Explore Projects", href: "/#projects" },
          secondaryAction: { label: "Enquire Now", href: "/#contact" },
          image: {
            src: "/images/banner/Golden Hour Villas by the Mountains-1.png",
            alt: "Golden hour view of residential villas and landscaped avenues nestled by the mountains",
            width: 1376,
            height: 768,
          },
          visualNote: "Illustrative visual",
        },
        {
          id: "slide-plotted-layouts",
          eyebrow: "Plotted Layouts",
          headlineLead: "Well-demarcated",
          headlineAccent: "plotted communities.",
          description:
            "Organized residential plots with paved internal avenues, street lighting, and foundational site infrastructure designed for long-term family living.",
          primaryAction: { label: "View Developments", href: "/#projects" },
          secondaryAction: { label: "Our Services", href: "/#services" },
          image: {
            src: "/images/banner/Golden Hour Mountain Development-2.png",
            alt: "Golden hour view of a planned residential plotted development with paved avenues and mountain backdrop",
            width: 1376,
            height: 768,
          },
          visualNote: "Illustrative visual",
        },
        {
          id: "slide-upcoming-chennai-apartments",
          eyebrow: "Residential Construction · Upcoming",
          headlineLead: "Future-ready homes",
          headlineAccent: "for Chennai.",
          description:
            "Extending our commitment to quality, clear documentation, and lasting design into contemporary residential apartment concepts planned for Chennai.",
          primaryAction: { label: "Explore Services", href: "/#services" },
          secondaryAction: { label: "Get in Touch", href: "/#contact" },
          image: {
            src: "/images/banner/Golden Hour Modern Clubhouse-3.png",
            alt: "Golden hour architectural visual of a modern residential clubhouse and landscaped living spaces",
            width: 1376,
            height: 768,
          },
          visualNote: "Conceptual visual",
        },
      ],
    },
    intro: {
      anchorId: "about",
      eyebrow: "ABOUT US",
      heading: "Developing land. Building tomorrow.",
      description:
        "Vijayanth Developers is a real estate development company focused on creating well-planned residential spaces across Tamil Nadu.",
      action: { label: "Discover Our Story", href: "/#services" },
      image: {
        src: "/images/about/plotted-development-landscape.webp",
        alt: "Illustrative view of a planned residential plotted development in Tamil Nadu with organized plots, paved internal avenue roads, and greenery",
        width: 1376,
        height: 768,
      },
      visualNote: "Illustrative Visual",
      vision: {
        eyebrow: "OUR VISION",
        heading: "Land today. Possibilities tomorrow.",
        description: "Creating spaces for future homes and growing communities.",
      },
      values: [
        {
          id: "residential-land-development",
          label: "Residential Land Development",
          icon: "land",
        },
        {
          id: "regional-presence",
          label: "Regional Presence",
          icon: "location",
        },
        {
          id: "future-residential-construction",
          label: "Future Residential Construction",
          icon: "building",
        },
      ],
    },
    stats: {
      anchorId: "stats",
      ariaLabel: "Company statistics",
      items: [
        {
          id: "ongoing-projects",
          value: "05",
          isMinimum: true,
          label: "Ongoing Projects",
          description: "Residential developments",
        },
        {
          id: "key-locations",
          value: "03",
          isMinimum: true,
          label: "Key Locations",
          description: "Across Tamil Nadu",
        },
        {
          id: "future-expansion",
          value: "Chennai",
          label: "Future Expansion",
          description: "Residential construction",
        },
      ],
    },
    services: {
      anchorId: "services",
      eyebrow: "OUR EXPERTISE",
      heading: "Expertise across land and future living.",
      headingAccent: "future living.",
      lead: "Thoughtfully planned residential plots, organized land layouts, and upcoming living spaces across Tamil Nadu.",
      action: { label: "Explore All Services", href: "/#contact" },
      deferredHref: "/services",
    },
    projects: {
      anchorId: "projects",
      eyebrow: "OUR DEVELOPMENTS",
      heading: "Discover your next destination.",
      lead: "Explore our ongoing real estate developments across Tamil Nadu, thoughtfully planned for lasting value.",
      locations: ["Coimbatore", "Dindigul", "Theni"],
      action: { label: "Enquire About Projects", href: "/#contact" },
      ariaLabel: "Our Developments project carousel",
      previousLabel: "Previous project",
      nextLabel: "Next project",
      defaultActionLabel: "Enquire",
      deferredHref: "/projects",
    },
    whyVijayanth: {
      anchorId: "why-vijayanth",
      eyebrow: "WHY VIJAYANTH",
      heading: "Built on trust. Designed for tomorrow.",
      lead: "Shaping residential land and future living environments around practical layout planning, local context, and enduring utility.",
      image: {
        src: "/images/why-vijayanth/demarcated-plots-infrastructure.webp",
        alt: "Illustrative visual of a planned residential plotted layout with clearly demarcated plots, boundary stones, internal asphalt roads, streetlights, and greenery",
        width: 1000,
        height: 1250,
      },
      visualNote: "Illustrative Visual",
      locationCard: {
        title: "Rooted in Tamil Nadu",
        subtitle: "Coimbatore · Dindigul · Theni",
      },
      features: [
        {
          id: "thoughtfully-planned-developments",
          title: "Thoughtfully Planned Developments",
          description:
            "Organized plot layouts and internal avenues designed for comfortable everyday access and long-term usability.",
          icon: "planning",
        },
        {
          id: "regional-understanding",
          title: "Regional Understanding",
          description:
            "Grounded in the residential growth corridors of Coimbatore, Dindigul, and Theni across Tamil Nadu.",
          icon: "region",
        },
        {
          id: "future-focused-development",
          title: "Future-Focused Development",
          description:
            "Preparing plotted communities today while extending toward residential apartment living in Chennai.",
          icon: "future",
        },
      ],
    },
    process: {
      anchorId: "process",
      eyebrow: "METHODOLOGY",
      heading: "From land to lasting value.",
      lead: "A clear four-stage real estate development approach from site study to customer support.",
      placeholder: true,
      steps: [
        {
          id: "location-site-study",
          stepNumber: "01",
          title: "Location & Site Study",
          description:
            "Evaluating regional accessibility, surroundings, and residential suitability.",
          icon: "study",
        },
        {
          id: "planning-development",
          stepNumber: "02",
          title: "Planning & Development",
          description:
            "Shaping practical plot layouts, internal roads, and site organization.",
          icon: "planning",
        },
        {
          id: "infrastructure-execution",
          stepNumber: "03",
          title: "Infrastructure & Execution",
          description:
            "Developing on-site access, demarcation, and essential ground preparation.",
          icon: "execution",
        },
        {
          id: "customer-support",
          stepNumber: "04",
          title: "Customer Support",
          description:
            "Assisting buyers with clear information and ongoing guidance.",
          icon: "support",
        },
      ],
      image: {
        src: "/images/process/site-survey-blueprint-review.webp",
        alt: "Illustrative visual of a site survey and layout planning team reviewing residential development blueprints on site",
        width: 1376,
        height: 768,
      },
      visualNote: "Illustrative Visual",
    },
    gallery: {
      anchorId: "gallery",
      eyebrow: "PROJECT GALLERY",
      heading: "A glimpse into our world.",
      lead: "Explore our developments, landscapes and progress.",
      action: { label: "View Full Gallery", href: "/gallery" },
      visualDisclosure: "Visuals are illustrative unless marked Conceptual.",
      deferredHref: "/gallery",
      closeLabel: "Close gallery viewer",
      previousLabel: "Previous image",
      nextLabel: "Next image",
      items: [
        {
          id: "gallery-1-palms-avenue",
          displayOrder: 1,
          placement: "slot-1-tall-left",
          caption: "Landscaped internal paved road lined with coconut palms",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/gallery/01-landscaped-residential-avenue.webp",
            alt: "Illustrative visual of a landscaped internal paved road lined with coconut palms across a planned residential layout",
            width: 900,
            height: 1200,
          },
        },
        {
          id: "gallery-2-shaded-avenue",
          displayOrder: 2,
          placement: "slot-2-top-mid",
          caption: "Modern residential plotted community entrance with natural stone and landscaping",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/gallery/02-modern-residential-entrance.webp",
            alt: "Illustrative visual of a modern South Indian residential plotted community entrance with stone pillars and landscaping",
            width: 1200,
            height: 900,
          },
        },
        {
          id: "gallery-3-aerial-layout",
          displayOrder: 3,
          placement: "slot-3-wide-top-right",
          caption: "Aerial view of planned plotted development with paved grid roads and coconut groves",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/stitch/plotted-layout-demarcated-plots.webp",
            alt: "Illustrative aerial view of a planned plotted development with paved grid roads and coconut groves",
            width: 1376,
            height: 768,
          },
        },
        {
          id: "gallery-4-demarcated-plots",
          displayOrder: 4,
          placement: "slot-4-mid-left",
          caption: "Site planning and land surveying team reviewing layout plans",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/gallery/04-site-planning-surveying.webp",
            alt: "Illustrative visual of civil engineers and land surveyors reviewing residential layout plans on site",
            width: 1200,
            height: 900,
          },
        },
        {
          id: "gallery-5-site-inspection",
          displayOrder: 5,
          placement: "slot-5-mid-center",
          caption: "Demarcated residential plots with boundary markers and paved internal road",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/gallery/05-residential-plot-demarcation.webp",
            alt: "Illustrative visual of residential plot demarcation with white stone boundary markers and paved internal roads",
            width: 1200,
            height: 900,
          },
        },
        {
          id: "gallery-6-infrastructure-progress",
          displayOrder: 6,
          placement: "slot-6-tall-right",
          caption: "Tree-lined internal road inside a residential plotted layout",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/stitch/hero-plotted-development-avenue.webp",
            alt: "Illustrative visual of a tree-lined internal road inside a residential plotted layout",
            width: 1376,
            height: 768,
          },
        },
        {
          id: "gallery-7-development-entrance",
          displayOrder: 7,
          placement: "slot-7-wide-bottom-left",
          caption: "Panoramic residential plotted development landscape in Tamil Nadu",
          visualNote: "Illustrative",
          isIllustrative: true,
          image: {
            src: "/images/gallery/07-panoramic-development-landscape.webp",
            alt: "Illustrative panoramic view of a residential plotted development in Tamil Nadu with paved avenues and palm groves",
            width: 1376,
            height: 768,
          },
        },
        {
          id: "gallery-8-survey-review",
          displayOrder: 8,
          placement: "slot-8-bottom-center",
          caption: "Contemporary residential architecture concept with landscaped verandas",
          visualNote: "Conceptual",
          isIllustrative: true,
          image: {
            src: "/images/stitch/design-system-veranda-residences.webp",
            alt: "Conceptual architectural visual of a contemporary South Indian residential building with landscaped verandas",
            width: 1376,
            height: 768,
          },
        },
      ],
    },
    reviews: {
      anchorId: "reviews",
      eyebrow: "CUSTOMER EXPERIENCES",
      heading: "Trust, built over time.",
      lead: "Hear from the people who choose us.",
      action: { label: "View Google Reviews", href: "/#reviews" },
      summary: {
        overallRating: null,
        totalReviewCount: null,
        verified: false,
      },
      items: [],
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
      eyebrow: "LET'S CONNECT",
      heading: "Your next chapter starts here.",
      lead: "Find the right property. Plan your next development. Let's build your future together.",
      primaryAction: {
        label: "Get in Touch",
        href: "mailto:contact@vijayanthdevelopers.com",
        deferredHref: "/contact",
      },
      secondaryAction: {
        label: "Call Us",
        href: "tel:+919876543210",
      },
      addressLabel: "Office",
      deferredHref: "/contact",
      image: {
        src: "/images/contact/cta-panoramic-development.webp",
        alt: "Illustrative panoramic view of a scenic residential plotted development in Tamil Nadu at golden hour",
        width: 1600,
        height: 768,
      },
      visualNote: "Illustrative",
    },
  },

  projects: [
    {
      id: "vruksha-garden",
      slug: "vruksha-garden",
      title: "Vruksha Garden",
      location: "Coimbatore",
      displayOrder: 1,
      featured: true,
      image: {
        src: "/images/projects/vruksha-garden-coimbatore.webp",
        alt: "Illustrative visual of Vruksha Garden plotted residential development in Coimbatore with tree-lined avenue roads",
        width: 1250,
        height: 1000,
      },
      visualNote: "Illustrative Visual",
      action: { label: "Enquire", href: "/#contact" },
      deferredHref: "/projects/vruksha-garden",
    },
    {
      id: "jain-nagar",
      slug: "jain-nagar",
      title: "Jain Nagar",
      location: "Periyakulam",
      displayOrder: 2,
      featured: true,
      image: {
        src: "/images/projects/jain-nagar-periyakulam.webp",
        alt: "Illustrative visual of Jain Nagar plotted residential layout in Periyakulam with demarcated plots and paved roads",
        width: 1250,
        height: 1000,
      },
      visualNote: "Illustrative Visual",
      action: { label: "Enquire", href: "/#contact" },
      deferredHref: "/projects/jain-nagar",
    },
    {
      id: "varsha-garden",
      slug: "varsha-garden",
      title: "Varsha Garden",
      displayOrder: 3,
      featured: true,
      image: {
        src: "/images/projects/varsha-garden-development.webp",
        alt: "Illustrative visual representing Varsha Garden residential development",
        width: 1250,
        height: 1000,
      },
      visualNote: "Illustrative Visual",
      action: { label: "Enquire", href: "/#contact" },
      deferredHref: "/projects/varsha-garden",
    },
  ],

  services: [
    {
      id: "residential-construction",
      title: "Residential Construction",
      status: "Upcoming",
      variant: "featured-horizontal",
      description:
        "Future residential and apartment development planned in Chennai.",
      image: {
        src: "/images/stitch/chennai-residential-apartments-concept.webp",
        alt: "Conceptual architectural visual of a contemporary multi-storey residential apartment building planned for Chennai",
        width: 1376,
        height: 768,
      },
      visualNote: "Conceptual Visual",
      action: { label: "Learn More", href: "/#contact" },
      deferredHref: "/services/residential-construction",
    },
    {
      id: "residential-plot-development",
      title: "Residential Plot Development",
      variant: "forest",
      description:
        "Well-planned residential plots designed for future homeowners.",
      image: {
        src: "/images/stitch/plotted-layout-demarcated-plots.webp",
        alt: "Illustrative visual of a planned residential layout with demarcated plots and paved internal roads",
        width: 1376,
        height: 768,
      },
      visualNote: "Illustrative Visual",
      action: { label: "Learn More", href: "/#contact" },
      deferredHref: "/services/residential-plot-development",
    },
    {
      id: "real-estate-development",
      title: "Real Estate Development",
      variant: "light",
      description:
        "Land development projects focused on organized layouts and growing communities.",
      image: {
        src: "/images/services/real-estate-development.webp",
        alt: "Illustrative elevated visual of an organized residential land development layout with internal avenues and greenery",
        width: 1376,
        height: 768,
      },
      visualNote: "Illustrative Visual",
      action: { label: "Learn More", href: "/#contact" },
      deferredHref: "/services/real-estate-development",
    },
  ],
};
