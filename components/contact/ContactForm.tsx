"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LogoSpin } from "@/components/brand/Mark";
import { ServiceSelector } from "@/components/contact/ServiceSelector";
import { TextButton } from "@/components/ui/TextLink";
import { contact } from "@/content/site";
import {
  HONEYPOT,
  SLOTS,
  contactSchema,
  fieldErrorsFrom,
  isSlotPast,
  todayIST,
  type FieldErrors,
} from "@/lib/contact-schema";

type Status = "idle" | "submitting" | "success" | "error";
type Values = {
  name: string;
  email: string;
  company: string;
  phone: string;
  services: string[];
  budget: string;
  date: string;
  time: string;
  message: string;
};
type Key = keyof Values;

const EMPTY: Values = {
  name: "",
  email: "",
  company: "",
  phone: "",
  services: [],
  budget: "",
  date: "",
  time: "",
  message: "",
};
const ORDER: Key[] = ["name", "email", "company", "phone", "services", "budget", "date", "time", "message"];

const control =
  "text-lead w-full rounded-none border-0 border-b border-hairline bg-transparent py-3 outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted focus:border-ink focus:shadow-[0_1px_0_0_var(--color-ink)] aria-[invalid=true]:border-ink";

/**
 * Underline-style inputs, left-aligned. Validated with the same zod schema as
 * the API route. Errors show inline under each field; the first one gets focus.
 */
export function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  // IST "today" is only known in the browser (the page is prerendered).
  const [today, setToday] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => setToday(todayIST()), []);

  // Next keeps visited pages mounted but hidden. After a successful send, reset
  // when the page is hidden so a returning visitor sees a fresh form.
  const sent = useRef(false);
  useEffect(() => {
    sent.current = status === "success";
    if (status === "success") successRef.current?.focus();
  }, [status]);
  useLayoutEffect(
    () => () => {
      if (!sent.current) return;
      sent.current = false;
      setValues(EMPTY);
      setErrors({});
      setStatus("idle");
    },
    [],
  );

  const set = <K extends Key>(key: K, v: Values[K]) => {
    setValues((prev) => {
      const next = { ...prev, [key]: v };
      // A new date can make the chosen time invalid (today, earlier time).
      if (key === "date" && next.time && next.date && isSlotPast(next.date, next.time)) next.time = "";
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const focusFirstError = (errs: FieldErrors) => {
    const first = ORDER.find((k) => errs[k]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(
      first === "services" ? "input[name='services']" : `#field-${first}`,
    );
    el?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const errs = fieldErrorsFrom(result.error);
      setErrors(errs);
      focusFirstError(errs);
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, [HONEYPOT]: honeypot }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
      };
      if (res.ok && data.ok) {
        setStatus("success");
        return;
      }
      if (data.fieldErrors) {
        setErrors(data.fieldErrors);
        focusFirstError(data.fieldErrors);
      }
      setFormError(data.error || contact.errorGeneric);
      setStatus("error");
    } catch {
      setFormError(contact.errorGeneric);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-8 border-t border-ink pt-8">
        <h2 ref={successRef} tabIndex={-1} className="text-heading max-w-[18ch] outline-none">
          {contact.success}
        </h2>
        <TextButton
          type="button"
          onClick={() => {
            sent.current = false;
            setValues(EMPTY);
            setErrors({});
            setStatus("idle");
          }}
        >
          {contact.sendAnother}
        </TextButton>
      </div>
    );
  }

  const f = contact.fields;
  const busy = status === "submitting";
  // suppressHydrationWarning: autofill and email-alias browser extensions write
  // attributes (style, data-*) onto inputs before React hydrates. It applies to
  // the input element only, one level deep.
  const input = (key: "name" | "email" | "company" | "phone", extra: Record<string, string> = {}) => (
    <input
      suppressHydrationWarning
      id={`field-${key}`}
      name={key}
      value={values[key]}
      onChange={(e) => set(key, e.target.value)}
      aria-invalid={!!errors[key]}
      aria-describedby={errors[key] ? `error-${key}` : undefined}
      className={control}
      {...extra}
    />
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={busy} className="flex flex-col gap-14 md:gap-20">
      <div className="grid gap-x-(--gutter) gap-y-8 sm:grid-cols-2">
        <Field id="name" label={f.name.label} required error={errors.name}>
          {input("name", { autoComplete: "name", "aria-required": "true" })}
        </Field>
        <Field id="email" label={f.email.label} required error={errors.email}>
          {input("email", { type: "email", inputMode: "email", autoComplete: "email", "aria-required": "true" })}
        </Field>
        <Field id="company" label={f.company.label} error={errors.company}>
          {input("company", { autoComplete: "organization" })}
        </Field>
        <Field id="phone" label={f.phone.label} error={errors.phone}>
          {input("phone", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
        </Field>
      </div>

      <ServiceSelector value={values.services} onChange={(v) => set("services", v)} error={errors.services} />

      <div className="grid gap-x-(--gutter) gap-y-8 sm:grid-cols-2">
        <Field id="budget" label={f.budget.label} error={errors.budget}>
          <Select
            id="field-budget"
            name="budget"
            value={values.budget}
            onChange={(v) => set("budget", v)}
            invalid={!!errors.budget}
            placeholder={f.budget.placeholder}
            options={contact.budgets}
          />
        </Field>
      </div>

      <div>
        <div className="grid gap-x-(--gutter) gap-y-8 sm:grid-cols-2">
          <Field id="date" label={f.date.label} error={errors.date} hideError>
            <input
              suppressHydrationWarning
              id="field-date"
              name="date"
              type="date"
              min={today ?? undefined}
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
              aria-invalid={!!errors.date}
              aria-describedby={`call-note${errors.date ? " error-date" : ""}`}
              className={`${control} min-h-[2.9em] [color-scheme:light] ${values.date ? "" : "text-muted"}`}
            />
          </Field>
          <Field id="time" label={f.time.label} error={errors.time} hideError>
            <Select
              id="field-time"
              name="time"
              value={values.time}
              onChange={(v) => set("time", v)}
              invalid={!!errors.time}
              describedBy={`call-note${errors.time ? " error-time" : ""}`}
              placeholder={f.time.placeholder}
              options={SLOTS}
              disabled={(slot) => !!today && !!values.date && isSlotPast(values.date, slot)}
            />
          </Field>
        </div>
        <p id="call-note" className="text-meta text-muted mt-3">
          {contact.callNote}
        </p>
        <p className="text-meta mt-1 min-h-[1.35em]" aria-live="polite">
          {errors.date ? <span id="error-date">{errors.date}</span> : null}
          {errors.date && errors.time ? " " : null}
          {errors.time ? <span id="error-time">{errors.time}</span> : null}
        </p>
      </div>

      <Field id="message" label={f.message.label} required error={errors.message}>
        <textarea
          suppressHydrationWarning
          id="field-message"
          name="message"
          rows={4}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={f.message.placeholder}
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "error-message" : undefined}
          className={`${control} resize-none`}
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Website
          <input
            type="text"
            name={HONEYPOT}
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ink pt-6">
        <TextButton type="submit" disabled={busy} className="text-lead">
          {busy ? contact.sending : contact.submit}
        </TextButton>
        {busy ? <LogoSpin className="size-5" title={contact.sending} /> : null}
        <p role="alert" className="text-meta min-h-[1.35em]">
          {formError}
        </p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hideError,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  /** The caller renders the error itself. */
  hideError?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`field-${id}`} className="text-meta text-muted flex justify-between gap-4">
        <span>
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
          {required ? <span className="sr-only">, required</span> : null}
        </span>
        {required ? null : <span>{contact.optional}</span>}
      </label>
      {children}
      {hideError ? null : (
        <p id={`error-${id}`} className="text-meta mt-2 min-h-[1.35em]" aria-live="polite">
          {error ?? ""}
        </p>
      )}
    </div>
  );
}

function Select({
  id,
  name,
  value,
  onChange,
  invalid,
  describedBy,
  placeholder,
  options,
  disabled,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
  describedBy?: string;
  placeholder: string;
  options: readonly string[];
  disabled?: (option: string) => boolean;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy ?? (invalid ? `error-${name}` : undefined)}
        className={`${control} cursor-pointer appearance-none pr-8 ${value ? "" : "text-muted"}`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} disabled={disabled?.(o)} className="text-ink">
            {o}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="text-muted pointer-events-none absolute right-0 top-1/2 -translate-y-1/2">
        ↓
      </span>
    </div>
  );
}
