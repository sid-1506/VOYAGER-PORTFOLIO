import { z } from "zod";
import { contact, serviceOptions, site } from "@/content/site";

/**
 * Shared by the contact form (client) and /api/contact (server),
 * so both validate exactly the same way.
 */

/* ---------------- Time slots (IST) ---------------- */

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = (mins: number) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/** Start times from 10:00 to 18:30, so the last 30-minute slot ends at 19:00. */
export const SLOTS: [string, ...string[]] = (() => {
  const out: string[] = [];
  const end = toMinutes(contact.slots.end);
  for (let t = toMinutes(contact.slots.start); t + contact.slots.stepMinutes <= end; t += contact.slots.stepMinutes) {
    out.push(toHHMM(t));
  }
  return out as [string, ...string[]];
})();

/* ---------------- Dates in IST ---------------- */

/** Today's date in IST as YYYY-MM-DD. */
export const todayIST = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: site.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

/** Minutes since midnight in IST. */
export const nowMinutesIST = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
};

/** A slot is bookable only if it starts later than the current IST time. */
export const isSlotPast = (date: string, time: string, now = new Date()) =>
  date === todayIST(now) && toMinutes(time) <= nowMinutesIST(now);

const isRealDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

/** "2026-12-07" → "Monday, 7 December 2026" */
export const formatFullDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
};

/* ---------------- Schema ---------------- */

const optionalText = (max: number, tooLong: string) => z.string().trim().max(max, tooLong);

export const contactSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your name.").max(100, "That name is too long."),
    email: z
      .string()
      .trim()
      .min(1, "Please enter your email so we can reply.")
      .max(200, "That email is too long.")
      .pipe(z.email("Please enter a valid email address.")),
    company: optionalText(120, "That company name is too long."),
    phone: optionalText(30, "That phone number is too long.").refine(
      (v) => v === "" || /^\+?[\d\s().-]{6,}$/.test(v),
      "Please enter a valid phone number, or leave it empty.",
    ),
    services: z
      .array(z.enum(serviceOptions, { message: "Please choose from the list." }))
      .min(1, "Please choose at least one.")
      .refine((v) => new Set(v).size === v.length, "Please choose each option once."),
    budget: z.union([z.enum(contact.budgets), z.literal("")], { message: "Please choose a range from the list." }),
    date: z.union([
      z.literal(""),
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date.")
        .refine(isRealDate, "Please pick a valid date.")
        .refine((d) => d >= todayIST(), "Please pick today or a later date."),
    ]),
    time: z.union([z.literal(""), z.enum(SLOTS)], { message: "Please pick a time from the list." }),
    message: z
      .string()
      .trim()
      .min(1, "Please tell us a little about the project.")
      .max(2000, "Please keep the message under 2000 characters."),
  })
  .superRefine((v, ctx) => {
    if (v.date && v.time && isSlotPast(v.date, v.time)) {
      ctx.addIssue({
        code: "custom",
        path: ["time"],
        message: "That time has already passed today. Please pick a later one.",
      });
    }
  });

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
export type FieldErrors = Partial<Record<keyof ContactInput, string>>;

/** First error message per field. */
export const fieldErrorsFrom = (error: z.ZodError): FieldErrors => {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const out: FieldErrors = {};
  for (const [k, v] of Object.entries(flat)) if (v?.[0]) out[k as keyof ContactInput] = v[0];
  return out;
};

/** Name of the hidden honeypot field. Real people never fill it in. */
export const HONEYPOT = "website";
