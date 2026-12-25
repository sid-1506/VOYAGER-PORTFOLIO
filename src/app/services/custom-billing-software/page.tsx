import { ServiceView, serviceMetadata } from "@/components/sections/services/ServiceView";

const slug = "custom-billing-software";

export const metadata = serviceMetadata(slug);

export default function CustomBillingSoftwarePage() {
  return <ServiceView slug={slug} />;
}
