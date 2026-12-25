import { GuideView, guideMetadata } from "@/components/sections/services/GuideView";

const slug = "custom-crm-or-ready-made";

export const metadata = guideMetadata(slug);

export default function CustomCrmOrReadyMadePage() {
  return <GuideView slug={slug} />;
}
