"use client";

import { useEffect } from "react";
import { installClickSound } from "@/lib/click-sound";

/** Installs the click sound (lib/click-sound.ts) once for the whole site. Renders nothing. */
export function ClickSound() {
  useEffect(() => installClickSound(), []);
  return null;
}
