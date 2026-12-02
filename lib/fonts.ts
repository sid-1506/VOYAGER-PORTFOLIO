import { Doto } from "next/font/google";

/**
 * Dotted face for the contact page's service selector, and nowhere else.
 * Scoped to that component (its `variable` class sets --font-doto, which the
 * `font-dot` utility reads), so other pages never download it.
 */
export const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: "variable",
  axes: ["ROND"],
  display: "swap",
});
