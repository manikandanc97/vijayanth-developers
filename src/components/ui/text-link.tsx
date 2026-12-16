import Link from "next/link"
import * as React from "react"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

/*
 * Inline text link for body copy, footers, and metadata.
 * Internal paths use next/link; http/mailto/tel render a plain <a>.
 * `newTab` opens in a new tab and announces it to screen readers.
 * `withArrow` appends a consistent Lucide ArrowRight icon with subtle hover motion.
 * For a link that should look like a button, use `buttonVariants` on <Link>.
 */
type TextLinkProps = Omit<React.ComponentProps<"a">, "href" | "target"> & {
  href: string
  newTab?: boolean
  withArrow?: boolean
}

function TextLink({
  href,
  className,
  newTab = false,
  withArrow = false,
  children,
  ...props
}: TextLinkProps) {
  const classes = cn(
    "link-inline",
    withArrow && "group/link inline-flex items-center gap-1.5 no-underline hover:underline",
    className
  )
  const tabProps = newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}
  const content = (
    <>
      {children}
      {withArrow ? (
        <ArrowRight
          className="size-4 shrink-0 transition-transform duration-(--duration-fast) ease-(--ease-standard) group-hover/link:translate-x-0.5"
          aria-hidden="true"
        />
      ) : null}
      {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  )

  if (/^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={classes} {...tabProps} {...props}>
        {content}
      </a>
    )
  }

  return (
    <Link href={href} className={classes} {...tabProps} {...props}>
      {content}
    </Link>
  )
}

export { TextLink }
