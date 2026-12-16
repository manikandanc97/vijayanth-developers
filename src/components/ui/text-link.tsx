import Link from "next/link"
import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Inline text link for body copy, footers, and metadata.
 * Internal paths use next/link; http/mailto/tel render a plain <a>.
 * `newTab` opens in a new tab and announces it to screen readers.
 * For a link that should look like a button, use `buttonVariants` on <Link>.
 */
type TextLinkProps = Omit<React.ComponentProps<"a">, "href" | "target"> & {
  href: string
  newTab?: boolean
}

function TextLink({ href, className, newTab = false, children, ...props }: TextLinkProps) {
  const classes = cn("link-inline", className)
  const tabProps = newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}
  const content = (
    <>
      {children}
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
