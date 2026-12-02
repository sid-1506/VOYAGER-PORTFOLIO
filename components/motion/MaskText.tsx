import type { ElementType } from "react";

/**
 * Lines rise from their own mask once, on first paint (pure CSS, see .mask-line
 * in globals.css). Lines come from content so the text always breaks in the same
 * places; a line that is too long for a small screen wraps inside its mask.
 * Reduced motion: a short fade.
 */
export function MaskText({
  lines,
  as: Tag = "span",
  className = "",
}: {
  lines: readonly string[];
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={i} className="mask-line" style={{ "--i": i } as React.CSSProperties}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
