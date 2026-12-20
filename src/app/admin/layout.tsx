import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: { default: "Admin | Vijayanth Developers", template: "%s | Vijayanth Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-background text-foreground">
      {children}
      <Toaster position="bottom-right" closeButton expand={false} duration={4000} />
    </div>
  );
}
