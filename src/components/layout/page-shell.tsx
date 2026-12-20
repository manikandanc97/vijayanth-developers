import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { ContactSection } from "@/components/shared/contact-section";
import { cn } from "@/lib/utils";
import type { ContactSection as ContactContent, SiteSettings } from "@/types/content";

/**
 * Page chrome for every public route: header, <main>, optional contact CTA, footer, and the
 * page-level RevealObserver (rendered last so its effect runs after every section has hydrated).
 * `overlayHeader` is for the homepage, whose hero sits beneath the fixed header.
 */
export function PageShell({
  settings,
  contact,
  children,
  overlayHeader = false,
  withRevealObserver = true,
}: {
  settings: SiteSettings;
  /** Contact CTA content; omit to hide the CTA (e.g. on /contact). */
  contact?: ContactContent;
  children: ReactNode;
  overlayHeader?: boolean;
  withRevealObserver?: boolean;
}) {
  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main" tabIndex={-1} className={cn("flex-1 outline-none", !overlayHeader && "pt-(--header-height) lg:pt-(--header-height-lg)")}>
        {children}
        {contact ? <ContactSection content={contact} settings={settings} /> : null}
      </main>
      <SiteFooter settings={settings} />
      {withRevealObserver ? <RevealObserver /> : null}
    </>
  );
}
