import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { ProjectItem, ProjectLabels } from "@/types/content";

function formatIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export function ProjectCard({
  project,
  labels,
  index,
  headingLevel = "h2",
}: {
  project: ProjectItem;
  labels: ProjectLabels;
  index?: number;
  headingLevel?: "h2" | "h3";
}) {
  const excerpt = project.summary ?? project.overview?.paragraphs[0];
  const Heading = headingLevel;

  return (
    <article className="group/card interaction-card-lift flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface-raised transition-[border-color,box-shadow,transform] duration-(--duration-interaction) ease-(--ease-reveal) hover:border-primary/35 hover:shadow-lg">
      <Link
        href={`/projects/${project.slug}`}
        className="interaction-image-group relative block aspect-5/4 overflow-hidden bg-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
      >
        <Image
          src={project.image.src}
          alt={project.image.alt}
          fill
          sizes="(min-width: 1280px) 380px, (min-width: 768px) 50vw, 100vw"
          className="interaction-image-zoom object-cover"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 via-black/5 to-transparent opacity-75 transition-opacity duration-(--duration-interaction) group-hover/card:opacity-100"
        />
        {project.visualNote ? (
          <Badge
            variant="outline"
            className="absolute top-4 left-4 border-white/25 bg-black/45 px-2.5 py-1 text-[10px] tracking-[0.12em] text-white/95 backdrop-blur-sm"
          >
            {project.visualNote}
          </Badge>
        ) : null}
        {project.status ? (
          <Badge
            variant="secondary"
            className="absolute top-4 right-4 border-transparent bg-surface-raised/95 px-3 py-1 text-[11px] font-medium text-primary shadow-xs backdrop-blur-sm capitalize"
          >
            {project.status}
          </Badge>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="inline-flex min-w-0 items-center gap-1.5 type-meta text-muted-foreground">
            <MapPin aria-hidden className="size-3.5 shrink-0 text-primary/70" />
            <span className="truncate">{project.location ?? labels.locationPending}</span>
          </p>
          {index !== undefined ? (
            <span
              aria-hidden
              className="shrink-0 font-sans text-xs font-medium tracking-[0.08em] text-muted-foreground/65 tabular-nums"
            >
              {formatIndex(index)}
            </span>
          ) : null}
        </div>

        <Heading className="mt-2.5 type-h3 text-primary">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors duration-(--duration-fast) hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {project.title}
          </Link>
        </Heading>

        {excerpt ? (
          <p className="mt-2.5 line-clamp-2 type-small text-muted-foreground">
            {excerpt}
          </p>
        ) : null}

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-5">
            <Link
              href={`/projects/${project.slug}`}
              className="group/link inline-flex items-center gap-1.5 rounded-sm type-button font-medium text-primary transition-colors duration-(--duration-fast) hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>{labels.viewProject}</span>
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-(--duration-fast) ease-(--ease-reveal) group-hover/link:translate-x-1"
              />
            </Link>
            <Link
              href={`/contact?project=${project.slug}`}
              className={buttonVariants({ variant: "default", size: "sm", className: "px-5" })}
            >
              {labels.enquire}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
