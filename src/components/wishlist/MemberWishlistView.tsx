"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { APIProvider } from "@vis.gl/react-google-maps";
import { AddPlaceForm } from "@/components/wishlist/AddPlaceForm";
import { PlaceCard } from "@/components/wishlist/PlaceCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useMembers } from "@/lib/hooks/useMembers";
import { usePlaces } from "@/lib/hooks/usePlaces";
import { useTripContext } from "@/lib/trip-context";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export function MemberWishlistView({ memberId }: { memberId: string }) {
  const { trip, shareId } = useTripContext();
  const { members, loading: membersLoading } = useMembers(trip.id);
  const { places, loading: placesLoading, addPlace, editPlace, setOnMap, removePlace } =
    usePlaces(trip.id);

  const member = members.find((m) => m.id === memberId);
  const memberPlaces = places.filter((p) => p.member_id === memberId);

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <Link
        href={`/trip/${shareId}/wishlist`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        멤버 목록으로
      </Link>

      {!membersLoading && member && (
        <div className="flex items-center gap-2">
          <span
            className="flex size-8 items-center justify-center rounded-full text-sm font-semibold text-white"
            style={{ backgroundColor: member.color }}
          >
            {member.name.slice(0, 1)}
          </span>
          <h2 className="text-lg font-semibold">{member.name}님의 위시리스트</h2>
        </div>
      )}

      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <AddPlaceForm memberId={memberId} onAdd={addPlace} />
      </APIProvider>

      <div className="space-y-3">
        {placesLoading ? (
          <>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </>
        ) : memberPlaces.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            아직 추가한 장소가 없어요. 위에서 검색해 추가해보세요.
          </p>
        ) : (
          memberPlaces.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              onEdit={editPlace}
              onSetOnMap={setOnMap}
              onDelete={removePlace}
            />
          ))
        )}
      </div>
    </div>
  );
}
