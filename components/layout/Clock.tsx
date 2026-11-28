"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timezone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/**
 * Live IST clock, e.g. "14:32 IST". The time is only known in the browser
 * (the page is prerendered), so the server renders a neutral placeholder.
 */
export function Clock({ prefix, className = "" }: { prefix?: string; className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(formatter.format(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix ? `${prefix} — ` : null}
      <time suppressHydrationWarning>{time ?? "--:--"}</time> {site.timezoneLabel}
    </span>
  );
}
