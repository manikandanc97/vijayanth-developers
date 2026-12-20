import { DraftingCompass, FileText, Sprout, Users } from "lucide-react"
import { SectionHeading } from "@/components/shared/section-heading"
import { revealIndex } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type {
  AboutCommitmentIcon,
  AboutCommitmentsSection as AboutCommitmentsContent,
} from "@/types/content"

const COMMITMENT_ICONS: Record<AboutCommitmentIcon, typeof DraftingCompass> = {
  planning: DraftingCompass,
  communication: FileText,
  support: Users,
  value: Sprout,
}

const COLUMN_PADDING = [
  "py-6 md:py-0 md:pr-6 lg:pr-6 lg:pl-0",
  "py-6 md:py-0 md:pl-6 lg:px-6",
  "py-6 md:py-0 md:pr-6 lg:px-6",
  "py-6 md:py-0 md:pl-6 lg:pl-6 lg:pr-0",
] as const

export function AboutCommitmentsSection({
  content,
  placeholderLabel,
}: {
  content: AboutCommitmentsContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      data-draft-note={content.draftNote}
      className="scroll-mt-24 bg-secondary py-section text-foreground"
    >
      <div className="page-container">
        {/* Section Header */}
        <div className="mb-6 flex flex-col gap-4 border-b border-border/70 pb-6 lg:mb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-8 lg:pb-8">
          <SectionHeading
            id={`${content.anchorId}-heading`}
            eyebrow={content.eyebrow}
            heading={
              <>
                {content.headingLead}{" "}
                <em className="font-normal italic">{content.headingAccent}</em>
              </>
            }
            placeholder={Boolean(content.placeholder)}
            placeholderLabel={placeholderLabel}
            eyebrowClassName="text-electric"
            revealVariant="left"
            className="max-w-2xl [&>h2]:type-h1 [&>h2]:text-primary"
          />

          <p
            data-reveal="right"
            style={revealIndex(1)}
            className="type-body max-w-md text-muted-foreground text-pretty lg:pb-1"
          >
            {content.lead}
          </p>
        </div>

        {/* Four Equal-Width Editorial Columns */}
        <div className="grid grid-cols-1 divide-y divide-border/70 md:grid-cols-2 md:gap-y-6 md:divide-y-0 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-border/70">
          {content.items.map((item, index) => {
            const Icon = COMMITMENT_ICONS[item.icon]

            return (
              <div
                key={item.id}
                data-reveal="subtle"
                style={revealIndex(index)}
                className={cn(
                  "flex flex-col items-start gap-4",
                  COLUMN_PADDING[index] ?? "py-6 md:py-0 lg:px-6"
                )}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-background text-primary"
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="type-h4 text-foreground lg:min-h-14">
                    {item.title}
                  </h3>
                  <p className="type-body max-w-none text-muted-foreground text-pretty">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
