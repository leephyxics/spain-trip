"use client";

import { useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MEMBER_COLOR_PALETTE, type Member } from "@/types";
import { cn } from "@/lib/utils";

interface MemberManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: Member[];
  addMember: (name: string) => Promise<Member>;
  renameMember: (id: string, name: string) => Promise<void>;
  recolorMember: (id: string, color: string) => Promise<void>;
  removeMember: (id: string) => Promise<void>;
}

export function MemberManagerDialog({
  open,
  onOpenChange,
  members,
  addMember,
  renameMember,
  recolorMember,
  removeMember,
}: MemberManagerDialogProps) {
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [pickingColorFor, setPickingColorFor] = useState<string | null>(null);
  const [confirmDeleteFor, setConfirmDeleteFor] = useState<string | null>(null);

  async function handleAdd() {
    const name = newName.trim();
    if (!name) return;
    setAdding(true);
    try {
      await addMember(name);
      setNewName("");
    } catch {
      toast.error("멤버를 추가하지 못했어요");
    } finally {
      setAdding(false);
    }
  }

  async function handleRename(id: string, name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      await renameMember(id, trimmed);
    } catch {
      toast.error("이름을 변경하지 못했어요");
    }
  }

  async function handleRecolor(id: string, color: string) {
    setPickingColorFor(null);
    try {
      await recolorMember(id, color);
    } catch {
      toast.error("색상을 변경하지 못했어요");
    }
  }

  async function handleDelete(id: string) {
    setConfirmDeleteFor(null);
    try {
      await removeMember(id);
    } catch {
      toast.error("멤버를 삭제하지 못했어요");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>멤버 관리</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2">
          <Input
            placeholder="새 멤버 이름"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
            }}
          />
          <Button size="icon" onClick={handleAdd} disabled={adding || !newName.trim()} aria-label="멤버 추가">
            <Plus className="size-4" />
          </Button>
        </div>

        <div className="max-h-80 space-y-1 overflow-y-auto">
          {members.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              아직 멤버가 없어요. 위에서 추가해보세요.
            </p>
          )}
          {members.map((member) => (
            <div key={member.id} className="flex items-center gap-2 rounded-md py-1.5">
              <div className="relative shrink-0">
                <button
                  type="button"
                  className="size-6 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: member.color }}
                  aria-label={`${member.name} 색상 변경`}
                  onClick={() =>
                    setPickingColorFor((cur) => (cur === member.id ? null : member.id))
                  }
                />
                {pickingColorFor === member.id && (
                  <div className="absolute left-0 top-8 z-10 flex w-40 flex-wrap gap-1.5 rounded-md border bg-popover p-2 shadow-md">
                    {MEMBER_COLOR_PALETTE.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={cn(
                          "size-6 rounded-full ring-1 ring-black/10",
                          color === member.color && "ring-2 ring-foreground"
                        )}
                        style={{ backgroundColor: color }}
                        aria-label={color}
                        onClick={() => handleRecolor(member.id, color)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <Input
                defaultValue={member.name}
                className="h-8 flex-1"
                onBlur={(e) => {
                  if (e.target.value.trim() !== member.name) {
                    handleRename(member.id, e.target.value);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />

              {confirmDeleteFor === member.id ? (
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="size-8"
                    aria-label="삭제 확인"
                    onClick={() => handleDelete(member.id)}
                  >
                    <Check className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label="삭제 취소"
                    onClick={() => setConfirmDeleteFor(null)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label={`${member.name} 삭제`}
                  onClick={() => setConfirmDeleteFor(member.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
