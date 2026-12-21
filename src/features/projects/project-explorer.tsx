"use client";

import { MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterPill } from "@/components/ui/filter-pill";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProjectCard } from "@/features/projects/project-card";
import { revealIndex } from "@/lib/motion";
import type { ProjectItem, ProjectLabels, ProjectStatus } from "@/types/content";

const statuses: ("all" | ProjectStatus)[] = ["all", "ongoing", "completed", "upcoming"];

export function ProjectExplorer({
  projects,
  labels,
  emptyHeading,
  emptyLead,
}: {
  projects: ProjectItem[];
  labels: ProjectLabels;
  emptyHeading: string;
  emptyLead: string;
}) {
  const [status, setStatus] = useState<"all" | ProjectStatus>("all");
  const [location, setLocation] = useState("all");
  const [hasInteracted, setHasInteracted] = useState(false);

  const locations = useMemo(
    () => [...new Set(projects.flatMap((project) => (project.location ? [project.location] : [])))],
    [projects]
  );

  const filtered = useMemo(
    () =>
      projects.filter(
        (project) =>
          (status === "all" || project.status === status) &&
          (location === "all" || project.location === location)
      ),
    [projects, status, location]
  );

  return (
    <div>
      {/* Filter toolbar */}
      <div
        data-reveal="subtle"
        className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-center lg:justify-between"
      >
        <div role="group" aria-label={labels.statusFilterLabel} className="flex flex-wrap items-center gap-2">
          {statuses.map((item) => (
            <FilterPill
              key={item}
              pressed={status === item}
              onClick={() => {
                setHasInteracted(true);
                setStatus(item);
              }}
              className="capitalize"
            >
              {item === "all" ? labels.allProjects : item}
            </FilterPill>
          ))}
        </div>

        {locations.length ? (
          <div className="flex items-center gap-3 self-start lg:self-auto">
            <span id="projects-location-label" className="type-label text-muted-foreground">
              {labels.locationFilter}
            </span>
            <Select
              value={location}
              onValueChange={(value) => {
                setHasInteracted(true);
                setLocation(value ?? "all");
              }}
            >
              <SelectTrigger
                size="sm"
                aria-labelledby="projects-location-label"
                className="w-56"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <MapPin aria-hidden className="size-4 shrink-0 text-primary/70" />
                  <SelectValue placeholder={labels.allLocations}>
                    {location === "all" ? labels.allLocations : location}
                  </SelectValue>
                </span>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="all">{labels.allLocations}</SelectItem>
                {locations.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      {/* Project cards grid */}
      {filtered.length ? (
        <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project, index) => (
            <div
              key={project.id}
              data-reveal="subtle"
              data-revealed={hasInteracted ? "" : undefined}
              style={revealIndex(index % 6)}
              className="h-full"
            >
              <ProjectCard
                project={project}
                labels={labels}
                index={index}
                headingLevel="h2"
              />
            </div>
          ))}
        </div>
      ) : (
        <div data-reveal="subtle" data-revealed={hasInteracted ? "" : undefined}>
          <EmptyState
            headingLevel="h2"
            heading={emptyHeading}
            lead={emptyLead}
            className="mt-10 rounded-card border border-border bg-secondary px-6 py-16"
          />
        </div>
      )}
    </div>
  );
}
