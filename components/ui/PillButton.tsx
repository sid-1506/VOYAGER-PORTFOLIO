import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "ink" | "paper";

const base =
  "group inline-flex items-center gap-2 rounded-full px-4 py-2 text-nav leading-none transition-[opacity,transform] duration-500 ease-out-power3 hover:opacity-85 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  ink: "bg-ink text-paper",
  paper: "bg-paper text-ink",
};

function Inner({ children }: { children: ReactNode }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current transition-transform duration-500 ease-out-power3 group-hover:scale-150"
      />
      <span>{children}</span>
    </>
  );
}

/** Pill with a dot before the label: "● Let's talk". */
export function PillLink({
  variant = "ink",
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link className={`${base} ${variants[variant]} ${className}`} {...props}>
      <Inner>{children}</Inner>
    </Link>
  );
}

export function PillButton({
  variant = "ink",
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      <Inner>{children}</Inner>
    </button>
  );
}
