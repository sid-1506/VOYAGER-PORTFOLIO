import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/**
 * The one link/button style: plain text, 1px underline, an arrow that nudges on
 * hover, 44px hit area. Styles live in globals.css (.vy-link).
 */
function Inner({ children, arrow }: { children: ReactNode; arrow: string }) {
  return (
    <>
      <span className="vy-link-text">{children}</span>
      <span aria-hidden="true" className="vy-link-arrow">
        {arrow}
      </span>
    </>
  );
}

export function TextLink({
  className = "",
  children,
  arrow = "→",
  ...props
}: ComponentProps<typeof Link> & { arrow?: string }) {
  return (
    <Link className={`vy-link ${className}`} {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}

export function TextButton({
  className = "",
  children,
  arrow = "→",
  ...props
}: ComponentProps<"button"> & { arrow?: string }) {
  return (
    <button className={`vy-link ${className}`} {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
}
