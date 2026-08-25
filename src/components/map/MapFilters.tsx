"use client";

import { cn } from "@/lib/utils";
import { PLACE_CATEGORY_LABELS, type Member, type PlaceCategory } from "@/types";

const ALL_CATEGORIES = Object.keys(PLACE_CATEGORY_LABELS) as PlaceCategory[];

export function MapFilters({
  members,
  activeMemberIds,
  onToggleMember,
  activeCategories,
  onToggleCategory,
}: {
  members: Member[];
  activeMemberIds: Set<string> | null;
  onToggleMember: (id: string) => void;
  activeCategories: Set<PlaceCategory> | null;
  onToggleCategory: (category: PlaceCategory) => void;
}) {
  const isMemberActive = (id: string) => activeMemberIds === null || activeMemberIds.has(id);
  const isCategoryActive = (c: PlaceCategory) =>
    activeCategories === null || activeCategories.has(c);

  return (
    <div className="space-y-2 border-b bg-background p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {members.map((member) => {
          const active = isMemberActive(member.id);
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onToggleMember(member.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-opacity",
                !active && "opacity-40"
              )}
              style={{ borderColor: member.color }}
              aria-pressed={active}
            >
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: member.color }}
              />
              {member.name}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {ALL_CATEGORIES.map((category) => {
          const active = isCategoryActive(category);
          return (
            <button
              key={category}
              type="button"
              onClick={() => onToggleCategory(category)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-muted-foreground/30 text-muted-foreground"
              )}
              aria-pressed={active}
            >
              {PLACE_CATEGORY_LABELS[category]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
