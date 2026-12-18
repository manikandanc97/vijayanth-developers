import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/*
 * Button styles. To style a Next.js <Link> as a button, apply
 * `buttonVariants({ variant, size })` to the Link's className rather than
 * nesting a <button> inside an <a>.
 *
 * Variant roles (see docs/DESIGN_SYSTEM.md → Buttons):
 *   default         Forest Green, primary action on light backgrounds.
 *   outline         Secondary action on light backgrounds (Forest Green border & text).
 *   inverse         Primary action on dark backgrounds (Sand Beige with Forest Green text).
 *   inverse-outline Secondary action on dark backgrounds (Sand Beige border, Light Ivory text).
 *   secondary       Sand surface, low-emphasis action.
 *   electric        Electric Purple, restrained accent only.
 *   ghost           Toolbar / icon actions.
 *   destructive     Irreversible actions (admin only).
 *   link            Inline text action.
 */
const buttonVariantsBase = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-button border border-transparent bg-clip-padding font-sans font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow] duration-(--duration-base) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:translate-y-px [&_[data-icon=inline-end]]:transition-transform [&_[data-icon=inline-end]]:duration-(--duration-interaction) [&_[data-icon=inline-end]]:ease-(--ease-reveal) hover:[&_[data-icon=inline-end]]:translate-x-1 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline:
          "border-primary bg-transparent text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground aria-expanded:bg-primary aria-expanded:text-primary-foreground",
        inverse:
          "bg-secondary text-primary hover:bg-background hover:text-primary-hover",
        "inverse-outline":
          "border-secondary bg-transparent text-primary-foreground hover:border-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground",
        electric:
          "bg-electric text-electric-foreground hover:bg-electric-hover",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "link-inline",
      },
      size: {
        default:
          "min-h-12 h-12 gap-2 px-5 text-sm has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-8 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-10 gap-1.5 px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        lg: "min-h-12 h-13 gap-2 px-7 text-sm has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-11 rounded-full [&_svg:not([class*='size-'])]:size-5",
        "icon-xs": "size-8 rounded-full [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 rounded-full",
        "icon-lg": "size-12 rounded-full [&_svg:not([class*='size-'])]:size-5",
      },
    },
    compoundVariants: [
      { variant: "link", size: ["default", "xs", "sm", "lg"], className: "h-auto px-0" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonVariantProps = VariantProps<typeof buttonVariantsBase>

/* Always merged through cn, so later classes (variant borders, className) win over base ones. */
function buttonVariants(props?: Parameters<typeof buttonVariantsBase>[0]) {
  return cn(buttonVariantsBase(props))
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & ButtonVariantProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={buttonVariants({ variant, size, className: className as string | undefined })}
      {...props}
    />
  )
}

export { Button, buttonVariants }
export type { ButtonVariantProps }
