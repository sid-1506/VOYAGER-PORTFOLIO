import type { CSSProperties } from "react";
import { VoyagerProbe } from "@/components/brand/VoyagerProbe";

/**
 * v2: the signal field. Deep space, signal blue and cream as blurred blobs,
 * the same composition as the brand banner. Positions and sizes live in
 * globals.css (.vy-hero-field, .vy-closing-field, …) so each placement can change
 * shape per breakpoint. Purely decorative.
 *
 * Put a field inside an element that is `relative isolate`: the field sits at
 * z-index -1, under the content but over the page's paper.
 */
type Blob = "blue" | "soft" | "core" | "cream" | "band";

export function Field({ className, blobs, drift = false }: { className: string; blobs: Blob[]; drift?: boolean }) {
  return (
    <div aria-hidden="true" className={`vy-field ${className}`}>
      {blobs.map((b) => (
        <div key={b} className={`vy-blob b-${b} ${drift && (b === "blue" || b === "soft") ? "vy-drift" : ""}`} />
      ))}
    </div>
  );
}

/** Grain over the whole page (and the intro), above everything, never in the way. */
export function Grain() {
  return <div aria-hidden="true" className="vy-grain" />;
}

/**
 * Voyager 1, drifting, with a ring pinging from its dish now and then.
 * `tone` is the probe's own colour: ink on cream, paper on the dark field.
 */
export function FloatingProbe({
  className = "",
  probeClassName = "w-[72px]",
  tone = "paper",
  rotate = -14,
  ping = false,
}: {
  className?: string;
  probeClassName?: string;
  tone?: "ink" | "paper";
  rotate?: number;
  ping?: boolean;
}) {
  return (
    <span aria-hidden="true" className={`relative block ${tone === "ink" ? "text-ink" : "text-paper"} ${className}`}>
      {ping ? (
        <span className="vy-ping absolute left-[38%] top-[38%] -ml-3 -mt-3 block size-6 rounded-full border border-current opacity-0" />
      ) : null}
      <VoyagerProbe
        className={`vy-float relative block h-auto ${probeClassName}`}
        style={{ "--r": `${rotate}deg` } as CSSProperties}
      />
    </span>
  );
}

/** "VOYAGER 1" in tracked caps, with one short line under it. */
export function ProbeLabel({ line, className = "" }: { line: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`block text-[12px] leading-[1.45] tracking-[0.02em] ${className}`}>
      <span className="block text-[13px] font-semibold tracking-[0.14em]">VOYAGER 1</span>
      <span className="block opacity-70">{line}</span>
    </span>
  );
}
