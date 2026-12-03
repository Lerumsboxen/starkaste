"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function sendLoginLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const supabase = await createClient();
  if (!supabase || !email) redirect("/logga-in?fel=1");

  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) {
    console.error("Inloggningslänk kunde inte skickas:", error.status, error.code, error.message);
    // 429: Supabase spärrar fler mejl en stund (gränsen är låg tills vi har egen mejltjänst).
    redirect(error.status === 429 ? "/logga-in?fel=grans" : "/logga-in?fel=1");
  }
  redirect("/logga-in?skickat=1");
}
