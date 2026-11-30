import SpokaneDecisionGuidePage from "@/components/SpokaneDecisionGuidePage";
import { doctorGuide, guideMetadata } from "@/lib/spokaneDecisionGuides";

export const metadata = guideMetadata(doctorGuide);

export default function Page() {
  return <SpokaneDecisionGuidePage guide={doctorGuide} />;
}
