import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/sections/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/lib/utils";
import type {
  ServiceItem,
  ServicesSection as ServicesContent,
} from "@/types/content";
import { revealIndex } from "@/lib/motion";

function ServiceVisualBadge({ label }: { label?: string }) {
  if (!label) return null;

  return (
    <Badge
      variant="outline"
      className="absolute top-3 left-3 border-primary-foreground/25 bg-foreground/75 text-primary-foreground/95 backdrop-blur-xs"
    >
      {label}
    </Badge>
  );
}

export function ServicesSection({
  content,
  services,
  placeholderLabel,
}: {
  content: ServicesContent;
  services: ServiceItem[];
  placeholderLabel: string;
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 bg-background py-section"
    >
      <div className="page-container">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id={`${content.anchorId}-heading`}
            eyebrow={content.eyebrow}
            heading={content.heading}
            placeholder={Boolean(content.placeholder)}
            placeholderLabel={placeholderLabel}
            className="max-w-2xl [&>h2]:type-h1"
          />
          <Link
            href={content.action.href}
            data-reveal=""
            style={revealIndex(1)}
            className={buttonVariants({ variant: "default" })}
          >
            {content.action.label}
            <ArrowRight aria-hidden data-icon="inline-end" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:mt-12 md:grid-cols-2">
          {services.map((service, index) => {
            if (service.variant === "featured-horizontal") {
              return (
                <article
                  key={service.id}
                  data-reveal=""
                  style={revealIndex(index)}
                  className="group grid grid-cols-1 overflow-hidden rounded-card border border-border bg-surface-raised transition-[border-color,box-shadow] duration-(--duration-base) ease-(--ease-standard) hover:border-border-strong hover:shadow-sm md:col-span-2 lg:grid-cols-[2fr_3fr]"
                >
                  <div className="relative aspect-16/10 overflow-hidden bg-secondary lg:aspect-auto lg:min-h-[300px]">
                    <Image
                      src={service.image.src}
                      alt={service.image.alt}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1280px) 460px, (min-width: 1024px) 40vw, 100vw"
                      className="object-cover object-center transition-[scale] duration-(--duration-slow) ease-(--ease-reveal) group-hover:scale-[1.03]"
                    />
                    <ServiceVisualBadge label={service.visualNote} />
                  </div>

                  <div className="flex flex-col justify-center gap-3 p-6 lg:p-10">
                    {service.status ? (
                      <Badge variant="electric">{service.status}</Badge>
                    ) : null}
                    <h3 className="type-card-title text-foreground">{service.title}</h3>
                    <p className="type-body max-w-none text-muted-foreground">
                      {service.description}
                    </p>
                    <div className="pt-1">
                      <TextLink
                        href={service.action.href}
                        withArrow
                        className="font-sans text-sm font-semibold text-primary hover:text-link-hover"
                      >
                        {service.action.label}
                      </TextLink>
                    </div>
                  </div>
                </article>
              );
            }

            const isForest = service.variant === "forest";

            return (
              <article
                key={service.id}
                data-reveal=""
                style={revealIndex(index)}
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-card border p-6 transition-[border-color,box-shadow] duration-(--duration-base) ease-(--ease-standard) hover:shadow-sm lg:p-8",
                  isForest
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface-raised text-card-foreground hover:border-border-strong"
                )}
              >
                <div className="flex flex-1 flex-col gap-3">
                  <h3
                    className={cn(
                      "type-card-title",
                      isForest ? "text-primary-foreground" : "text-foreground"
                    )}
                  >
                    {service.title}
                  </h3>
                  <p
                    className={cn(
                      "type-body max-w-none",
                      isForest
                        ? "text-primary-foreground/85"
                        : "text-muted-foreground"
                    )}
                  >
                    {service.description}
                  </p>
                  <div className="mt-auto pt-3">
                    <TextLink
                      href={service.action.href}
                      withArrow
                      className={cn(
                        "font-sans text-sm font-semibold",
                        isForest
                          ? "text-secondary hover:text-primary-foreground"
                          : "text-primary hover:text-link-hover"
                      )}
                    >
                      {service.action.label}
                    </TextLink>
                  </div>
                </div>

                <div className="relative mt-6 aspect-16/9 w-full overflow-hidden rounded-image bg-secondary">
                  <Image
                    src={service.image.src}
                    alt={service.image.alt}
                    fill
                    loading="lazy"
                    sizes="(min-width: 1280px) 540px, (min-width: 768px) 46vw, 100vw"
                    className="object-cover object-center transition-[scale] duration-(--duration-slow) ease-(--ease-reveal) group-hover:scale-[1.03]"
                  />
                  <ServiceVisualBadge label={service.visualNote} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
