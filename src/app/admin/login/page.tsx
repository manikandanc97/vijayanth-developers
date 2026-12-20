import type { Metadata } from "next";
import Image from "next/image";
import { getSiteSettings } from "@/lib/data/content";
import { AdminLoginForm } from "@/features/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  const settings = await getSiteSettings();
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md rounded-card border border-border bg-card p-8 shadow-md md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src={settings.logos.green.src}
            alt={settings.logos.green.alt}
            width={72}
            height={72}
            className="mb-4 size-18 rounded-full"
            preload
          />
          <p className="type-label text-electric">Developers</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-primary">{settings.brandName}</h1>
          <p className="mt-2 type-small text-muted-foreground">Sign in to manage website content.</p>
        </div>
        <AdminLoginForm />
      </div>
    </main>
  );
}
