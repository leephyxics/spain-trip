import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. " +
      "Copy .env.local.example to .env.local and fill in your Supabase project values."
  );
}

// Single browser-side client. This app has no auth, so every table access
// goes through RPC functions (see supabase/migrations) rather than direct
// table reads/writes — the anon key alone must never be enough to read or
// write a row outside the caller's own trip.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
