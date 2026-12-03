import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Hit kommer man från inloggningslänken i mejlet. Länken kan bära antingen en
// engångskod (code) eller en token (token_hash + type), beroende på Supabases mejlmall.
// Båda byts mot en session, och sedan skickas man vidare till appen.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/app`);
  }
  if (supabase && tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}/app`);
  }
  // Ingen giltig kod: länken har gått ut, redan använts eller öppnats i en annan webbläsare.
  return NextResponse.redirect(`${origin}/logga-in?fel=lank`);
}
