"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { MemberWishlistSummary } from "@/components/home/MemberWishlistSummary";
import { MiniMapPreview } from "@/components/home/MiniMapPreview";
import { NextFlightCard } from "@/components/home/NextFlightCard";
import { TodayEventsCard } from "@/components/home/TodayEventsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/lib/hooks/useEvents";
import { useFlights } from "@/lib/hooks/useFlights";
import { useMembers } from "@/lib/hooks/useMembers";
import { usePlaces } from "@/lib/hooks/usePlaces";
import { useTripContext } from "@/lib/trip-context";
import { dDayLabel, formatDateRange } from "@/lib/utils/date";

function TripInfoCard() {
  const { trip, updateTrip } = useTripContext();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(trip.title);
  const [startDate, setStartDate] = useState(trip.start_date ?? "");
  const [endDate, setEndDate] = useState(trip.end_date ?? "");
  const [saving, setSaving] = useState(false);

  const dday = dDayLabel(trip.start_date);
  const period = formatDateRange(trip.start_date, trip.end_date);

  function handleOpenChange(next: boolean) {
    if (next) {
      // Dialog stays mounted; resync from the latest trip whenever it opens.
      setTitle(trip.title);
      setStartDate(trip.start_date ?? "");
      setEndDate(trip.end_date ?? "");
    }
    setOpen(next);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateTrip({
        title: title.trim() || trip.title,
        start_date: startDate || null,
        end_date: endDate || null,
      });
      toast.success("여행 정보를 저장했어요");
      setOpen(false);
    } catch {
      toast.error("저장에 실패했어요", { description: "다시 시도해주세요." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-xl">{trip.title}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {period ?? "여행 기간을 설정해주세요"}
          </p>
        </div>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="여행 정보 수정">
              <Pencil className="size-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>여행 정보 수정</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="trip-title">여행 제목</Label>
                <Input id="trip-title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="trip-start">출발일</Label>
                  <Input
                    id="trip-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="trip-end">도착일</Label>
                  <Input
                    id="trip-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      {dday && (
        <CardContent>
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            출발까지 {dday}
          </span>
        </CardContent>
      )}
    </Card>
  );
}

export function HomeView() {
  const { trip, shareId } = useTripContext();
  const { flights, loading: flightsLoading } = useFlights(trip.id);
  const { events, loading: eventsLoading } = useEvents(trip.id);
  const { members, loading: membersLoading } = useMembers(trip.id);
  const { places, loading: placesLoading } = usePlaces(trip.id);

  const loading = flightsLoading || eventsLoading || membersLoading || placesLoading;

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <TripInfoCard />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <>
          <NextFlightCard flights={flights} />
          <TodayEventsCard events={events} members={members} />
          <MemberWishlistSummary members={members} places={places} />
          <MiniMapPreview shareId={shareId} places={places} members={members} />
        </>
      )}
    </div>
  );
}
