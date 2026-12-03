import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFrame } from "@/components/site";
import { Button } from "@/components/ui";
import { supabaseEnv } from "@/lib/supabase/env";
import { sendLoginLink } from "./actions";

export const metadata: Metadata = { title: "Logga in" };

export default function LoginPage({ searchParams }: PageProps<"/logga-in">) {
  const configured = supabaseEnv() !== null;
  return (
    <SiteFrame>
      <form className="form-card" action={sendLoginLink}>
        <h1>Logga in</h1>
        <p className="lede">Vi skickar en inloggningslänk till din e-post. Du behöver inget lösenord.</p>
        {!configured ? (
          <p className="notice">Inloggningen är inte kopplad än. Den fungerar när projektet är kopplat till Supabase.</p>
        ) : null}
        <Suspense>
          <Status searchParams={searchParams} />
        </Suspense>
        <div className="field">
          <label htmlFor="email">E-post</label>
          <input id="email" name="email" type="email" autoComplete="email" required disabled={!configured} />
        </div>
        <Button type="submit" block disabled={!configured}>Skicka inloggningslänk</Button>
      </form>
    </SiteFrame>
  );
}

async function Status({ searchParams }: { searchParams: PageProps<"/logga-in">["searchParams"] }) {
  const { skickat, fel } = await searchParams;
  if (skickat) return <p className="notice notice-success" role="status">Länken är skickad. Kolla din inkorg.</p>;
  if (fel === "lank")
    return (
      <p className="notice notice-danger" role="alert">
        Inloggningslänken har gått ut eller redan använts. Skicka en ny och klicka på den en gång, i samma webbläsare.
      </p>
    );
  if (fel === "grans")
    return (
      <p className="notice notice-danger" role="alert">
        Vi har skickat för många inloggningslänkar på kort tid. Vänta en stund och försök igen.
      </p>
    );
  if (fel) return <p className="notice notice-danger" role="alert">Länken kunde inte skickas. Kontrollera adressen och försök igen.</p>;
  return null;
}
