import type { ReactNode } from "react";
import AppointmentReviewInvitation from "@/components/AppointmentReviewInvitation";

export default function AppointmentChecklistLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AppointmentReviewInvitation />
    </>
  );
}
