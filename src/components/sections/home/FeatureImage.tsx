import Image from "next/image";
import { Field } from "@/components/brand/Field";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { home } from "@/content/site";

/**
 * About 8 columns wide, offset right, never wider than 900px (the source is
 * 1199px wide), with the caption beside it. Scroll-linked clip reveal.
 *
 * Loaded eagerly at high priority: it is the page's largest paint, and on phones
 * the first image on screen (its top shows above the fold under the hero).
 * Next 16 recommends fetchPriority over `preload`; everything else loads lazily.
 *
 * v2: a soft blue haze rises behind it, so the hero's field carries on down.
 */
export function FeatureImage() {
  const { image, caption } = home.feature;
  return (
    <section className="relative isolate px-page pt-section">
      <Field className="vy-haze vy-drift" blobs={[]} />
      <figure className="grid-12 items-end gap-y-6">
        <ClipReveal className="col-span-12 w-full max-w-[900px] justify-self-end md:col-span-8 md:col-start-5">
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes="(min-width: 1280px) 900px, (min-width: 768px) 66vw, calc(100vw - 32px)"
            loading="eager"
            fetchPriority="high"
            className="h-auto w-full"
          />
        </ClipReveal>
        <figcaption className="text-meta text-muted col-span-12 max-w-[28ch] md:col-span-3 md:col-start-2 md:row-start-1">
          {caption}
        </figcaption>
      </figure>
    </section>
  );
}
