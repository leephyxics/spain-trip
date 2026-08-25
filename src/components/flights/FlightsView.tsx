"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { BoardingPassCard } from "@/components/flights/BoardingPassCard";
import { FlightFormDialog } from "@/components/flights/FlightFormDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFlights } from "@/lib/hooks/useFlights";
import { useTripContext } from "@/lib/trip-context";
import { FLIGHT_DIRECTION_LABELS, type Flight, type FlightDirection } from "@/types";

const SECTION_ORDER: FlightDirection[] = ["outbound", "return", "domestic"];

export function FlightsView() {
  const { trip } = useTripContext();
  const { flights, loading, addFlight, editFlight, removeFlight } = useFlights(trip.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<Flight | undefined>(undefined);
  const [dialogDirection, setDialogDirection] = useState<FlightDirection>("outbound");

  function openAdd(direction: FlightDirection) {
    setEditingFlight(undefined);
    setDialogDirection(direction);
    setDialogOpen(true);
  }

  function openEdit(flight: Flight) {
    setEditingFlight(flight);
    setDialogDirection(flight.direction);
    setDialogOpen(true);
  }

  async function handleDelete(id: string) {
    try {
      await removeFlight(id);
    } catch {
      toast.error("삭제하지 못했어요");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      {SECTION_ORDER.map((direction) => {
        const sectionFlights = flights.filter((f) => f.direction === direction);
        return (
          <section key={direction} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{FLIGHT_DIRECTION_LABELS[direction]}</h2>
              <Button variant="outline" size="sm" onClick={() => openAdd(direction)}>
                <Plus className="size-4" />
                추가
              </Button>
            </div>
            {sectionFlights.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                아직 등록된 항공편이 없어요.
              </p>
            ) : (
              <div className="space-y-3">
                {sectionFlights.map((flight) => (
                  <BoardingPassCard
                    key={flight.id}
                    flight={flight}
                    onEdit={() => openEdit(flight)}
                    onDelete={() => handleDelete(flight.id)}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <FlightFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        flight={editingFlight}
        defaultDirection={dialogDirection}
        onSubmit={(input) =>
          editingFlight ? editFlight(editingFlight.id, input) : addFlight(input)
        }
      />
    </div>
  );
}
