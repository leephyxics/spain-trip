"use client";

import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { downloadTextFile } from "@/lib/export/download";
import { buildCsv } from "@/lib/export/toCsv";
import { buildKml } from "@/lib/export/toKml";
import type { Member, Place, Trip } from "@/types";

export function ExportButtons({
  trip,
  members,
  places,
}: {
  trip: Trip;
  members: Member[];
  places: Place[];
}) {
  const [open, setOpen] = useState(false);
  const disabled = places.length === 0;

  function handleKml() {
    const kml = buildKml(trip, members, places);
    downloadTextFile(`${trip.title}.kml`, kml, "application/vnd.google-earth.kml+xml");
    setOpen(false);
  }

  function handleCsv() {
    const csv = buildCsv(members, places);
    downloadTextFile(`${trip.title}.csv`, csv, "text/csv;charset=utf-8");
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled}>
          <Download className="size-4" />
          구글 내 지도로 내보내기
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-3">
        <div className="space-y-1.5">
          <Button variant="secondary" className="w-full justify-start" onClick={handleKml}>
            <Download className="size-4" />
            KML 다운로드
          </Button>
          <Button variant="secondary" className="w-full justify-start" onClick={handleCsv}>
            <FileSpreadsheet className="size-4" />
            CSV 다운로드
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          KML 파일을{" "}
          <a
            href="https://www.google.com/maps/d/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            구글 내 지도(mymaps.google.com)
          </a>
          에서 가져오기로 임포트하면 구글 지도 앱에서도 볼 수 있어요. 지금 화면에
          필터링된 핀만 내보내요.
        </p>
      </PopoverContent>
    </Popover>
  );
}
