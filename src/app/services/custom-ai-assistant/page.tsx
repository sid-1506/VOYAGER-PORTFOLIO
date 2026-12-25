import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "custom-ai-assistant";

export const metadata = serviceMetadata(slug);

export default function CustomAiAssistantPage() {
  return <ServiceView slug={slug} />;
}
