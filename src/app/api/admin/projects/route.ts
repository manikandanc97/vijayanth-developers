import { createCrudHandlers } from "@/lib/admin/api-guard";
import { deleteProject, getEditableContent, upsertProject } from "@/lib/data/admin-content";

/*
 * Projects CRUD API (strictly non-financial).
 *   GET    /api/admin/projects            → list all projects
 *   POST   /api/admin/projects            → create project
 *   PUT    /api/admin/projects            → update project (requires `id`)
 *   DELETE /api/admin/projects?id=<id>    → delete project
 */

export const { GET, POST, PUT, DELETE } = createCrudHandlers({
  scope: "projects",
  entityLabel: "Project",
  revalidatePaths: ["/", "/projects"],
  list: async () => {
    const content = await getEditableContent();
    return [...content.projects].sort((a, b) => a.displayOrder - b.displayOrder);
  },
  upsert: upsertProject,
  remove: deleteProject,
});
