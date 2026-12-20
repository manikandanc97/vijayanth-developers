/** Formats an ISO calendar date (YYYY-MM-DD) as "19 December 2026", independent of server time zone. */
export function formatPublicationDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
