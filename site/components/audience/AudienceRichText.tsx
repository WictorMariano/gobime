import { cn } from "@/site/lib/cn";

type TextSegment = {
  text: string;
  highlight?: boolean;
};

type RichParagraph = {
  segments: readonly TextSegment[];
};

export function AudienceRichText({
  paragraphs,
  className,
}: {
  paragraphs: readonly RichParagraph[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-4", className)}>
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="text-pretty leading-relaxed">
          {paragraph.segments.map((segment, j) =>
            segment.highlight ? (
              <span
                key={j}
                className="font-medium text-[var(--gobime-surface-soft)]/95"
              >
                {segment.text}
              </span>
            ) : (
              <span key={j}>{segment.text}</span>
            )
          )}
        </p>
      ))}
    </div>
  );
}
