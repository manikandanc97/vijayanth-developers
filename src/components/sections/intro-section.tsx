import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import type { IntroSection as IntroContent } from "@/types/content"

export function IntroSection({
  content,
  placeholderLabel,
}: {
  content: IntroContent
  placeholderLabel: string
}) {
  const [first, ...rest] = content.paragraphs

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 py-section"
    >
      <div className="page-container-wide grid gap-8 lg:grid-cols-12 lg:gap-gutter">
        <h2 id={`${content.anchorId}-heading`} className="type-h2 lg:col-span-5">
          {content.heading}
        </h2>
        <div className="flex flex-col gap-5 lg:col-span-6 lg:col-start-7">
          <PlaceholderTag show={content.placeholder}>{placeholderLabel}</PlaceholderTag>
          {first ? <p className="type-lead">{first}</p> : null}
          {rest.map((paragraph) => (
            <p key={paragraph} className="text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}
