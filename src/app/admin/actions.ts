"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Ändringar i medlemslistan. Databasens regler (RLS) släpper bara igenom admin,
// så även ett anrop utanför sidan stoppas om man inte är admin.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function addMember(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const note = String(formData.get("note") ?? "").trim() || null;
  if (!EMAIL.test(email)) redirect("/admin?fel=ogiltig");

  const supabase = await createClient();
  if (!supabase) redirect("/admin?fel=1");
  const { error } = await supabase.from("members").insert({ email, note });
  if (error) {
    if (error.code === "23505") redirect(`/admin?fel=finns&adress=${encodeURIComponent(email)}`);
    console.error("Kunde inte lägga till medlem:", error.code, error.message);
    redirect("/admin?fel=1");
  }
  redirect(`/admin?tillagd=${encodeURIComponent(email)}`);
}

export async function removeMember(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const supabase = await createClient();
  if (!supabase || !email) redirect("/admin?fel=1");
  const { error } = await supabase.from("members").delete().eq("email", email);
  if (error) {
    console.error("Kunde inte ta bort medlem:", error.code, error.message);
    redirect("/admin?fel=1");
  }
  redirect(`/admin?borttagen=${encodeURIComponent(email)}`);
}
