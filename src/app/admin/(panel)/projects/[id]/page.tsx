import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { deleteProjectAction, saveProjectAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { DeleteRecordButton } from "@/components/admin/delete-record-button";
import { ProjectEditor } from "@/features/admin/project-editor";
import type { ProjectInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Edit project" };

export default async function AdminProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { projects } = await getEditableContent();
  const isNew = id === "new";
  const project = isNew ? undefined : projects.find((item) => item.id === id);
  if (!isNew && !project) notFound();

  const initial: ProjectInput = project
    ? {
        id: project.id,
        slug: project.slug,
        title: project.title,
        location: project.location,
        category: project.category,
        status: project.status,
        projectType: project.projectType,
        summary: project.summary,
        areaSqFt: project.areaSqFt,
        completionYear: project.completionYear,
        displayOrder: project.displayOrder,
        featured: project.featured,
        image: project.image,
        snapshot: project.snapshot,
        overview: project.overview,
        highlights: project.highlights,
        gallery: project.gallery,
        locationDetails: project.locationDetails,
        faqs: project.faqs,
        seo: project.seo,
      }
    : {
        id: "",
        slug: "",
        title: "",
        displayOrder: projects.reduce((max, item) => Math.max(max, item.displayOrder), 0) + 1,
        featured: false,
        image: { src: "", alt: "", width: 1200, height: 900 },
      };

  return (
    <div>
      <Link href="/admin/projects" className="mb-4 inline-flex items-center justify-center gap-2 type-small text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="h-4 w-4 shrink-0" /> All projects
      </Link>
      <AdminPageIntro
        eyebrow={isNew ? "New project" : "Edit project"}
        title={project?.title ?? "New project"}
        actions={project && <DeleteRecordButton id={project.id} name={project.title} remove={deleteProjectAction} redirectTo="/admin/projects" />}
      />
      <ProjectEditor key={initial.id || "new"} initial={initial} save={saveProjectAction} />
    </div>
  );
}
