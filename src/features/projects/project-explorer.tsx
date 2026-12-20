"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FilterPill } from "@/components/ui/filter-pill";
import type { ProjectItem, ProjectLabels, ProjectStatus } from "@/types/content";

const statuses: ("all" | ProjectStatus)[] = ["all", "ongoing", "completed", "upcoming"];

export function ProjectExplorer({ projects, labels, emptyHeading, emptyLead }: { projects: ProjectItem[]; labels: ProjectLabels; emptyHeading: string; emptyLead: string }) {
  const [status, setStatus] = useState<"all" | ProjectStatus>("all");
  const [location, setLocation] = useState("all");
  const locations = useMemo(() => [...new Set(projects.flatMap((project) => project.location ? [project.location] : []))], [projects]);
  const filtered = projects.filter((project) => (status === "all" || project.status === status) && (location === "all" || project.location === location));

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-border py-5 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={labels.statusFilterLabel} className="flex flex-wrap gap-2">
          {statuses.map((item) => (
            <FilterPill key={item} pressed={status === item} onClick={() => setStatus(item)} className="capitalize">
              {item === "all" ? labels.allProjects : item}
            </FilterPill>
          ))}
        </div>
        {locations.length ? (
          <label className="flex items-center gap-3 type-small font-medium">
            <span>{labels.locationFilter}</span>
            <select value={location} onChange={(event) => setLocation(event.target.value)} className="h-10 rounded-input border border-input bg-surface-raised px-3 text-foreground">
              <option value="all">{labels.allLocations}</option>
              {locations.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        ) : null}
      </div>

      {filtered.length ? (
        <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <article key={project.id} className="group/card interaction-card-lift overflow-hidden rounded-card border border-border bg-surface-raised">
              <Link href={`/projects/${project.slug}`} className="interaction-image-group relative block aspect-5/4 overflow-hidden">
                <Image src={project.image.src} alt={project.image.alt} fill sizes="(min-width: 1280px) 380px, (min-width: 768px) 50vw, 100vw" className="interaction-image-zoom object-cover" />
                {project.visualNote ? <Badge variant="outline" className="absolute top-4 right-4 border-primary-foreground/25 bg-foreground/75 text-primary-foreground">{project.visualNote}</Badge> : null}
              </Link>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="type-h3 text-primary"><Link href={`/projects/${project.slug}`}>{project.title}</Link></h2>
                  {project.status ? <Badge variant="electric" className="capitalize">{project.status}</Badge> : null}
                </div>
                <p className="mt-2 inline-flex items-center gap-2 type-meta text-muted-foreground"><MapPin aria-hidden className="size-4" />{project.location ?? labels.locationPending}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/projects/${project.slug}`} className={buttonVariants({ variant: "outline", size: "sm" })}>{labels.viewProject}<ArrowRight aria-hidden data-icon="inline-end" /></Link>
                  <Link href={`/contact?project=${project.slug}`} className={buttonVariants({ variant: "default", size: "sm" })}>{labels.enquire}</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState headingLevel="h2" heading={emptyHeading} lead={emptyLead} className="mt-10 bg-secondary px-6 py-16" />
      )}
    </div>
  );
}
