"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/**
 * Intro phase shared between the preloader and page sections.
 *  - "loading":   preloader is covering the page
 *  - "revealing": preloader is wiping away; heroes should animate in now
 *  - "done":      preloader removed, scroll unlocked
 */
export type IntroPhase = "loading" | "revealing" | "done";

type IntroValue = { phase: IntroPhase; setPhase: (p: IntroPhase) => void };

const IntroContext = createContext<IntroValue>({ phase: "done", setPhase: () => {} });

export function IntroProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<IntroPhase>("loading");
  return <IntroContext.Provider value={{ phase, setPhase }}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);

/** True once sections are allowed to play their entrance animations. */
export const useIntroReady = () => useIntro().phase !== "loading";
