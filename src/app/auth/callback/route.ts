import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Hit kommer man från inloggningslänken i mejlet. Byter koden mot en session och skickar vidare till appen.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const supabase = await createClient();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/app`);
  }
  return NextResponse.redirect(`${origin}/logga-in?fel=1`);
}
