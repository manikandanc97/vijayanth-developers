import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import type { HeroSection as HeroContent } from "@/types/content"

/*
 * Hero: an expanded display headline over a full-width architectural drawing,
 * captioned like a sheet in a drawing set. The image settling in is the page's
 * single load-time motion (disabled under reduced motion).
 */
export function HeroSection({
  content,
  placeholderLabel,
}: {
  content: HeroContent
  placeholderLabel: string
}) {
  const { image } = content

  return (
    <section aria-labelledby="hero-heading" className="border-b border-border pb-section-sm">
      <div className="page-container-wide grid gap-8 pt-14 md:pt-20 lg:grid-cols-12 lg:gap-gutter lg:pt-24">
        <h1 id="hero-heading" className="type-display max-w-none lg:col-span-11">
          {content.headline}
        </h1>
        <p className="type-lead text-muted-foreground lg:col-span-6">{content.lead}</p>
        <div className="flex flex-wrap items-end gap-3 lg:col-span-5 lg:col-start-8 lg:justify-end">
          <Link
            href={content.primaryAction.href}
            className={buttonVariants({ size: "lg" })}
          >
            {content.primaryAction.label}
          </Link>
          <Link
            href={content.secondaryAction.href}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            {content.secondaryAction.label}
          </Link>
        </div>
      </div>

      <figure className="page-container-wide mt-12 md:mt-16">
        <div className="overflow-hidden border border-border-strong bg-muted motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-700 motion-safe:ease-(--ease-standard)">
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            priority
            sizes="(min-width: 1440px) 1360px, 100vw"
            className="block aspect-[4/3] h-auto w-full object-cover object-[50%_70%] md:aspect-auto"
          />
        </div>
        <figcaption className="mt-3 flex max-w-none flex-wrap items-center justify-between gap-3 type-meta text-muted-foreground">
          <span>{content.imageCaption}</span>
          <PlaceholderTag show={image.placeholder}>{placeholderLabel}</PlaceholderTag>
        </figcaption>
      </figure>
    </section>
  )
}
