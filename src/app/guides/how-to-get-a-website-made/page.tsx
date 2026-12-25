import { GuideView, guideMetadata } from "@/components/sections/services/GuideView";

const slug = "how-to-get-a-website-made";

export const metadata = guideMetadata(slug);

export default function HowToGetAWebsiteMadePage() {
  return <GuideView slug={slug} />;
}
