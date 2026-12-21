import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  ExternalLink,
  Images,
  Inbox,
  Newspaper,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { getDashboardCounts } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Dashboard" };

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="type-label text-muted-foreground">{label}</span>
        <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
          <Icon aria-hidden className="size-5" />
        </span>
      </div>
      <p className="font-heading text-5xl font-semibold tabular-nums text-primary">{value}</p>
      <p className="type-small text-muted-foreground">{detail}</p>
    </>
  );
  const className =
    "flex flex-col gap-3 rounded-card border border-border bg-card p-6 transition-colors duration-(--duration-base)";
  return href ? (
    <Link href={href} className={`${className} hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

const QUICK_ACTIONS = [
  { href: "/admin/projects/new", label: "Add a project", icon: Plus },
  { href: "/admin/blogs/new", label: "Write an article", icon: Plus },
  { href: "/admin/gallery", label: "Update the gallery", icon: Images },
  { href: "/admin/careers", label: "Post a job opening", icon: BriefcaseBusiness },
  { href: "/admin/settings", label: "Edit contact details", icon: Settings },
] as const;

export default async function AdminDashboardPage() {
  await requireAdmin();
  const counts = await getDashboardCounts();

  return (
    <div className="pb-12">
      <AdminPageIntro
        eyebrow="Overview"
        title="Welcome back"
        description="Manage the content of the Vijayanth Developers website. Saved changes appear on the live site immediately."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Building2} label="Projects" value={String(counts.projects)} detail={`${counts.featuredProjects} featured on the homepage`} href="/admin/projects" />
        <StatCard icon={Images} label="Gallery" value={String(counts.galleryItems)} detail="Images on the gallery page" href="/admin/gallery" />
        <StatCard icon={Newspaper} label="Blogs" value={String(counts.blogs.published)} detail={`Published · ${counts.blogs.draft} draft`} href="/admin/blogs" />
        <StatCard icon={BriefcaseBusiness} label="Careers" value={String(counts.careers.published)} detail={`Open roles · ${counts.careers.draft} draft · ${counts.careers.cultureCards} culture cards`} href="/admin/careers" />
        <StatCard
          icon={Inbox}
          label="Enquiries"
          value={counts.enquiries === null ? "—" : String(counts.enquiries)}
          detail={counts.enquiries === null ? "Not connected yet: the contact form does not store enquiries." : "Received enquiries"}
        />
      </div>

      <section aria-labelledby="quick-actions" className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-card border border-border bg-card p-6 md:p-8">
          <h2 id="quick-actions" className="font-heading text-2xl font-semibold">Quick actions</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {QUICK_ACTIONS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-input border border-border bg-surface-raised px-4 py-3 text-sm font-medium transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-electric-subtle text-electric">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <span className="flex-1">{label}</span>
                  <ArrowRight aria-hidden className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between gap-6 rounded-card bg-primary p-6 text-primary-foreground md:p-8">
          <div>
            <p className="type-label text-(--sand-200)/80">Live website</p>
            <p className="mt-2 font-heading text-2xl font-semibold">See your changes as visitors do.</p>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "inverse",
              size: "sm",
              className: "inline-flex w-fit items-center justify-center gap-2",
            })}
          >
            View Live Site <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
          </a>
        </div>
      </section>
    </div>
  );
}
