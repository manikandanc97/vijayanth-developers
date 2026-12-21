import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { deleteProjectAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { DeleteRecordButton } from "@/components/admin/delete-record-button";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Projects" };

const STATUS_LABELS = { ongoing: "Ongoing", completed: "Completed", upcoming: "Upcoming" } as const;

export default async function AdminProjectsPage() {
  await requireAdmin();
  const { projects } = await getEditableContent();
  const sorted = [...projects].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="pb-12">
      <AdminPageIntro
        eyebrow="Portfolio"
        title="Projects"
        description="Developments listed on the Projects page and homepage. Projects never show pricing."
        actions={
          <Link
            href="/admin/projects/new"
            className={buttonVariants({
              size: "sm",
              className: "inline-flex items-center justify-center gap-2",
            })}
          >
            <Plus aria-hidden className="h-4 w-4 shrink-0" /> New project
          </Link>
        }
      />

      {sorted.length === 0 ? (
        <p className="rounded-card border border-dashed border-border p-10 text-center text-muted-foreground">No projects yet.</p>
      ) : (
        <ul className="grid gap-3">
          {sorted.map((project) => (
            <li key={project.id} className="flex flex-wrap items-center gap-4 rounded-card border border-border bg-card p-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-image bg-secondary">
                <Image src={project.image.src} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-48 flex-1">
                <p className="flex items-center gap-2 font-heading text-xl font-semibold">
                  {project.title}
                  {project.featured && <Star aria-label="Featured" className="size-4 fill-electric text-electric" />}
                </p>
                <p className="type-small text-muted-foreground">
                  {project.location ?? "Location pending"} · /projects/{project.slug} · Order {project.displayOrder}
                </p>
              </div>
              <Badge variant={project.status ? "electric" : "status"}>{project.status ? STATUS_LABELS[project.status] : "Status pending"}</Badge>
              <div className="flex items-center gap-1">
                <Link
                  href={`/admin/projects/${project.id}`}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "inline-flex items-center justify-center gap-2",
                  })}
                >
                  <Pencil aria-hidden className="h-4 w-4 shrink-0" /> Edit
                </Link>
                <DeleteRecordButton id={project.id} name={project.title} remove={deleteProjectAction} compact />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
