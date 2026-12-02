import { ImageResponse } from "next/og";
import { MARK } from "@/components/brand/Mark";
import { home, seo, site } from "@/content/site";

export const alt = seo.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0b0b0b";
const PAPER = "#eaeae7";

/** Social card, generated at build time from content/site.ts. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: PAPER,
          color: INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="34" height="34" viewBox="0 0 100 100">
              <circle
                cx={MARK.cx}
                cy={MARK.cy}
                r={MARK.ringR}
                fill="none"
                stroke={INK}
                strokeWidth={MARK.ringStroke}
                strokeLinecap="round"
                strokeDasharray={MARK.dash}
              />
              <circle cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r} fill={INK} />
            </svg>
            <span>{site.name}</span>
          </div>
          <span>{site.location}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 112, lineHeight: 0.95, letterSpacing: "-0.04em" }}>
            {home.hero.headline.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 44,
              paddingTop: 22,
              borderTop: "1px solid rgba(11,11,11,0.12)",
              fontSize: 24,
              color: "rgba(11,11,11,0.6)",
            }}
          >
            {home.hero.descriptor}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
