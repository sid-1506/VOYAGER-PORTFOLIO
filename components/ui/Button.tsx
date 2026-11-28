import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/**
 * The one button style: sharp rectangle, 1px border, label + arrow, 48px tall.
 * Hover: fill wipes in from the left, text inverts, arrow nudges right.
 * Colours come from --fg/--bg, so it inverts automatically on ink sections.
 * Styles live in globals.css (.vy-btn).
 */
function Inner({ children }: { children: ReactNode }) {
  return (
    <>
      <span>{children}</span>
      <span aria-hidden="true" className="vy-btn-arrow">
        →
      </span>
    </>
  );
}

export function ButtonLink({ className = "", children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link className={`vy-btn ${className}`} {...props}>
      <Inner>{children}</Inner>
    </Link>
  );
}

export function Button({ className = "", children, ...props }: ComponentProps<"button">) {
  return (
    <button className={`vy-btn ${className}`} {...props}>
      <Inner>{children}</Inner>
    </button>
  );
}
