import type { BlogContentBlock } from "@/types/content";

/*
 * Renders structured article blocks as plain React text nodes. Article bodies are typed blocks,
 * never HTML strings, so CMS content cannot inject markup or scripts.
 */
function ArticleBlock({ block }: { block: BlogContentBlock }) {
  switch (block.type) {
    case "heading":
      return <h2 className="mt-10 type-h2 text-primary first:mt-0">{block.text}</h2>;
    case "quote":
      return <blockquote className="my-8 border-l-2 border-electric pl-6 type-lead italic text-primary">{block.text}</blockquote>;
    case "list":
      return (
        <ul className="my-6 grid gap-3 pl-5 text-muted-foreground">
          {block.items.map((item) => (
            <li key={item} className="list-disc pl-1">
              {item}
            </li>
          ))}
        </ul>
      );
    case "paragraph":
      return <p className="mt-5 text-muted-foreground first:mt-0">{block.text}</p>;
  }
}

export function ArticleBody({ blocks }: { blocks: BlogContentBlock[] }) {
  return blocks.map((block) => <ArticleBlock key={block.id} block={block} />);
}
