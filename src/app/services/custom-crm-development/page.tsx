import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "custom-crm-development";

export const metadata = serviceMetadata(slug);

export default function CustomCrmDevelopmentPage() {
  return <ServiceView slug={slug} />;
}
