import type { ReactNode } from "react";

/** Small parenthesised meta label: "( Voyager )". */
export function Label({
  children,
  className = "",
  as: Tag = "span",
}: {
  children: ReactNode;
  className?: string;
  as?: "span" | "p" | "div";
}) {
  return (
    <Tag className={`text-label inline-block tabular-nums ${className}`}>
      <span aria-hidden="true">(&nbsp;</span>
      {children}
      <span aria-hidden="true">&nbsp;)</span>
    </Tag>
  );
}
