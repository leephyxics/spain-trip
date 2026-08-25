"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { BottomTabBar } from "@/components/nav/BottomTabBar";
import { TopTabs } from "@/components/nav/TopTabs";
import { ShareLinkButton } from "@/components/trip/ShareLinkButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTrip } from "@/lib/hooks/useTrip";
import { TripContext } from "@/lib/trip-context";

export function TripShell({
  shareId,
  children,
}: {
  shareId: string;
  children: ReactNode;
}) {
  const { trip, loading, error, refresh, updateTrip } = useTrip(shareId);
  const [retrying, setRetrying] = useState(false);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error === "not_found") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-3 p-6 text-center">
        <AlertTriangle className="size-8 text-muted-foreground" />
        <h1 className="text-lg font-semibold">여행을 찾을 수 없어요</h1>
        <p className="text-sm text-muted-foreground">
          링크가 정확한지 확인해주세요. 여행 링크는 대소문자를 구분해요.
        </p>
      </div>
    );
  }

  if (error === "unknown" || !trip) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-3 p-6 text-center">
        <AlertTriangle className="size-8 text-destructive" />
        <h1 className="text-lg font-semibold">불러오는 중 문제가 생겼어요</h1>
        <p className="text-sm text-muted-foreground">
          네트워크 상태를 확인하고 다시 시도해주세요.
        </p>
        <Button
          size="sm"
          disabled={retrying}
          onClick={async () => {
            setRetrying(true);
            await refresh();
            setRetrying(false);
          }}
        >
          다시 시도
        </Button>
      </div>
    );
  }

  return (
    <TripContext.Provider value={{ trip, shareId, refresh, updateTrip }}>
      <div className="flex min-h-dvh flex-col pb-16 sm:pb-0">
        <header className="flex items-center justify-between gap-3 border-b bg-background px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{trip.title}</h1>
          </div>
          <ShareLinkButton shareId={shareId} />
        </header>
        <TopTabs shareId={shareId} />
        <main className="flex-1">{children}</main>
        <BottomTabBar shareId={shareId} />
      </div>
    </TripContext.Provider>
  );
}
