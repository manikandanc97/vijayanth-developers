import { ServiceDetailSkeleton } from "@/components/shared/page-skeletons";

export default function ServiceDetailLoading() {
  return (
    <div className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)">
      <ServiceDetailSkeleton />
    </div>
  );
}
