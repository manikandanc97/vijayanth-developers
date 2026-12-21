"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  Building2,
  ExternalLink,
  Home,
  Images,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  PanelTop,
  Settings,
  Wrench,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LogoutButton } from "@/components/admin/logout-button";
import { useUnsavedChangesGuard } from "@/components/admin/unsaved-changes-context";

export const ADMIN_SECTIONS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/home", label: "Home Page", icon: Home },
  { href: "/admin/about", label: "About Page", icon: Info },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/projects", label: "Projects", icon: Building2 },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/careers", label: "Careers", icon: BriefcaseBusiness },
  { href: "/admin/blogs", label: "Blogs", icon: Newspaper },
  { href: "/admin/header-footer", label: "Header & Footer", icon: PanelTop },
  { href: "/admin/settings", label: "Settings & Contact", icon: Settings },
] as const;

function activeSection(pathname: string) {
  return [...ADMIN_SECTIONS].reverse().find((section) =>
    section.href === "/admin" ? pathname === "/admin" : pathname === section.href || pathname.startsWith(`${section.href}/`)
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = activeSection(pathname);
  const guard = useUnsavedChangesGuard();

  return (
    <ul className="grid gap-1">
      {ADMIN_SECTIONS.map(({ href, label, icon: Icon }) => {
        const isActive = active?.href === href;
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={(event) => {
                if (isActive) {
                  onNavigate?.();
                  return;
                }
                if (guard && !guard.requestNavigation(href, onNavigate)) {
                  event.preventDefault();
                  return;
                }
                onNavigate?.();
              }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-button px-4 py-2.5 text-sm font-medium transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--electric-300)",
                isActive
                  ? "bg-secondary text-primary shadow-xs"
                  : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              )}
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-4.5 transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-secondary/75 group-hover:text-primary-foreground"
                )}
              />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="block rounded-button px-3 py-1 focus-visible:outline-2 focus-visible:outline-(--electric-300)">
      <span className="block font-heading text-2xl font-semibold leading-tight text-(--sand-50)">Vijayanth</span>
      <span className="type-label text-(--sand-200)/70">Developers</span>
    </Link>
  );
}

/** Forest Green sidebar for large screens. */
export function AdminSidebar() {
  return (
    <aside className="hidden h-dvh w-64 shrink-0 flex-col gap-6 bg-primary px-4 pt-6 pb-14 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex">
      <Brand />
      <nav aria-label="Admin sections" className="min-h-0 flex-1 overflow-y-auto">
        <NavLinks />
      </nav>
      <p className="border-t border-primary-foreground/10 px-3 pt-4 type-small text-(--sand-200)/65">
        Changes publish to the live site on save.
      </p>
    </aside>
  );
}

/** Menu button + slide-over drawer for small screens. */
function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  return (
      <div className="lg:hidden">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Open admin menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu aria-hidden />
        </Button>
        {open && createPortal(
          <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="flex w-72 max-w-[85vw] flex-col gap-8 bg-primary px-4 py-6 shadow-lg">
              <div className="flex items-start justify-between">
                <Brand />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close admin menu"
                  className="rounded-full p-2 text-(--sand-50) hover:bg-(--sand-50)/10 focus-visible:outline-2 focus-visible:outline-(--electric-300)"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <nav aria-label="Admin sections" className="flex-1 overflow-y-auto">
                <NavLinks onNavigate={() => setOpen(false)} />
              </nav>
            </div>
            <button type="button" aria-label="Close admin menu" className="flex-1 bg-(--forest-950)/50" onClick={() => setOpen(false)} />
          </div>,
          document.body
        )}
      </div>
  );
}

/** Top bar: current section title, live-site link and logout. */
export function AdminTopBar() {
  const pathname = usePathname();
  const section = activeSection(pathname);
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <AdminMobileNav />
        <span className="truncate font-heading text-xl font-semibold text-foreground md:text-2xl">
          {section?.label ?? "Admin"}
        </span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2.5 sm:gap-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "hidden items-center justify-center gap-2 sm:inline-flex",
          })}
        >
          View Live Site <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
        </a>
        <LogoutButton>
          <LogOut aria-hidden className="h-4 w-4 shrink-0" /> <span className="hidden sm:inline">Logout</span>
        </LogoutButton>
      </div>
    </header>
  );
}
