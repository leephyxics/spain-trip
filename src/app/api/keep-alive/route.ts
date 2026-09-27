import { supabase } from "@/lib/supabase/client";

// Called on a schedule by Vercel Cron (see vercel.json). Supabase's free
// plan pauses a project after ~7 days without activity, so this makes one
// trivial real query per run to count as activity.
//
// It uses the same anon key + RPC path as the browser, with a share id that
// can never match a trip, so it reads and returns no trip data — nothing here
// is reachable by a stranger that they couldn't already do themselves.
export async function GET() {
  const { error } = await supabase
    .rpc("get_trip_by_share_id", { p_share_id: "keep-alive-probe" })
    .maybeSingle();

  if (error) {
    // Non-2xx so a failing run is visible in Vercel's cron/function logs.
    console.error("keep-alive failed:", error.message);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
