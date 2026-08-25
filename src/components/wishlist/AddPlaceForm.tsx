"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AutocompletePlaceResult,
  PlaceAutocompleteInput,
} from "@/components/wishlist/PlaceAutocompleteInput";
import type { NewPlaceInput } from "@/lib/hooks/usePlaces";
import { PLACE_CATEGORY_LABELS, type PlaceCategory } from "@/types";

export function AddPlaceForm({
  memberId,
  onAdd,
}: {
  memberId: string;
  onAdd: (input: NewPlaceInput) => Promise<unknown>;
}) {
  const [selected, setSelected] = useState<AutocompletePlaceResult | null>(null);
  const [category, setCategory] = useState<PlaceCategory>("etc");
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);

  function handleSelect(place: AutocompletePlaceResult) {
    setSelected(place);
    setCategory(place.suggestedCategory);
    setMemo("");
  }

  async function handleAdd() {
    if (!selected) return;
    setSaving(true);
    try {
      await onAdd({
        memberId,
        name: selected.name,
        address: selected.address,
        lat: selected.lat,
        lng: selected.lng,
        googlePlaceId: selected.googlePlaceId,
        category,
        memo: memo.trim() || null,
        photoUrl: selected.photoUrl,
      });
      setSelected(null);
      setMemo("");
      setCategory("etc");
      toast.success("위시리스트에 추가했어요");
    } catch {
      toast.error("장소를 추가하지 못했어요");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <PlaceAutocompleteInput onPlaceSelect={handleSelect} />

      {selected && (
        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{selected.name}</p>
                {selected.address && (
                  <p className="truncate text-sm text-muted-foreground">{selected.address}</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 shrink-0"
                aria-label="선택 취소"
                onClick={() => setSelected(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-1.5">
              <Label>카테고리</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as PlaceCategory)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PLACE_CATEGORY_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>메모</Label>
              <Textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="예: 예약 필요, 오전에 가면 한산함"
                rows={2}
              />
            </div>

            <Button className="w-full" onClick={handleAdd} disabled={saving}>
              {saving ? "추가하는 중..." : "위시리스트에 추가"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
