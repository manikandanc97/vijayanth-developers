"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  FieldGrid,
  newItemId,
  SelectField,
  StringListField,
  TextAreaField,
  TextField,
  useEditor,
  type SaveAction,
} from "@/components/admin/form-kit";
import {
  FlatImageField,
  FlatToggleField,
  SectionEditorShell,
  TabbedRepeatableEditor,
  type EditorSectionMeta,
} from "@/components/admin/section-editor-shell";
import {
  ViewDivider,
  ViewField,
  ViewGrid,
  ViewImage,
  ViewItemSwitcher,
  ViewPillList,
  ViewStatusPill,
  ViewStringList,
} from "@/components/admin/section-view";
import type { BlogArticleInput, BlogCategoryInput } from "@/types/admin";
import type { BlogContentBlock } from "@/types/content";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft (hidden)" },
  { value: "published", label: "Published" },
] as const;
const BLOCK_TYPES = [
  { value: "paragraph", label: "Paragraph" },
  { value: "heading", label: "Heading" },
  { value: "quote", label: "Quote" },
  { value: "list", label: "Bullet list" },
] as const;

type BlogSectionId = "article" | "body" | "related-seo";

function changeBlockType(block: BlogContentBlock, type: BlogContentBlock["type"]): BlogContentBlock {
  if (type === block.type) return block;
  const text = block.type === "list" ? block.items.join("\n") : block.text;
  if (type === "list") return { id: block.id, type, items: text ? text.split("\n") : [""] };
  return { id: block.id, type, text };
}

export function BlogEditor({
  initial,
  categories,
  otherArticles,
  save,
}: {
  initial: BlogArticleInput;
  categories: BlogCategoryInput[];
  otherArticles: { slug: string; title: string }[];
  save: SaveAction<BlogArticleInput, string>;
}) {
  const router = useRouter();
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<BlogSectionId>("article");
  const isNew = !initial.id;

  const categoryLabel = (id: string) =>
    categories.find((c) => c.id === id)?.label ?? id;

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "article",
      label: "Article Details",
      description: "Title, slug, category, publication date, excerpt, and cover image.",
    },
    {
      id: "body",
      label: "Body Blocks",
      description: "Structured blocks: rendered as text, never as HTML.",
      count: value.body.length,
    },
    {
      id: "related-seo",
      label: "Related & SEO",
      description: "Related articles and search engine metadata.",
    },
  ];

  const headerExtra =
    !isNew && value.status === "published" ? (
      <div className="flex items-center justify-end">
        <a
          href={`/blogs/${value.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View live article <ExternalLink aria-hidden className="size-3.5" />
        </a>
      </div>
    ) : null;

  const relatedTitles = value.relatedSlugs.map(
    (slug) => otherArticles.find((a) => a.slug === slug)?.title ?? slug
  );

  const viewContent = (
    <>
      {activeId === "article" && (
        <>
          <ViewField label="Title" value={value.title} as="heading" />
          <ViewGrid>
            <ViewField label="URL slug" value={value.slug ? `/blogs/${value.slug}` : ""} as="mono" />
            <ViewField label="Category" value={categoryLabel(value.category)} />
            <ViewStatusPill
              label="Status"
              checked={value.status === "published"}
              onLabel="Published"
              offLabel="Draft (hidden)"
            />
            <ViewField label="Publication date" value={value.publicationDate} />
            <ViewField label="Reading time" value={`${value.readingTimeMinutes} min read`} />
            <ViewField label="Display order" value={value.displayOrder} />
          </ViewGrid>
          <ViewStatusPill
            label="Featured article"
            checked={value.featured}
            onLabel="Featured on Blogs page"
            offLabel="Standard article"
          />
          <ViewField label="Excerpt" value={value.excerpt} as="body" />
          <ViewImage label="Cover image" value={value.image} />
        </>
      )}

      {activeId === "body" && (
        <ViewItemSwitcher
          itemLabel="Block"
          items={value.body}
          itemTitle={(block) =>
            BLOCK_TYPES.find((type) => type.value === block.type)?.label ?? block.type
          }
          renderItem={(block) => (
            <>
              <ViewField
                label="Block type"
                value={BLOCK_TYPES.find((type) => type.value === block.type)?.label ?? block.type}
              />
              {block.type === "list" ? (
                <ViewStringList label="Items" items={block.items} />
              ) : block.type === "heading" ? (
                <ViewField label="Heading" value={block.text} as="heading" />
              ) : block.type === "quote" ? (
                <ViewField label="Quote" value={block.text} as="accent" />
              ) : (
                <ViewField label="Paragraph" value={block.text} as="body" />
              )}
            </>
          )}
        />
      )}

      {activeId === "related-seo" && (
        <>
          <ViewPillList label="Related articles" items={relatedTitles} empty="No related articles selected" />
          <ViewDivider title="SEO metadata" />
          <ViewField label="SEO title" value={value.seo.title} as="heading" />
          <ViewField label="SEO description" value={value.seo.description} as="body" />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as BlogSectionId)}
      dirty={dirty || isNew}
      pending={pending}
      status={status}
      defaultEditing={isNew}
      saveLabel={isNew ? "Create article" : "Save Changes"}
      onSave={(onDone, sectionLabel) =>
        submit(
          (result) => {
            onDone?.();
            if (isNew && result.data) router.replace(`/admin/blogs/${result.data}`);
          },
          { sectionLabel: isNew ? undefined : sectionLabel }
        )
      }
      onCancel={reset}
      onClearStatus={clearStatus}
      headerExtra={headerExtra}
      view={viewContent}
    >
      {activeId === "article" && (
        <>
          <TextField label="Title" value={value.title} onChange={(v) => update((d) => void (d.title = v))} required />
          <FieldGrid>
            <TextField
              label="URL slug"
              value={value.slug}
              onChange={(v) => update((d) => void (d.slug = v))}
              hint={value.slug ? `/blogs/${value.slug}` : "Leave empty to generate from the title."}
            />
            <SelectField
              label="Category"
              value={value.category}
              options={categories.map((category) => ({ value: category.id, label: category.label }))}
              onChange={(v) => update((d) => void (d.category = v ?? d.category))}
            />
            <SelectField label="Status" value={value.status} options={STATUS_OPTIONS} onChange={(v) => update((d) => void (d.status = v ?? "draft"))} />
            <TextField label="Publication date" type="date" value={value.publicationDate} onChange={(v) => update((d) => void (d.publicationDate = v))} required />
            <TextField label="Reading time (minutes)" type="number" value={value.readingTimeMinutes} onChange={(v) => update((d) => void (d.readingTimeMinutes = Number(v)))} required />
            <TextField label="Display order" type="number" value={value.displayOrder} onChange={(v) => update((d) => void (d.displayOrder = Number(v)))} hint="Lower numbers appear first." />
          </FieldGrid>
          <FlatToggleField
            label="Featured article"
            description="Leads the Blogs page. Featuring this article un-features the current one."
            checked={value.featured}
            onChange={(v) => update((d) => void (d.featured = v))}
          />
          <TextAreaField label="Excerpt" value={value.excerpt} onChange={(v) => update((d) => void (d.excerpt = v))} rows={3} required />
          <FlatImageField label="Cover image" value={value.image} onChange={(v) => update((d) => void (d.image = v))} />
        </>
      )}

      {activeId === "body" && (
        <TabbedRepeatableEditor
          itemLabel="Block"
          addLabel="Add Block"
          items={value.body}
          minItems={1}
          maxItems={120}
          onChange={(items) => update((d) => void (d.body = items))}
          itemTitle={(block) => BLOCK_TYPES.find((type) => type.value === block.type)?.label ?? block.type}
          createItem={() => ({ id: newItemId("block"), type: "paragraph" as const, text: "" })}
          renderItem={(block, set) => (
            <>
              <SelectField
                label="Block type"
                value={block.type}
                options={BLOCK_TYPES}
                onChange={(type) => set(changeBlockType(block, type ?? "paragraph"))}
              />
              {block.type === "list" ? (
                <StringListField
                  label="Bullet"
                  items={block.items}
                  onChange={(items) => set({ ...block, items })}
                  addLabel="Add bullet"
                  maxItems={30}
                />
              ) : block.type === "heading" ? (
                <TextField label="Heading" value={block.text} onChange={(text) => set({ ...block, text })} required />
              ) : (
                <TextAreaField
                  label={block.type === "quote" ? "Quote" : "Paragraph"}
                  value={block.text}
                  onChange={(text) => set({ ...block, text })}
                  rows={4}
                  required
                />
              )}
            </>
          )}
        />
      )}

      {activeId === "related-seo" && (
        <>
          {otherArticles.length > 0 && (
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-medium text-[#16261C]">Related articles (up to 6)</legend>
              {otherArticles.map((article) => {
                const checked = value.relatedSlugs.includes(article.slug);
                return (
                  <label
                    key={article.slug}
                    className="flex cursor-pointer items-center gap-3 rounded-input border border-border bg-surface-raised px-3.5 py-2.5 text-sm text-foreground"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-[#1F4430]"
                      checked={checked}
                      disabled={!checked && value.relatedSlugs.length >= 6}
                      onChange={() =>
                        update((d) => {
                          d.relatedSlugs = checked
                            ? d.relatedSlugs.filter((slug) => slug !== article.slug)
                            : [...d.relatedSlugs, article.slug];
                        })
                      }
                    />
                    {article.title}
                  </label>
                );
              })}
            </fieldset>
          )}
          <FieldGrid>
            <TextField label="SEO title" value={value.seo.title} onChange={(v) => update((d) => void (d.seo.title = v))} required />
            <TextField label="SEO description" value={value.seo.description} onChange={(v) => update((d) => void (d.seo.description = v))} required />
          </FieldGrid>
        </>
      )}
    </SectionEditorShell>
  );
}
