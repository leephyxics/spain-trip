"use client";

import { MemberButtonRow } from "@/components/members/MemberButtonRow";
import { useTripContext } from "@/lib/trip-context";

export default function WishlistPage() {
  const { trip, shareId } = useTripContext();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="px-4 pt-4">
        <h2 className="text-lg font-semibold">위시리스트</h2>
        <p className="text-sm text-muted-foreground">
          멤버를 눌러 각자의 위시리스트를 확인하세요.
        </p>
      </div>
      <MemberButtonRow tripId={trip.id} shareId={shareId} />
    </div>
  );
}
