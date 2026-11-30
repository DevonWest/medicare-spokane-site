import SpokaneDecisionGuidePage from "@/components/SpokaneDecisionGuidePage";
import { medigapGuide, guideMetadata } from "@/lib/spokaneDecisionGuides";

export const metadata = guideMetadata(medigapGuide);

export default function Page() {
  return <SpokaneDecisionGuidePage guide={medigapGuide} />;
}
