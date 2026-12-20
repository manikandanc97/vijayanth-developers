"use client";

import { FormEvent, useState } from "react";
import { AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ContactFormLabels, ProjectItem, ServiceItem } from "@/types/content";

/*
 * Client-side enquiry form. Submission is intentionally not connected: browser validation only,
 * and nothing leaves the page. The future submit path is a Server Action that re-validates input
 * server-side (schema + size limits), rate-limits, and stores the enquiry — see docs/ARCHITECTURE.md.
 */

export function ContactEnquiryForm({ services, projects, labels, unavailableMessage }: { services: ServiceItem[]; projects: ProjectItem[]; labels: ContactFormLabels; unavailableMessage: string }) {
  const [message, setMessage] = useState("");
  const [service, setService] = useState("");
  const [project, setProject] = useState("");

  const selectedService = services.find((item) => item.id === service);
  const selectedProject = projects.find((item) => item.slug === project);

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
        <div className="grid gap-2">
          <Label htmlFor="service">{labels.service}</Label>
          <Select name="service" value={service} onValueChange={(value) => setService(value ?? "")} required>
            <SelectTrigger id="service">
              <SelectValue placeholder={labels.servicePlaceholder}>
                {selectedService ? `${selectedService.title}${selectedService.status ? ` — ${selectedService.status}` : ""}` : null}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {services.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.title}{item.status ? ` — ${item.status}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="project">{labels.project} <span className="font-normal text-muted-foreground">{labels.optionalHint}</span></Label>
          <Select name="project" value={project} onValueChange={(value) => setProject(value ?? "")}>
            <SelectTrigger id="project">
              <SelectValue placeholder={labels.projectPlaceholder}>
                {selectedProject ? selectedProject.title : null}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {projects.map((item) => (
                <SelectItem key={item.id} value={item.slug}>
                  {item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-2"><Label htmlFor="message">{labels.message}</Label><Textarea id="message" name="message" minLength={10} required /></div>
      {message ? <p role="status" className="flex items-start gap-2 rounded-lg border border-border bg-secondary p-4 type-small text-foreground"><AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-electric" />{message}</p> : null}
      <Button type="submit" className="w-fit">{labels.submit}<Send aria-hidden data-icon="inline-end" /></Button>
    </form>
  );
}
