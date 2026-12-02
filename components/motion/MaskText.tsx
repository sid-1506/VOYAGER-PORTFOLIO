import type { CSSProperties, ElementType, HTMLAttributes } from "react";

/**
 * Lines rise from their own mask once, on first paint (pure CSS, see .mask-line
 * in globals.css). Lines come from content so the text always breaks in the same
 * places; a line that is too long for a small screen wraps inside its mask.
 * Reduced motion: a short fade.
 */
export function MaskText({
  lines,
  as: Tag = "span",
  ...props
}: {
  lines: readonly string[];
  as?: ElementType;
} & HTMLAttributes<HTMLElement> & { [key: `data-${string}`]: string }) {
  return (
    <Tag {...props}>
      {lines.map((line, i) => (
        <span key={i} className="mask-line" style={{ "--i": i } as CSSProperties}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
