"use client";

import { Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareLinkButton({ shareId }: { shareId: string }) {
  async function handleCopy() {
    const url = `${window.location.origin}/trip/${shareId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("링크를 복사했어요", {
        description: "친구에게 공유해보세요. 이 링크를 아는 사람은 누구나 볼 수 있고 수정할 수 있어요.",
      });
    } catch {
      toast.error("복사에 실패했어요", {
        description: url,
      });
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleCopy}>
      <LinkIcon className="size-4" />
      링크 복사
    </Button>
  );
}
