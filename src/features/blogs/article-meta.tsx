import { formatPublicationDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BlogArticle } from "@/types/content";

/* Publication date · reading time line shared by article cards and the article header. */
export function ArticleMeta({
  article,
  readingTimeSuffix,
  className,
}: {
  article: Pick<BlogArticle, "publicationDate" | "readingTimeMinutes">;
  readingTimeSuffix: string;
  className?: string;
}) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 type-meta text-muted-foreground", className)}>
      <time dateTime={article.publicationDate}>{formatPublicationDate(article.publicationDate)}</time>
      <span aria-hidden>·</span>
      <span>
        {article.readingTimeMinutes} {readingTimeSuffix}
      </span>
    </p>
  );
}
