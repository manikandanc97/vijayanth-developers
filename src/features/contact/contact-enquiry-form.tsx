"use client";

import { FormEvent, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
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

type FeedbackState =
  | { tone: "success"; text: string }
  | { tone: "error"; text: string }
  | null;

function buildWhatsAppUrl(number: string | undefined, message: string | undefined): string | null {
  const digits = number?.replace(/\D/g, "") ?? "";
  if (digits.length < 7) return null;
  const query = message?.trim() ? `?text=${encodeURIComponent(message.trim())}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function ContactEnquiryForm({
  services,
  projects,
  labels,
  unavailableMessage,
  whatsappNumber,
  whatsappMessage,
}: {
  services: ServiceItem[];
  projects: ProjectItem[];
  labels: ContactFormLabels;
  unavailableMessage: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
}) {
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [service, setService] = useState("");
  const [project, setProject] = useState("");
  const [pending, setPending] = useState(false);

  const selectedService = services.find((item) => item.id === service);
  const selectedProject = projects.find((item) => item.slug === project);
  const whatsappUrl = buildWhatsAppUrl(whatsappNumber, whatsappMessage);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || pending) return;

    const formData = new FormData(form);
    setPending(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: String(formData.get("fullName") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          email: String(formData.get("email") ?? ""),
          service: service || String(formData.get("service") ?? ""),
          project: project || String(formData.get("project") ?? ""),
          message: String(formData.get("message") ?? ""),
          website: String(formData.get("website") ?? ""),
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        setFeedback({
          tone: "error",
          text: payload?.error || unavailableMessage,
        });
        return;
      }

      form.reset();
      setService("");
      setProject("");
      setFeedback({
        tone: "success",
        text: payload.message || "Thank you. Our team has received your enquiry.",
      });
    } catch {
      setFeedback({
        tone: "error",
        text: unavailableMessage,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate={false}>
      {/* Hidden honeypot field for spam bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="full-name">{labels.fullName}</Label>
          <Input id="full-name" name="fullName" autoComplete="name" minLength={2} maxLength={120} required disabled={pending} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone">{labels.phone}</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" pattern="[0-9+() -]{7,20}" required disabled={pending} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">{labels.email}</Label>
        <Input id="email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={pending} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="service">{labels.service}</Label>
          <Select name="service" value={service} onValueChange={(value) => setService(value ?? "")} required disabled={pending}>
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
          <Label htmlFor="project">
            {labels.project}{" "}
            <span className="font-normal text-muted-foreground">{labels.optionalHint}</span>
          </Label>
          <Select name="project" value={project} onValueChange={(value) => setProject(value ?? "")} disabled={pending}>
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

      <div className="grid gap-2">
        <Label htmlFor="message">{labels.message}</Label>
        <Textarea id="message" name="message" minLength={10} maxLength={2000} required disabled={pending} />
      </div>

      {feedback ? (
        <Alert
          variant={feedback.tone === "error" ? "destructive" : "default"}
          className={feedback.tone === "success" ? "border-primary/20 bg-primary/5 text-foreground" : undefined}
        >
          {feedback.tone === "success" ? (
            <CheckCircle2 aria-hidden className="size-4 text-primary" />
          ) : (
            <AlertCircle aria-hidden className="size-4" />
          )}
          <AlertDescription className={feedback.tone === "success" ? "text-foreground" : undefined}>
            {feedback.text}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <Loader2 aria-hidden className="animate-spin" data-icon="inline-start" />
              Sending…
            </>
          ) : (
            <>
              {labels.submit}
              <Send aria-hidden data-icon="inline-end" />
            </>
          )}
        </Button>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            <MessageCircle aria-hidden data-icon="inline-start" />
            Chat on WhatsApp
          </a>
        ) : null}
      </div>
    </form>
  );
}
