"use client";

import { ui } from "@/content/site";
import { scrollToTop } from "@/lib/scroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        scrollToTop();
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className="flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
    >
      {ui.backToTop} <span aria-hidden="true">↑</span>
    </button>
  );
}
