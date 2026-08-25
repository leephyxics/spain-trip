import type { ReactNode } from "react";
import { TripShell } from "@/components/trip/TripShell";

// Next.js 16: `params` is always async now.
export default async function TripLayout(props: {
  children: ReactNode;
  params: Promise<{ shareId: string }>;
}) {
  const { shareId } = await props.params;
  return <TripShell shareId={shareId}>{props.children}</TripShell>;
}
