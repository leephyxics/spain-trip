"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plane } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase/client";
import type { Trip } from "@/types";

export default function LandingPage() {
  const router = useRouter();
  const [title, setTitle] = useState("스페인 여행 2026");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    if (!title.trim()) {
      toast.error("여행 제목을 입력해주세요");
      return;
    }
    setCreating(true);
    const { data, error } = await supabase
      .rpc("create_trip", {
        p_title: title.trim(),
        p_start_date: startDate || null,
        p_end_date: endDate || null,
      })
      .single();

    if (error || !data) {
      toast.error("여행을 만들지 못했어요", { description: "다시 시도해주세요." });
      setCreating(false);
      return;
    }

    const trip = data as Trip;
    router.push(`/trip/${trip.share_id}`);
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <Plane className="size-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold">스페인 여행 플래너</h1>
        <p className="text-sm text-muted-foreground">
          친구들과 함께 위시리스트, 지도, 항공편, 일정을 공유해요.
          로그인 없이 링크만으로 함께 편집할 수 있어요.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">새 여행 만들기</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">여행 제목</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="스페인 여행 2026"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="start">출발일 (선택)</Label>
              <Input
                id="start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="end">도착일 (선택)</Label>
              <Input
                id="end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <Button className="w-full" onClick={handleCreate} disabled={creating}>
            {creating ? "만드는 중..." : "여행 만들고 링크 받기"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            생성 후 받는 링크를 아는 사람은 누구나 보고 수정할 수 있어요.
            외부에 공개하지 마세요.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
