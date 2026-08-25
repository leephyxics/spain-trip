"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings2 } from "lucide-react";
import { MemberManagerDialog } from "@/components/members/MemberManagerDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useMembers } from "@/lib/hooks/useMembers";

export function MemberButtonRow({ tripId, shareId }: { tripId: string; shareId: string }) {
  const { members, loading, addMember, renameMember, recolorMember, removeMember } =
    useMembers(tripId);
  const [managerOpen, setManagerOpen] = useState(false);
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex gap-2 p-4">
        <Skeleton className="h-16 w-20 rounded-xl" />
        <Skeleton className="h-16 w-20 rounded-xl" />
        <Skeleton className="h-16 w-20 rounded-xl" />
      </div>
    );
  }

  return (
    <>
      <div className="flex gap-3 overflow-x-auto p-4">
        {members.map((member) => (
          <button
            key={member.id}
            type="button"
            onClick={() => router.push(`/trip/${shareId}/wishlist/${member.id}`)}
            className="flex shrink-0 flex-col items-center gap-1.5 rounded-xl border px-4 py-3 transition-colors hover:bg-accent"
          >
            <span
              className="flex size-8 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: member.color }}
            >
              {member.name.slice(0, 1)}
            </span>
            <span className="max-w-20 truncate text-sm font-medium">{member.name}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setManagerOpen(true)}
          className="flex shrink-0 flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-3 text-muted-foreground transition-colors hover:bg-accent"
        >
          <span className="flex size-8 items-center justify-center rounded-full border border-dashed">
            <Settings2 className="size-4" />
          </span>
          <span className="text-sm font-medium">멤버 관리</span>
        </button>
      </div>

      <MemberManagerDialog
        open={managerOpen}
        onOpenChange={setManagerOpen}
        members={members}
        addMember={addMember}
        renameMember={renameMember}
        recolorMember={recolorMember}
        removeMember={removeMember}
      />
    </>
  );
}
