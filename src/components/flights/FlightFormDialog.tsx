"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import type { FlightInput } from "@/lib/hooks/useFlights";
import { FLIGHT_DIRECTION_LABELS, type Flight, type FlightDirection } from "@/types";

/** "2026-10-01T14:30:00+00:00" (UTC storage) <-> the local wall-clock value <input type="datetime-local"> wants. */
function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalValue(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

const emptyForm = (direction: FlightDirection): FlightInput => ({
  direction,
  airline: "",
  flight_no: "",
  dep_airport: "",
  arr_airport: "",
  dep_at: null,
  arr_at: null,
  booking_ref: "",
  seat: "",
  memo: "",
});

function toFormState(flight: Flight): FlightInput {
  return {
    direction: flight.direction,
    airline: flight.airline ?? "",
    flight_no: flight.flight_no ?? "",
    dep_airport: flight.dep_airport ?? "",
    arr_airport: flight.arr_airport ?? "",
    dep_at: flight.dep_at,
    arr_at: flight.arr_at,
    booking_ref: flight.booking_ref ?? "",
    seat: flight.seat ?? "",
    memo: flight.memo ?? "",
  };
}

export function FlightFormDialog({
  open,
  onOpenChange,
  flight,
  defaultDirection,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present when editing an existing flight; absent when adding a new one. */
  flight?: Flight;
  defaultDirection: FlightDirection;
  onSubmit: (input: FlightInput) => Promise<unknown>;
}) {
  const [form, setForm] = useState<FlightInput>(() =>
    flight ? toFormState(flight) : emptyForm(defaultDirection)
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // This dialog stays mounted the whole time (only its `open` prop
    // toggles), so the lazy useState initializer above only ever runs
    // once — reset the form here whenever a fresh open is requested,
    // otherwise a second "add"/"edit" reuses stale data from the first.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing local form state to the open/flight/defaultDirection props on open, not a render-time fetch
    if (open) setForm(flight ? toFormState(flight) : emptyForm(defaultDirection));
  }, [open, flight, defaultDirection]);

  function set<K extends keyof FlightInput>(key: K, value: FlightInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await onSubmit(form);
      onOpenChange(false);
      toast.success(flight ? "항공편을 수정했어요" : "항공편을 추가했어요");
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
          <DialogTitle>{flight ? "항공편 수정" : "항공편 추가"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>구분</Label>
            <Select
              value={form.direction}
              onValueChange={(v) => set("direction", v as FlightDirection)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FLIGHT_DIRECTION_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="flight-airline">항공사</Label>
              <Input
                id="flight-airline"
                value={form.airline ?? ""}
                onChange={(e) => set("airline", e.target.value)}
                placeholder="대한항공"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="flight-no">편명</Label>
              <Input
                id="flight-no"
                value={form.flight_no ?? ""}
                onChange={(e) => set("flight_no", e.target.value)}
                placeholder="KE917"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="flight-dep-airport">출발 공항</Label>
              <Input
                id="flight-dep-airport"
                value={form.dep_airport ?? ""}
                onChange={(e) => set("dep_airport", e.target.value)}
                placeholder="ICN 인천국제공항"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="flight-arr-airport">도착 공항</Label>
              <Input
                id="flight-arr-airport"
                value={form.arr_airport ?? ""}
                onChange={(e) => set("arr_airport", e.target.value)}
                placeholder="MAD 마드리드바라하스공항"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="flight-dep-at">출발 일시</Label>
              <Input
                id="flight-dep-at"
                type="datetime-local"
                value={toDatetimeLocalValue(form.dep_at)}
                onChange={(e) => set("dep_at", fromDatetimeLocalValue(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="flight-arr-at">도착 일시</Label>
              <Input
                id="flight-arr-at"
                type="datetime-local"
                value={toDatetimeLocalValue(form.arr_at)}
                onChange={(e) => set("arr_at", fromDatetimeLocalValue(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="flight-booking-ref">예약번호</Label>
              <Input
                id="flight-booking-ref"
                value={form.booking_ref ?? ""}
                onChange={(e) => set("booking_ref", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="flight-seat">좌석</Label>
              <Input
                id="flight-seat"
                value={form.seat ?? ""}
                onChange={(e) => set("seat", e.target.value)}
                placeholder="32A"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flight-memo">메모</Label>
            <Textarea
              id="flight-memo"
              value={form.memo ?? ""}
              onChange={(e) => set("memo", e.target.value)}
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
