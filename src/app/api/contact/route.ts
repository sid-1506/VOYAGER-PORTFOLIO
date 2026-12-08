import { Resend } from "resend";
import { site } from "@/content/site";
import {
  HONEYPOT,
  contactSchema,
  fieldErrorsFrom,
  formatFullDate,
  type ContactData,
} from "@/lib/contact-schema";
import { buildIcs } from "@/lib/ics";
import { rateLimit } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 20_000;

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const preferredTime = (d: ContactData) => {
  if (d.date && d.time) return `${formatFullDate(d.date)}, ${d.time} ${site.timezoneLabel}`;
  if (d.date) return `${formatFullDate(d.date)}, any time`;
  if (d.time) return `Any day, ${d.time} ${site.timezoneLabel}`;
  return "No preference";
};

const rowsFor = (d: ContactData): [string, string][] => [
  ["Name", d.name],
  ["Email", d.email],
  ["Company", d.company || "Not given"],
  ["Phone", d.phone || "Not given"],
  ["Services", d.services.join(", ")],
  ["Budget", d.budget || "Not given"],
  ["Preferred call", preferredTime(d)],
  ["Message", d.message],
];

const subjectFor = (d: ContactData) => `New enquiry from ${d.name}${d.company ? `, ${d.company}` : ""}`;

function emailHtml(d: ContactData) {
  const cell = "padding:12px 16px;border-bottom:1px solid #d6d6d3;vertical-align:top;font-size:14px;line-height:1.5";
  return `<!doctype html>
<html><body style="margin:0;padding:32px;background:#eaeae7;color:#0b0b0b;font-family:-apple-system,BlinkMacSystemFont,Inter,'Helvetica Neue',Arial,sans-serif">
  <p style="margin:0 0 4px;font-size:13px;color:#6b6b6a">New enquiry from the website</p>
  <h1 style="margin:0 0 24px;font-size:24px;font-weight:400;letter-spacing:-0.02em">${escapeHtml(d.name)}${d.company ? `, ${escapeHtml(d.company)}` : ""}</h1>
  <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;border-collapse:collapse">
    ${rowsFor(d)
      .map(
        ([k, v]) =>
          `<tr><th align="left" style="${cell};width:160px;font-weight:400;color:#6b6b6a">${k}</th><td style="${cell};white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
      )
      .join("")}
  </table>
  <p style="margin:24px 0 0;font-size:13px;color:#6b6b6a">Reply to this email to answer ${escapeHtml(d.name)} directly.${
    d.date && d.time ? " A calendar invite (.ics) for the preferred time is attached." : ""
  }</p>
</body></html>`;
}

function emailText(d: ContactData) {
  return [subjectFor(d), "", ...rowsFor(d).map(([k, v]) => `${k}: ${v}`)].join("\n");
}

export async function POST(request: Request) {
  // Rate limit per client IP (Vercel sets x-forwarded-for).
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const limited = rateLimit(`contact:${ip}`);
  if (!limited.ok) {
    return json(
      { ok: false, error: "Too many requests. Please try again in a few minutes." },
      429,
      { "Retry-After": String(limited.retryAfter) },
    );
  }

  // 20KB cap: reject on the declared length, and again on the bytes actually read
  // (the header can be missing or wrong).
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return json({ ok: false, error: "Request too large." }, 413);
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) return json({ ok: false, error: "Request too large." }, 413);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Invalid request body." }, 400);
  }

  // Honeypot filled → almost certainly a bot. Pretend it worked, send nothing.
  if (typeof body[HONEYPOT] === "string" && body[HONEYPOT].trim() !== "") {
    return json({ ok: true });
  }

  const result = contactSchema.safeParse(body);
  if (!result.success) {
    return json(
      { ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrorsFrom(result.error) },
      422,
    );
  }
  const data = result.data;

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error("[contact] Missing RESEND_API_KEY, CONTACT_TO_EMAIL or CONTACT_FROM_EMAIL");
    return json(
      { ok: false, error: "The contact form isn’t set up yet. Please email us directly." },
      503,
    );
  }

  const attachments =
    data.date && data.time
      ? [
          {
            filename: "voyager-call.ics",
            content: Buffer.from(
              buildIcs({
                date: data.date,
                time: data.time,
                summary: `Call with ${data.name}${data.company ? ` (${data.company})` : ""}`,
                description: `Voyager enquiry\nEmail: ${data.email}\nServices: ${data.services.join(", ")}`,
              }),
            ),
            contentType: "text/calendar",
          },
        ]
      : undefined;

  try {
    const resend = new Resend(apiKey);
    const { data: sent, error } = await resend.emails.send({
      from,
      to,
      replyTo: data.email,
      subject: subjectFor(data),
      html: emailHtml(data),
      text: emailText(data),
      attachments,
    });
    if (error) {
      console.error("[contact] Resend error:", error.name, error.message);
      return json({ ok: false, error: "We couldn’t send your message. Please try again." }, 502);
    }
    return json({ ok: true, id: sent?.id });
  } catch (err) {
    console.error("[contact] Unexpected error:", err);
    return json({ ok: false, error: "We couldn’t send your message. Please try again." }, 500);
  }
}
