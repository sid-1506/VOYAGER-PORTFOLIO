import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "website-development";

export const metadata = serviceMetadata(slug);

export default function WebsiteDevelopmentPage() {
  return <ServiceView slug={slug} />;
}
