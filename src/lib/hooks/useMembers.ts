"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useTripBroadcast } from "@/lib/hooks/useTripBroadcast";
import { MEMBER_COLOR_PALETTE, type Member } from "@/types";

interface UseMembersResult {
  members: Member[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
  addMember: (name: string) => Promise<Member>;
  renameMember: (id: string, name: string) => Promise<void>;
  recolorMember: (id: string, color: string) => Promise<void>;
  removeMember: (id: string) => Promise<void>;
}

/** Next unused color in the palette, cycling once every member has one. */
function nextColor(existing: Member[]): string {
  const used = new Set(existing.map((m) => m.color));
  const free = MEMBER_COLOR_PALETTE.find((c) => !used.has(c));
  return free ?? MEMBER_COLOR_PALETTE[existing.length % MEMBER_COLOR_PALETTE.length];
}

export function useMembers(tripId: string): UseMembersResult {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Shared by the loading-flagged initial fetch and the silent realtime
  // resync below, so a remote change doesn't flash a loading skeleton.
  const fetchMembers = useCallback(async () => {
    const { data, error: rpcError } = await supabase.rpc("list_members", {
      p_trip_id: tripId,
    });
    if (rpcError) return false;
    setMembers((data ?? []) as Member[]);
    return true;
  }, [tripId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const ok = await fetchMembers();
    if (!ok) setError(true);
    setLoading(false);
  }, [fetchMembers]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, see useTrip for rationale
    load();
  }, [load]);

  useTripBroadcast(tripId, "members", fetchMembers);

  const addMember = useCallback(
    async (name: string) => {
      const color = nextColor(members);
      const { data, error: rpcError } = await supabase
        .rpc("create_member", { p_trip_id: tripId, p_name: name, p_color: color })
        .single();
      if (rpcError || !data) throw rpcError ?? new Error("failed to create member");
      const member = data as Member;
      setMembers((prev) => [...prev, member]);
      return member;
    },
    [tripId, members]
  );

  const renameMember = useCallback(async (id: string, name: string) => {
    const previous = members;
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, name } : m)));
    const { data, error: rpcError } = await supabase
      .rpc("update_member", { p_member_id: id, p_name: name })
      .single();
    if (rpcError || !data) {
      setMembers(previous);
      throw rpcError ?? new Error("failed to rename member");
    }
  }, [members]);

  const recolorMember = useCallback(async (id: string, color: string) => {
    const previous = members;
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, color } : m)));
    const { data, error: rpcError } = await supabase
      .rpc("update_member", { p_member_id: id, p_color: color })
      .single();
    if (rpcError || !data) {
      setMembers(previous);
      throw rpcError ?? new Error("failed to recolor member");
    }
  }, [members]);

  const removeMember = useCallback(async (id: string) => {
    const previous = members;
    setMembers((prev) => prev.filter((m) => m.id !== id));
    const { error: rpcError } = await supabase.rpc("delete_member", { p_member_id: id });
    if (rpcError) {
      setMembers(previous);
      throw rpcError;
    }
  }, [members]);

  return { members, loading, error, refresh: load, addMember, renameMember, recolorMember, removeMember };
}
