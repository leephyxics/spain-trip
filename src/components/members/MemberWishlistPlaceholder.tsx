"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMembers } from "@/lib/hooks/useMembers";
import { useTripContext } from "@/lib/trip-context";

export function MemberWishlistPlaceholder({ memberId }: { memberId: string }) {
  const { trip, shareId } = useTripContext();
  const { members, loading } = useMembers(trip.id);
  const member = members.find((m) => m.id === memberId);

  return (
    <div className="mx-auto max-w-2xl p-4">
      <Link
        href={`/trip/${shareId}/wishlist`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        멤버 목록으로
      </Link>
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-center">
        {!loading && member && (
          <span
            className="mb-1 flex size-10 items-center justify-center rounded-full text-sm font-semibold text-white"
            style={{ backgroundColor: member.color }}
          >
            {member.name.slice(0, 1)}
          </span>
        )}
        <p className="text-sm text-muted-foreground">
          {!loading && member
            ? `${member.name}님의 위시리스트는 다음 단계에서 만들 예정이에요.`
            : "위시리스트는 다음 단계에서 만들 예정이에요."}
        </p>
      </div>
    </div>
  );
}
