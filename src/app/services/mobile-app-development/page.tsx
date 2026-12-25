import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "mobile-app-development";

export const metadata = serviceMetadata(slug);

export default function MobileAppDevelopmentPage() {
  return <ServiceView slug={slug} />;
}
