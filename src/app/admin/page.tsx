import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Badge, Button, Wordmark } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import { addMember, removeMember } from "./actions";

export const metadata: Metadata = { title: "Medlemslistan" };

// Admin: Lerumsboxens medlemslista. Den som står här får Lerumsboxen-läget i appen
// när de loggar in med samma e-postadress.
export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="app-shell" data-theme="lerumsboxen">
      <main className="app-main admin-main gutter">
        <div className="app-top">
          <Wordmark brand="lerumsboxen" logoSrc="/lerumsboxen-192.png" />
          <Link className="back" href="/app">← Till appen</Link>
        </div>
        <Suspense fallback={<p className="admin-muted" aria-busy="true">Hämtar medlemslistan…</p>}>
          <AdminContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

type Member = { email: string; note: string | null; added_at: string };

async function AdminContent({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const viewer = await getViewer();
  if (viewer.state === "anonymous") redirect("/logga-in");
  if (viewer.state !== "signed-in" || !viewer.isAdmin) {
    return <p className="notice">Den här sidan är bara för admin. Be en admin att ge dig behörighet.</p>;
  }

  const supabase = (await createClient())!;
  const [{ data: members, error }, { data: profiles }] = await Promise.all([
    supabase.from("members").select("email, note, added_at").order("email"),
    supabase.from("profiles").select("email"),
  ]);
  if (error) console.error("Kunde inte läsa medlemslistan:", error.code, error.message);
  const loggedIn = new Set((profiles ?? []).map((p) => p.email));
  const list = (members ?? []) as Member[];

  const params = await searchParams;
  const confirm = typeof params["ta-bort"] === "string" ? params["ta-bort"] : null;

  return (
    <>
      <div className="app-hello">
        <h1>Medlemslistan</h1>
        <p>
          {list.length} {list.length === 1 ? "medlem" : "medlemmar"}. Den som står här får Lerumsboxen-läget när de loggar in
          med samma e-postadress.
        </p>
      </div>

      <Status params={params} />

      <form className="st-card admin-add" action={addMember}>
        <span className="st-eyebrow">Lägg till medlem</span>
        <div className="admin-fields">
          <div className="field">
            <label htmlFor="email">E-post</label>
            <input id="email" name="email" type="email" required autoComplete="off" placeholder="namn@exempel.se" />
          </div>
          <div className="field">
            <label htmlFor="note">Namn eller anteckning (valfritt)</label>
            <input id="note" name="note" type="text" autoComplete="off" />
          </div>
        </div>
        <Button type="submit">Lägg till</Button>
      </form>

      {list.length === 0 ? (
        <p className="admin-muted">Listan är tom. Lägg till den första medlemmen ovan.</p>
      ) : (
        <ul className="admin-list" aria-label="Medlemmar">
          {list.map((m) => (
            <li key={m.email} className="admin-row">
              <div className="admin-who">
                <span className="admin-email">{m.email}</span>
                <span className="admin-meta">
                  {m.note ? `${m.note} · ` : ""}tillagd {formatDate(m.added_at)}
                </span>
              </div>
              {loggedIn.has(m.email) ? <Badge tone="success">Har loggat in</Badge> : <Badge>Inte inloggad än</Badge>}
              {confirm === m.email ? (
                <form action={removeMember} className="admin-confirm">
                  <input type="hidden" name="email" value={m.email} />
                  <Button type="submit" size="sm">Ja, ta bort</Button>
                  <Link className="st-btn st-btn-ghost st-btn-sm" href="/admin">Avbryt</Link>
                </form>
              ) : (
                <Link className="st-btn st-btn-ghost st-btn-sm" href={`/admin?ta-bort=${encodeURIComponent(m.email)}`}>
                  Ta bort
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Status({ params }: { params: Record<string, string | string[] | undefined> }) {
  const one = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : null);
  if (one("tillagd")) return <p className="notice notice-success" role="status">{one("tillagd")} är tillagd.</p>;
  if (one("borttagen")) return <p className="notice notice-success" role="status">{one("borttagen")} är borttagen från listan.</p>;
  if (one("fel") === "ogiltig") return <p className="notice notice-danger" role="alert">Det ser inte ut som en e-postadress. Kontrollera och försök igen.</p>;
  if (one("fel") === "finns") return <p className="notice" role="status">{one("adress")} står redan på listan.</p>;
  if (one("fel")) return <p className="notice notice-danger" role="alert">Det gick inte att spara. Försök igen.</p>;
  return null;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("sv-SE", { day: "numeric", month: "short", year: "numeric" });
}
