import { createClient } from "@/lib/supabase/server";

export type Viewer =
  | { state: "not-configured" }
  | { state: "anonymous" }
  | { state: "signed-in"; email: string; isMember: boolean };

// Vem tittar? Medlemskap avgörs av boxens medlemslista (tabellen members, se supabase/migrations).
export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  if (!supabase) return { state: "not-configured" };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { state: "anonymous" };
  const { data: isMember } = await supabase.rpc("is_member");
  return { state: "signed-in", email: user.email ?? "", isMember: isMember === true };
}
