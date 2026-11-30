import type { ReactNode } from "react";
import SpokaneMedigapCosts from "@/components/SpokaneMedigapCosts";

export default function MedicareSupplementsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SpokaneMedigapCosts />
    </>
  );
}
