"use client";

import { useMemo, useState } from "react";
import { GalleryLightbox } from "@/components/shared/gallery-lightbox";
import { FilterPill } from "@/components/ui/filter-pill";
import type { GalleryCategory, GalleryPageContent } from "@/types/content";

export function GalleryExplorer({ content }: { content: GalleryPageContent }) {
  const [category, setCategory] = useState<"all" | GalleryCategory>("all");
  const items = useMemo(() => content.items.filter((item) => category === "all" || item.category === category), [category, content.items]);
  const header = (
    <div role="group" aria-label={content.categoryFilterLabel} className="col-span-full mb-2 flex flex-wrap gap-2">
      <FilterPill pressed={category === "all"} onClick={() => setCategory("all")}>
        {content.allCategoriesLabel}
      </FilterPill>
      {content.categories.map((item) => (
        <FilterPill key={item.id} pressed={category === item.id} onClick={() => setCategory(item.id)}>
          {item.label}
        </FilterPill>
      ))}
    </div>
  );
  return <GalleryLightbox header={header} actionLabel={content.openImageLabel} visualDisclosure={content.visualDisclosure} items={items} closeLabel={content.closeLabel} previousLabel={content.previousLabel} nextLabel={content.nextLabel} />;
}
