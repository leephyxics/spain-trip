"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { formatMonthLabel, formatWeekRangeLabel, startOfWeek } from "@/lib/utils/calendar";

export type CalendarViewMode = "month" | "week";

export function CalendarHeader({
  referenceDate,
  viewMode,
  onViewModeChange,
  onPrev,
  onNext,
  onToday,
  onAdd,
}: {
  referenceDate: Date;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onAdd: () => void;
}) {
  const label =
    viewMode === "month"
      ? formatMonthLabel(referenceDate)
      : formatWeekRangeLabel(startOfWeek(referenceDate));

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 p-4 pb-2">
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={onToday}>
          오늘
        </Button>
        <Button variant="ghost" size="icon" onClick={onPrev} aria-label="이전">
          <ChevronLeft className="size-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onNext} aria-label="다음">
          <ChevronRight className="size-4" />
        </Button>
        <h2 className="ml-1 text-base font-semibold">{label}</h2>
      </div>

      <div className="flex items-center gap-2">
        <ToggleGroup
          type="single"
          value={viewMode}
          onValueChange={(v) => v && onViewModeChange(v as CalendarViewMode)}
        >
          <ToggleGroupItem value="month">월</ToggleGroupItem>
          <ToggleGroupItem value="week">주</ToggleGroupItem>
        </ToggleGroup>
        <Button size="sm" onClick={onAdd}>
          <Plus className="size-4" />
          일정 추가
        </Button>
      </div>
    </div>
  );
}
