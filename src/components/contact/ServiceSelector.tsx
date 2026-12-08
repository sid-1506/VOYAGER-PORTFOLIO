"use client";

import { contact, serviceOptions } from "@/content/site";
import { doto } from "@/lib/fonts";

/**
 * "What do you need?": the services as large rows set in the dotted face.
 * Real checkboxes (keyboard and screen-reader accessible), visually replaced by
 * a square marker: filled and full opacity when selected, 50% when not.
 */
export function ServiceSelector({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  // Keep the content order whatever order the boxes are ticked in.
  const toggle = (opt: string, on: boolean) =>
    onChange(on ? serviceOptions.filter((o) => o === opt || value.includes(o)) : value.filter((v) => v !== opt));

  return (
    <fieldset
      aria-describedby={error ? "error-services" : undefined}
      aria-invalid={error ? true : undefined}
      className={doto.variable}
    >
      <legend className="text-meta text-muted">
        {contact.fields.services.label}
        <span aria-hidden="true"> *</span>
        <span className="sr-only">, required, choose one or more</span>
      </legend>
      <ul className="mt-3 border-t border-hairline">
        {serviceOptions.map((opt) => {
          const checked = value.includes(opt);
          return (
            <li key={opt} className="border-b border-hairline">
              <label
                className={`text-title flex min-h-11 cursor-pointer items-center gap-4 py-3 font-dot font-black tracking-[-0.04em] [font-variation-settings:"ROND"_100] transition-opacity duration-300 has-focus-visible:outline has-focus-visible:outline-offset-2 ${
                  checked ? "opacity-100" : "opacity-50 can-hover:hover:opacity-80"
                }`}
              >
                <input
                  type="checkbox"
                  name="services"
                  value={opt}
                  checked={checked}
                  onChange={(e) => toggle(opt, e.target.checked)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`size-3.5 shrink-0 border border-ink transition-colors duration-200 md:size-4 ${checked ? "bg-ink" : ""}`}
                />
                <span className="text-balance">{opt}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p id="error-services" className="text-meta mt-2 min-h-[1.35em]" aria-live="polite">
        {error ?? ""}
      </p>
    </fieldset>
  );
}
