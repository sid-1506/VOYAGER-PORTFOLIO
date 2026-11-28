"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { formatFullDate, todayIST } from "@/lib/contact-schema";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MAX_MONTHS_AHEAD = 12;

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m: m - 1, d };
};
const addDays = (s: string, n: number) => {
  const { y, m, d } = parse(s);
  const dt = new Date(Date.UTC(y, m, d + n));
  return iso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
};

/**
 * Minimal month calendar in ink/paper. Past dates (in IST) are disabled.
 * Keyboard: arrow keys move by day/week, Home/End to week start/end,
 * PageUp/PageDown change month, Enter/Space selects.
 */
export function Calendar({
  value,
  onChange,
  labelledBy,
  describedBy,
  invalid,
}: {
  value: string;
  onChange: (date: string) => void;
  labelledBy: string;
  describedBy?: string;
  invalid?: boolean;
}) {
  const today = useMemo(() => todayIST(), []);
  const t = parse(today);
  const [view, setView] = useState(() => {
    const p = parse(value || today);
    return { y: p.y, m: p.m };
  });
  const [focusDate, setFocusDate] = useState(value || today);
  const grid = useRef<HTMLDivElement>(null);

  const monthIndex = (y: number, m: number) => y * 12 + m;
  const minMonth = monthIndex(t.y, t.m);
  const maxMonth = minMonth + MAX_MONTHS_AHEAD;
  const lastDay = (() => {
    const dt = new Date(Date.UTC(t.y, t.m + MAX_MONTHS_AHEAD + 1, 0));
    return iso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  })();

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(view.y, view.m, 1));
    const offset = (first.getUTCDay() + 6) % 7; // Monday-first
    const days = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: days }, (_, i) => iso(view.y, view.m, i + 1)),
    ];
  }, [view]);

  const title = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(view.y, view.m, 1)),
  );

  const goMonth = (delta: number) => {
    const next = monthIndex(view.y, view.m) + delta;
    if (next < minMonth || next > maxMonth) return;
    setView({ y: Math.floor(next / 12), m: next % 12 });
  };

  const moveFocus = (date: string) => {
    if (date < today) date = today;
    if (date > lastDay) date = lastDay;
    const p = parse(date);
    setFocusDate(date);
    setView({ y: p.y, m: p.m });
    requestAnimationFrame(() =>
      grid.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus(),
    );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, date: string) => {
    const { y, m, d } = parse(date);
    const dow = (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
    const map: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -dow),
      End: () => addDays(date, 6 - dow),
      PageUp: () => {
        const dt = new Date(Date.UTC(y, m - 1, d));
        return iso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
      },
      PageDown: () => {
        const dt = new Date(Date.UTC(y, m + 1, d));
        return iso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
      },
    };
    if (map[e.key]) {
      e.preventDefault();
      moveFocus(map[e.key]());
    }
  };

  // The roving tab stop must be a day that is visible and enabled in this month.
  const visibleFocus = cells.includes(focusDate) && focusDate >= today
    ? focusDate
    : cells.find((c) => c && c >= today && c === value) ?? cells.find((c) => c && c >= today) ?? null;

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      data-invalid={invalid || undefined}
      className="w-full max-w-[420px]"
    >
      <div className="flex items-center justify-between pb-4">
        <p className="text-nav font-medium" aria-live="polite">
          {title}
        </p>
        <div className="flex gap-1">
          <MonthButton
            label="Previous month"
            disabled={monthIndex(view.y, view.m) <= minMonth}
            onClick={() => goMonth(-1)}
          >
            ←
          </MonthButton>
          <MonthButton
            label="Next month"
            disabled={monthIndex(view.y, view.m) >= maxMonth}
            onClick={() => goMonth(1)}
          >
            →
          </MonthButton>
        </div>
      </div>

      <div className="text-label text-muted grid grid-cols-7 pb-2 text-center" aria-hidden="true">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div ref={grid} className="grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) return <span key={`blank-${i}`} aria-hidden="true" />;
          const disabled = date < today || date > lastDay;
          const selected = date === value;
          const isToday = date === today;
          return (
            <button
              key={date}
              type="button"
              data-date={date}
              disabled={disabled}
              tabIndex={date === visibleFocus ? 0 : -1}
              aria-pressed={selected}
              aria-label={`${formatFullDate(date)}${isToday ? " (today)" : ""}`}
              onClick={() => {
                setFocusDate(date);
                onChange(date);
              }}
              onKeyDown={(e) => onKeyDown(e, date)}
              className={`text-nav relative flex aspect-square items-center justify-center rounded-full tabular-nums transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-25 ${
                selected ? "bg-ink text-paper" : "hover:bg-hairline"
              }`}
            >
              {parse(date).d}
              {isToday && !selected ? (
                <span aria-hidden="true" className="absolute bottom-[18%] size-1 rounded-full bg-current" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MonthButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="text-nav flex size-8 items-center justify-center rounded-full transition-colors hover:bg-hairline disabled:opacity-25"
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
