import type { ReactNode } from "react";
import SpokaneGuideUpdate from "@/components/SpokaneGuideUpdate";

// Preserve the audited original article when this route serves the static backup.
export default function GuideLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SpokaneGuideUpdate path="/medicare-annual-enrollment-spokane" />
    </>
  );
}
