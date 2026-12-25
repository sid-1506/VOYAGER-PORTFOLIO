import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "custom-hrms-software";

export const metadata = serviceMetadata(slug);

export default function CustomHrmsSoftwarePage() {
  return <ServiceView slug={slug} />;
}
