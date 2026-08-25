"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { EventInput } from "@/lib/hooks/useEvents";
import { toDateInputValue, toDatetimeLocalValue } from "@/lib/utils/calendar";
import type { Member, Place, TripEvent } from "@/types";

const NONE = "__none__";

function fromDatetimeLocalValue(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function fromDateInputValue(value: string, endOfDay: boolean): string | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  const date = endOfDay ? new Date(y, m - 1, d, 23, 59, 59) : new Date(y, m - 1, d, 0, 0, 0);
  return date.toISOString();
}

function emptyForm(defaultStart: Date): EventInput {
  const end = new Date(defaultStart.getTime() + 60 * 60 * 1000);
  return {
    title: "",
    start_at: defaultStart.toISOString(),
    end_at: end.toISOString(),
    all_day: false,
    location: null,
    place_id: null,
    member_id: null,
    memo: null,
  };
}

function toFormState(event: TripEvent): EventInput {
  return {
    title: event.title,
    start_at: event.start_at,
    end_at: event.end_at,
    all_day: event.all_day,
    location: event.location,
    place_id: event.place_id,
    member_id: event.member_id,
    memo: event.memo,
  };
}

export function EventFormDialog({
  open,
  onOpenChange,
  event,
  defaultStart,
  members,
  places,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present when editing an existing event; absent when adding a new one. */
  event?: TripEvent;
  /** Pre-filled start time for a new event (from the clicked day/slot). */
  defaultStart: Date;
  members: Member[];
  places: Place[];
  onSubmit: (input: EventInput) => Promise<unknown>;
}) {
  const [form, setForm] = useState<EventInput>(() =>
    event ? toFormState(event) : emptyForm(defaultStart)
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // This dialog stays mounted the whole time (only its `open` prop
    // toggles), so the lazy useState initializer above only ever runs
    // once — reset the form here whenever a fresh open is requested,
    // otherwise a second "add"/"edit" reuses stale data from the first.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing local form state to the open/event/defaultStart props on open, not a render-time fetch
    if (open) setForm(event ? toFormState(event) : emptyForm(defaultStart));
  }, [open, event, defaultStart]);

  function set<K extends keyof EventInput>(key: K, value: EventInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleAllDayChange(checked: boolean) {
    setForm((prev) => ({
      ...prev,
      all_day: checked,
      start_at: checked
        ? (fromDateInputValue(toDateInputValue(new Date(prev.start_at)), false) ?? prev.start_at)
        : prev.start_at,
      end_at: checked
        ? (fromDateInputValue(toDateInputValue(new Date(prev.start_at)), true) ?? prev.end_at)
        : prev.end_at,
    }));
  }

  function handlePlaceChange(placeId: string) {
    if (placeId === NONE) {
      set("place_id", null);
      return;
    }
    const place = places.find((p) => p.id === placeId);
    setForm((prev) => ({
      ...prev,
      place_id: placeId,
      location: place?.name ?? prev.location,
    }));
  }

  async function handleSave() {
    if (!form.title.trim()) {
      toast.error("제목을 입력해주세요");
      return;
    }
    if (form.end_at < form.start_at) {
      toast.error("종료 시각이 시작 시각보다 빠를 수 없어요");
      return;
    }
    setSaving(true);
    try {
      await onSubmit(form);
      onOpenChange(false);
      toast.success(event ? "일정을 수정했어요" : "일정을 추가했어요");
    } catch {
      toast.error("저장하지 못했어요", { description: "다시 시도해주세요." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{event ? "일정 수정" : "일정 추가"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="event-title">제목</Label>
            <Input
              id="event-title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="사그라다 파밀리아 방문"
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="event-all-day"
              checked={form.all_day}
              onCheckedChange={(checked) => handleAllDayChange(checked === true)}
            />
            <Label htmlFor="event-all-day">종일</Label>
          </div>

          {form.all_day ? (
            <div className="space-y-1.5">
              <Label htmlFor="event-date">날짜</Label>
              <Input
                id="event-date"
                type="date"
                value={toDateInputValue(new Date(form.start_at))}
                onChange={(e) => {
                  set("start_at", fromDateInputValue(e.target.value, false) ?? form.start_at);
                  set("end_at", fromDateInputValue(e.target.value, true) ?? form.end_at);
                }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="event-start">시작</Label>
                <Input
                  id="event-start"
                  type="datetime-local"
                  value={toDatetimeLocalValue(form.start_at)}
                  onChange={(e) =>
                    set("start_at", fromDatetimeLocalValue(e.target.value) ?? form.start_at)
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="event-end">종료</Label>
                <Input
                  id="event-end"
                  type="datetime-local"
                  value={toDatetimeLocalValue(form.end_at)}
                  onChange={(e) =>
                    set("end_at", fromDatetimeLocalValue(e.target.value) ?? form.end_at)
                  }
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>위시리스트 장소 연결</Label>
            <Select value={form.place_id ?? NONE} onValueChange={handlePlaceChange}>
              <SelectTrigger>
                <SelectValue placeholder="연결 안 함" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>연결 안 함</SelectItem>
                {places.map((place) => (
                  <SelectItem key={place.id} value={place.id}>
                    {place.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-location">장소</Label>
            <Input
              id="event-location"
              value={form.location ?? ""}
              onChange={(e) => set("location", e.target.value || null)}
              placeholder="직접 입력하거나 위 목록에서 선택하세요"
            />
          </div>

          <div className="space-y-1.5">
            <Label>담당자</Label>
            <Select
              value={form.member_id ?? NONE}
              onValueChange={(v) => set("member_id", v === NONE ? null : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="지정 안 함" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>지정 안 함</SelectItem>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-memo">메모</Label>
            <Textarea
              id="event-memo"
              value={form.memo ?? ""}
              onChange={(e) => set("memo", e.target.value || null)}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "저장 중..." : "저장"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
