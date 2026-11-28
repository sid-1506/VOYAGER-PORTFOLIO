"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LogoMark, LogoSpin } from "@/components/brand/Mark";
import { Calendar } from "@/components/contact/Calendar";
import { Button } from "@/components/ui/Button";
import { contact, site } from "@/content/site";
import {
  HONEYPOT,
  SLOTS,
  contactSchema,
  fieldErrorsFrom,
  formatFullDate,
  isSlotPast,
  type ContactInput,
  type FieldErrors,
} from "@/lib/contact-schema";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type Status = "idle" | "submitting" | "success" | "error";
const EMPTY: Required<ContactInput> = { name: "", company: "", email: "", date: "", time: "", message: "" };
const ORDER: (keyof ContactInput)[] = ["name", "company", "email", "date", "time", "message"];

const inputClass =
  "mt-2 w-full rounded-none border-0 border-b border-hairline bg-transparent pb-4 text-[clamp(1.5rem,2.1vw,1.75rem)] leading-tight tracking-[-0.02em] outline-none transition-colors duration-300 placeholder:text-ink/30 focus:border-ink focus-visible:outline-none aria-[invalid=true]:border-ink";

export function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  const [mounted, setMounted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // Next keeps visited pages mounted but hidden. After a successful send, reset the
  // form when the page is hidden so returning visitors see a fresh form.
  const sent = useRef(false);
  useEffect(() => {
    sent.current = status === "success";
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

  // Dates and "past" slots depend on the visitor's current IST time, so the
  // calendar and slots render only in the browser.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const set = (key: keyof ContactInput, v: string) => {
    setValues((prev) => {
      const next = { ...prev, [key]: v };
      // A new date can make the chosen slot invalid (e.g. today, earlier time).
      if (key === "date" && next.time && isSlotPast(v, next.time)) next.time = "";
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const focusFirstError = (errs: FieldErrors) => {
    const first = ORDER.find((k) => errs[k]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(
      first === "date" ? "[data-date][tabindex='0']" : first === "time" ? "input[name='time']" : `#field-${first}`,
    );
    el?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const payload = { ...values, message: values.message || undefined };
    const result = contactSchema.safeParse(payload);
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
        body: JSON.stringify({ ...payload, [HONEYPOT]: honeypot }),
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

  // Subtle entrance for the success state.
  useEffect(() => {
    if (status !== "success" || !successRef.current) return;
    const el = successRef.current;
    el.focus();
    if (prefersReducedMotion()) {
      gsap.from(el, { autoAlpha: 0, duration: 0.6 });
      return;
    }
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(el.querySelector("svg"), { rotation: -120, svgOrigin: "50 50", autoAlpha: 0, duration: 1.4 })
      .from(el.querySelectorAll("[data-rise]"), { yPercent: 110, duration: 1.2, stagger: 0.08 }, 0.15);
    return () => {
      tl.kill();
    };
  }, [status]);

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-8 py-10 outline-none">
        <LogoMark className="size-16" />
        <p className="text-statement max-w-[20ch]">
          <span className="mask-line">
            <span data-rise className="block">
              {contact.success}
            </span>
          </span>
        </p>
        <p className="text-nav text-muted">
          <span className="mask-line">
            <span data-rise className="block">
              {formatFullDate(values.date)}, {values.time} {site.timezoneLabel}
            </span>
          </span>
        </p>
      </div>
    );
  }

  const f = contact.fields;
  const busy = status === "submitting";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={busy} className="flex flex-col gap-12">
      <Field id="name" label={f.name.label} required error={errors.name}>
        <input
          id="field-name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder={f.name.placeholder}
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "error-name" : undefined}
          className={inputClass}
        />
      </Field>

      <Field id="company" label={f.company.label} required error={errors.company}>
        <input
          id="field-company"
          name="company"
          autoComplete="organization"
          value={values.company}
          onChange={(e) => set("company", e.target.value)}
          placeholder={f.company.placeholder}
          aria-required="true"
          aria-invalid={!!errors.company}
          aria-describedby={errors.company ? "error-company" : undefined}
          className={inputClass}
        />
      </Field>

      <Field id="email" label={f.email.label} required error={errors.email}>
        <input
          id="field-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          placeholder={f.email.placeholder}
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "error-email" : undefined}
          className={inputClass}
        />
      </Field>

      <Field id="date" label={f.date.label} required error={errors.date} asGroup>
        {mounted ? (
          <Calendar
            value={values.date}
            onChange={(d) => set("date", d)}
            labelledBy="label-date"
            describedBy={errors.date ? "error-date" : undefined}
            invalid={!!errors.date}
          />
        ) : (
          <div className="aspect-[7/6] w-full max-w-[448px]" />
        )}
        {values.date ? (
          <p className="text-nav text-muted mt-4" aria-live="polite">
            {formatFullDate(values.date)}
          </p>
        ) : null}
      </Field>

      <Field id="time" label={f.time.label} required error={errors.time} asGroup>
        <div
          role="radiogroup"
          aria-labelledby="label-time"
          aria-describedby={errors.time ? "error-time" : undefined}
          aria-required="true"
          className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6"
        >
          {SLOTS.map((slot) => {
            const past = mounted && !!values.date && isSlotPast(values.date, slot);
            const checked = values.time === slot;
            return (
              <label
                key={slot}
                className={`text-nav relative flex h-12 cursor-pointer items-center justify-center border tabular-nums transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 ${
                  checked ? "border-ink bg-ink text-paper" : "border-hairline hover:border-ink"
                } ${past ? "pointer-events-none opacity-25" : ""}`}
              >
                <input
                  type="radio"
                  name="time"
                  value={slot}
                  checked={checked}
                  disabled={past}
                  onChange={() => set("time", slot)}
                  className="sr-only"
                />
                {slot}
              </label>
            );
          })}
        </div>
      </Field>

      <Field id="message" label={f.message.label} error={errors.message}>
        <textarea
          id="field-message"
          name="message"
          rows={3}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={f.message.placeholder}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "error-message" : undefined}
          className={`${inputClass} resize-none`}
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

      <div className="flex flex-wrap items-center gap-6">
        <Button type="submit" disabled={busy}>
          {contact.submit}
        </Button>
        {busy ? <LogoSpin className="size-7" title="Sending" /> : null}
        <p role="alert" className="text-nav min-h-[1.2em]">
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
  asGroup,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  /** For the calendar / slots, which label themselves via aria-labelledby. */
  asGroup?: boolean;
  children: ReactNode;
}) {
  const text = (
    <>
      <span aria-hidden="true">(&nbsp;</span>
      {label}
      {required ? <span aria-hidden="true"> *</span> : null}
      {required ? <span className="sr-only"> (required)</span> : null}
      <span aria-hidden="true">&nbsp;)</span>
    </>
  );
  return (
    <div className="relative">
      {asGroup ? (
        <p id={`label-${id}`} className="text-label text-muted mb-4">
          {text}
        </p>
      ) : (
        <label htmlFor={`field-${id}`} className="text-label text-muted block">
          {text}
        </label>
      )}
      {children}
      <p id={`error-${id}`} className="text-nav mt-2 min-h-[1.2em]" aria-live="polite">
        {error ? `— ${error}` : ""}
      </p>
    </div>
  );
}
