import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "ai-integration";

export const metadata = serviceMetadata(slug);

export default function AiIntegrationPage() {
  return <ServiceView slug={slug} />;
}
