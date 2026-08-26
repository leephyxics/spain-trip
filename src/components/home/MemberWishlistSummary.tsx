import { Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Member, Place } from "@/types";

export function MemberWishlistSummary({
  members,
  places,
}: {
  members: Member[];
  places: Place[];
}) {
  const counts = new Map<string, number>();
  let unassigned = 0;
  for (const place of places) {
    if (place.member_id) counts.set(place.member_id, (counts.get(place.member_id) ?? 0) + 1);
    else unassigned += 1;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="size-4" />
          멤버별 위시리스트
        </CardTitle>
      </CardHeader>
      <CardContent>
        {members.length === 0 && unassigned === 0 ? (
          <p className="text-sm text-muted-foreground">아직 위시리스트가 비어있어요.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {members.map((member) => (
              <span
                key={member.id}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm"
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: member.color }}
                />
                {member.name} {counts.get(member.id) ?? 0}
              </span>
            ))}
            {unassigned > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm text-muted-foreground">
                담당자 미지정 {unassigned}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
