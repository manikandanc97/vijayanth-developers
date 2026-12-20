import { ProjectDetailSkeleton } from "@/components/shared/page-skeletons";

export default function ProjectDetailLoading() {
  return (
    <div className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)">
      <ProjectDetailSkeleton />
    </div>
  );
}
