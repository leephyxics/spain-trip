"use client";

import { useState } from "react";
import { Check, ExternalLink, Map, MapPinOff, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { cn } from "@/lib/utils";
import type { PlaceEditInput } from "@/lib/hooks/usePlaces";
import { PLACE_CATEGORY_LABELS, type Place, type PlaceCategory } from "@/types";

export function PlaceCard({
  place,
  onEdit,
  onSetOnMap,
  onDelete,
}: {
  place: Place;
  onEdit: (id: string, input: PlaceEditInput) => Promise<void>;
  onSetOnMap: (id: string, onMap: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [togglingMap, setTogglingMap] = useState(false);

  const [name, setName] = useState(place.name);
  const [category, setCategory] = useState<PlaceCategory>(place.category);
  const [memo, setMemo] = useState(place.memo ?? "");
  const [saving, setSaving] = useState(false);

  async function handleToggleMap() {
    setTogglingMap(true);
    try {
      await onSetOnMap(place.id, !place.on_map);
    } catch {
      toast.error("지도 상태를 변경하지 못했어요");
    } finally {
      setTogglingMap(false);
    }
  }

  async function handleSaveEdit() {
    setSaving(true);
    try {
      await onEdit(place.id, { name: name.trim() || place.name, category, memo: memo.trim() || null });
      setEditOpen(false);
    } catch {
      toast.error("수정하지 못했어요");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await onDelete(place.id);
    } catch {
      toast.error("삭제하지 못했어요");
      setConfirmDelete(false);
    }
  }

  const mapsUrl = place.google_place_id
    ? `https://www.google.com/maps/place/?q=place_id:${place.google_place_id}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`;

  return (
    <Card>
      <CardContent className="flex gap-3 pt-4">
        {place.photo_url && !photoFailed && (
          // eslint-disable-next-line @next/next/no-img-element -- external Google Photo URI, not a static/local asset
          <img
            src={place.photo_url}
            alt=""
            className="size-16 shrink-0 rounded-md object-cover"
            onError={() => setPhotoFailed(true)}
          />
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium">{place.name}</p>
              {place.address && (
                <p className="truncate text-xs text-muted-foreground">{place.address}</p>
              )}
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label="수정"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="size-3.5" />
              </Button>
              {confirmDelete ? (
                <>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="size-7"
                    aria-label="삭제 확인"
                    onClick={handleDelete}
                  >
                    <Check className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label="삭제 취소"
                    onClick={() => setConfirmDelete(false)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-destructive"
                  aria-label="삭제"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary">{PLACE_CATEGORY_LABELS[place.category]}</Badge>
            {place.memo && <p className="text-xs text-muted-foreground">{place.memo}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              size="sm"
              variant={place.on_map ? "secondary" : "outline"}
              className="h-7 text-xs"
              disabled={togglingMap}
              onClick={handleToggleMap}
            >
              {place.on_map ? (
                <>
                  <MapPinOff className="size-3.5" /> 맵에서 제거
                </>
              ) : (
                <>
                  <Map className="size-3.5" /> 맵에 추가
                </>
              )}
            </Button>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:text-foreground"
              )}
            >
              <ExternalLink className="size-3.5" /> 구글맵에서 열기
            </a>
          </div>
        </div>
      </CardContent>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>장소 수정</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>이름</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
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
              <Textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
