import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { FaqList } from "@/components/shared/faq-list";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ProjectCard } from "@/features/projects/project-card";
import { revealIndex } from "@/lib/motion";
import { isSafeHttpsUrl } from "@/lib/validation/urls";
import { cn } from "@/lib/utils";
import type {
  ProjectFaqItem,
  ProjectHighlight,
  ProjectItem,
  ProjectLabels,
  ProjectLocationDetails,
  ProjectOverview,
  ProjectStatus,
} from "@/types/content";

const STATUS_BADGE_LABELS: Record<ProjectStatus, string> = {
  ongoing: "Ongoing",
  completed: "Completed",
  upcoming: "Upcoming",
};

export function ProjectShowcase({
  project,
  labels,
}: {
  project: ProjectItem;
  labels: ProjectLabels;
}) {
  const statusLabel = project.status ? STATUS_BADGE_LABELS[project.status] : undefined;
  const showcaseSummary = project.summary ?? project.overview?.paragraphs[0];

  return (
    <section aria-label={`${project.title} overview`} className="bg-background py-section">
      <div className="page-container grid items-center gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-16">
        <div data-reveal="left">
          <div className="flex flex-wrap items-center gap-3">
            {statusLabel ? (
              <Badge variant={project.status === "upcoming" ? "electric" : "status"}>
                {statusLabel}
              </Badge>
            ) : (
              <Badge variant="status">{labels.projectBadge}</Badge>
            )}
          </div>

          {project.projectType ? (
            <p className="mt-5 type-label text-electric">{project.projectType}</p>
          ) : null}

          {showcaseSummary ? (
            <p className="mt-4 max-w-xl type-lead text-pretty text-muted-foreground">
              {showcaseSummary}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/contact?project=${project.slug}`}
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              {labels.enquire}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Link>
            <Link
              href={`/contact?project=${project.slug}&visit=true`}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              {labels.requestSiteVisit}
            </Link>
          </div>
        </div>

        <div
          data-image-reveal=""
          className="relative aspect-[4/3] w-full overflow-hidden rounded-hero border border-border/60 bg-secondary"
        >
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 54vw, 100vw"
            className="object-cover"
          />
          {project.visualNote ? (
            <Badge
              variant="outline"
              className="absolute right-4 bottom-4 border-primary-foreground/25 bg-foreground/75 text-primary-foreground backdrop-blur-xs"
            >
              {project.visualNote}
            </Badge>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function ProjectSnapshotBar({
  project,
  labels,
}: {
  project: ProjectItem;
  labels: ProjectLabels;
}) {
  const statusValue = project.status ? STATUS_BADGE_LABELS[project.status] : labels.statusPending;
  const baseItems: { label: string; value: string }[] = [
    { label: labels.locationLabel, value: project.location ?? labels.locationPending },
    { label: labels.projectTypeLabel, value: project.projectType ?? labels.projectBadge },
    { label: labels.statusLabel, value: statusValue },
  ];
  const extraItems = project.snapshot?.filter((item) => item.label.trim() && item.value.trim()) ?? [];
  const items = [...baseItems, ...extraItems];

  const gridColsClass =
    items.length <= 3
      ? "sm:grid-cols-3"
      : items.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      aria-label="Project snapshot"
      className="bg-primary py-section-sm text-primary-foreground"
    >
      <div className={cn("page-container grid gap-6 md:gap-8", gridColsClass)}>
        {items.map((item, index) => (
          <div
            key={`${item.label}-${item.value}`}
            data-reveal="subtle"
            style={revealIndex(index)}
            className="border-l border-primary-foreground/20 pl-5"
          >
            <p className="type-label text-secondary">{item.label}</p>
            <p className="mt-1.5 type-h3 text-primary-foreground">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ProjectOverviewSection({
  overview,
  labels,
}: {
  overview: ProjectOverview;
  labels: ProjectLabels;
}) {
  const paragraphs = overview.paragraphs.filter((p) => p.trim().length > 0);
  const bullets = overview.bullets?.filter((b) => b.trim().length > 0) ?? [];
  if (paragraphs.length === 0 && bullets.length === 0) return null;

  const isSplitLayout = paragraphs.length > 1 || bullets.length > 0;

  return (
    <section aria-labelledby="project-overview-heading" className="bg-background py-section">
      <div className="page-container">
        {isSplitLayout ? (
          <div className="grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:items-start lg:gap-16">
            <div data-reveal="left">
              <p className="type-label text-electric">{labels.overviewEyebrow}</p>
              <h2 id="project-overview-heading" className="mt-3 type-h2 text-primary text-balance">
                {overview.heading ?? labels.overviewHeading}
              </h2>
            </div>

            <div data-reveal="right" className="space-y-5">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="type-body text-pretty text-muted-foreground">
                  {paragraph}
                </p>
              ))}

              {bullets.length > 0 ? (
                <ul className="mt-6 grid gap-3 border-t border-border/70 pt-6">
                  {bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3 type-body text-foreground">
                      <CheckCircle2 aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : (
          <div data-reveal="" className="max-w-3xl">
            <p className="type-label text-electric">{labels.overviewEyebrow}</p>
            <h2 id="project-overview-heading" className="mt-3 type-h2 text-primary text-balance">
              {overview.heading ?? labels.overviewHeading}
            </h2>
            <p className="mt-5 type-lead text-pretty text-muted-foreground">{paragraphs[0]}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function ProjectHighlightsSection({
  highlights,
  labels,
}: {
  highlights: ProjectHighlight[];
  labels: ProjectLabels;
}) {
  const validHighlights = highlights.filter((item) => item.title.trim().length > 0);
  if (!validHighlights.length) return null;

  return (
    <section aria-labelledby="project-highlights-heading" className="bg-secondary py-section">
      <div className="page-container">
        <div data-reveal="left" className="max-w-2xl">
          <p className="type-label text-electric">{labels.highlightsEyebrow}</p>
          <h2 id="project-highlights-heading" className="mt-3 type-h2 text-primary">
            {labels.highlightsHeading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {validHighlights.map((item, index) => (
            <div
              key={`${item.title}-${index}`}
              data-reveal="subtle"
              style={revealIndex(index % 6)}
              className="flex h-full flex-col rounded-card border border-border/80 bg-surface-raised p-6 shadow-xs"
            >
              <span
                aria-hidden
                className="font-heading text-sm font-semibold tabular-nums text-primary/50"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2.5 type-h3 text-primary">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 type-small text-muted-foreground">{item.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProjectLocationSection({
  locationDetails,
  projectTitle,
  labels,
}: {
  locationDetails: ProjectLocationDetails;
  projectTitle: string;
  labels: ProjectLabels;
}) {
  const mapUrl = isSafeHttpsUrl(locationDetails.mapEmbedUrl)
    ? locationDetails.mapEmbedUrl
    : undefined;
  const landmarks =
    locationDetails.landmarks?.filter((item) => item.name.trim().length > 0) ?? [];

  if (!mapUrl && landmarks.length === 0) return null;

  const hasBoth = Boolean(mapUrl) && landmarks.length > 0;

  return (
    <section aria-labelledby="project-location-heading" className="bg-secondary py-section">
      <div className="page-container">
        <div data-reveal="left" className="max-w-2xl">
          <p className="type-label text-electric">{labels.locationEyebrow}</p>
          <h2 id="project-location-heading" className="mt-3 type-h2 text-primary">
            {labels.locationHeading}
          </h2>
        </div>

        <div className={cn("mt-8 grid gap-8", hasBoth && "lg:grid-cols-[0.58fr_0.42fr] lg:items-start")}>
          {mapUrl ? (
            <div data-reveal="left" className="overflow-hidden rounded-card border border-border bg-surface-raised shadow-xs">
              <iframe
                src={mapUrl}
                title={`Map for ${projectTitle}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[16/10] w-full border-0"
              />
            </div>
          ) : null}

          {landmarks.length > 0 ? (
            <div
              data-reveal="right"
              style={revealIndex(1)}
              className="rounded-card border border-border/80 bg-surface-raised p-6 sm:p-7"
            >
              <h3 className="type-h3 text-primary">{labels.landmarksHeading}</h3>
              <ul className="mt-5 divide-y divide-border/70">
                {landmarks.map((landmark) => (
                  <li
                    key={landmark.name}
                    className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5 type-body text-foreground">
                      <MapPin aria-hidden className="size-4 shrink-0 text-primary/70" />
                      <span className="truncate">{landmark.name}</span>
                    </span>
                    {landmark.distance ? (
                      <Badge variant="outline" className="shrink-0 tabular-nums">
                        {landmark.distance}
                      </Badge>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function ProjectFaqSection({
  faqs,
  projectSlug,
  projectTitle,
  labels,
}: {
  faqs: ProjectFaqItem[];
  projectSlug: string;
  projectTitle: string;
  labels: ProjectLabels;
}) {
  const validFaqs = faqs.filter((item) => item.question.trim() && item.answer.trim());
  if (!validFaqs.length) return null;

  const faqItems = validFaqs.map((item, index) => ({
    id: `${projectSlug}-faq-${index}`,
    question: item.question,
    answer: item.answer,
  }));

  return (
    <FaqList
      items={faqItems}
      eyebrow={labels.faqEyebrow}
      heading={`${projectTitle} ${labels.faqHeadingSuffix}`}
    />
  );
}

export function ExploreOtherProjects({
  projects,
  labels,
}: {
  projects: ProjectItem[];
  labels: ProjectLabels;
}) {
  if (!projects.length) return null;

  return (
    <section aria-labelledby="explore-other-projects-heading" className="bg-secondary py-section">
      <div className="page-container">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div data-reveal="left">
            <p className="type-label text-electric">{labels.exploreOtherEyebrow}</p>
            <h2 id="explore-other-projects-heading" className="mt-3 type-h2 text-primary">
              {labels.exploreOtherHeading}
            </h2>
          </div>
          <Link
            href="/projects"
            data-reveal="subtle"
            style={revealIndex(1)}
            className="group/link inline-flex items-center gap-1.5 rounded-sm type-button font-medium text-primary transition-colors duration-(--duration-fast) hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{labels.allProjects}</span>
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform duration-(--duration-fast) ease-(--ease-reveal) group-hover/link:translate-x-1"
            />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((otherProject, index) => (
            <div
              key={otherProject.id}
              data-reveal="subtle"
              style={revealIndex(index)}
              className="h-full"
            >
              <ProjectCard
                project={otherProject}
                labels={labels}
                index={index}
                headingLevel="h3"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
