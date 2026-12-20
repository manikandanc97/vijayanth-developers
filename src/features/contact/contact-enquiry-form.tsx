"use client";

import { FormEvent, useState } from "react";
import { AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ContactFormLabels, ProjectItem, ServiceItem } from "@/types/content";

/*
 * Client-side enquiry form. Submission is intentionally not connected: browser validation only,
 * and nothing leaves the page. The future submit path is a Server Action that re-validates input
 * server-side (schema + size limits), rate-limits, and stores the enquiry — see docs/ARCHITECTURE.md.
 */

export function ContactEnquiryForm({ services, projects, labels, unavailableMessage }: { services: ServiceItem[]; projects: ProjectItem[]; labels: ContactFormLabels; unavailableMessage: string }) {
  const [message, setMessage] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setMessage(unavailableMessage);
  }
  return (
    <form onSubmit={submit} className="grid gap-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="full-name">{labels.fullName}</Label><Input id="full-name" name="fullName" autoComplete="name" minLength={2} required /></div>
        <div className="grid gap-2"><Label htmlFor="phone">{labels.phone}</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" pattern="[0-9+() -]{7,20}" required /></div>
      </div>
      <div className="grid gap-2"><Label htmlFor="email">{labels.email}</Label><Input id="email" name="email" type="email" autoComplete="email" required /></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="service">{labels.service}</Label><select id="service" name="service" required className="h-12 rounded-input border border-input bg-surface-raised px-3.5 text-foreground"><option value="">{labels.servicePlaceholder}</option>{services.map((service) => <option key={service.id} value={service.id}>{service.title}{service.status ? ` — ${service.status}` : ""}</option>)}</select></div>
        <div className="grid gap-2"><Label htmlFor="project">{labels.project} <span className="font-normal text-muted-foreground">{labels.optionalHint}</span></Label><select id="project" name="project" className="h-12 rounded-input border border-input bg-surface-raised px-3.5 text-foreground"><option value="">{labels.projectPlaceholder}</option>{projects.map((project) => <option key={project.id} value={project.slug}>{project.title}</option>)}</select></div>
      </div>
      <div className="grid gap-2"><Label htmlFor="message">{labels.message}</Label><Textarea id="message" name="message" minLength={10} required /></div>
      {message ? <p role="status" className="flex items-start gap-2 rounded-lg border border-border bg-secondary p-4 type-small text-foreground"><AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-electric" />{message}</p> : null}
      <Button type="submit" className="w-fit">{labels.submit}<Send aria-hidden data-icon="inline-end" /></Button>
    </form>
  );
}
