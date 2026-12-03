import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SlotPicker, TabBar } from "@/components/interactive";
import { Badge, Button, Card, LockedNotice, PoweredBy, StatTile, Wordmark, WorkoutCard } from "@/components/ui";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Appen" };

type Mode = "starkaste" | "lerumsboxen";

// Appens startsida. Läget följer medlemskapet: den som finns på Lerumsboxens
// medlemslista får Lerumsboxen-läget, alla andra Starkaste-läget.
// Tills Supabase är kopplat visas exempeldata och en växlare mellan lägena.
export default function AppHome({ searchParams }: PageProps<"/app">) {
  // Inloggningen läses vid varje besök, så innehållet strömmar in bakom en Suspense-gräns.
  return (
    <Suspense fallback={<div className="app-shell" aria-busy="true" />}>
      <AppContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AppContent({ searchParams }: { searchParams: PageProps<"/app">["searchParams"] }) {
  const viewer = await getViewer();
  if (viewer.state === "anonymous") redirect("/logga-in");

  const demo = viewer.state === "not-configured";
  const { lage } = await searchParams;
  const mode: Mode = demo ? (lage === "lerumsboxen" ? "lerumsboxen" : "starkaste") : viewer.isMember ? "lerumsboxen" : "starkaste";

  return (
    <div className="app-shell" data-theme={mode === "lerumsboxen" ? "lerumsboxen" : undefined}>
      <main className="app-main gutter">
        {demo ? (
          <div className="demo-switch">
            Exempeldata. Visa läge:
            <Link href="/app">Starkaste</Link>·<Link href="/app?lage=lerumsboxen">Lerumsboxen</Link>
          </div>
        ) : null}
        {viewer.state === "signed-in" && viewer.isAdmin ? (
          <Link className="demo-switch" href="/admin">Admin: hantera medlemslistan →</Link>
        ) : null}
        {mode === "lerumsboxen" ? <MemberHome /> : <StarkasteHome />}
      </main>
      <TabBar
        active="hem"
        items={
          mode === "lerumsboxen"
            ? [
                { id: "hem", label: "Idag", href: "/app" },
                { id: "schema", label: "Schema", href: "/app" },
                { id: "logg", label: "Logg", href: "/app" },
                { id: "pr", label: "PR", href: "/app" },
                { id: "mer", label: "Mer", href: "/" },
              ]
            : [
                { id: "hem", label: "Hem", href: "/app" },
                { id: "trana", label: "Träna", href: "/rorelser" },
                { id: "logg", label: "Logg", href: "/app" },
                { id: "kost", label: "Kost", href: "/" },
                { id: "konto", label: "Konto", href: "/logga-in" },
              ]
        }
      />
    </div>
  );
}

function StarkasteHome() {
  return (
    <>
      <div className="app-top">
        <Wordmark />
        <Badge tone="account">Konto</Badge>
      </div>
      <div className="app-hello">
        <h1>Bli lite starkare varje vecka.</h1>
        <p>2 pass loggade den här veckan</p>
      </div>
      <Card featured href="/rorelser" eyebrow="Rörelsebank" title="Instruktioner för dina lyft" />
      <div className="row-2">
        <StatTile label="Back squat" value="142,5" unit="kg" delta="2,5 kg" />
        <StatTile label="Pass i november" value="9" />
      </div>
      <Button block>Logga pass</Button>
      <LockedNotice>Tränar du i Lerumsboxen? Dagens pass och schema låses upp när du finns på medlemslistan.</LockedNotice>
      <PoweredBy />
    </>
  );
}

function MemberHome() {
  return (
    <>
      <div className="app-top">
        <Wordmark brand="lerumsboxen" logoSrc="/lerumsboxen-192.png" />
        <Badge tone="member">Medlem</Badge>
      </div>
      <div className="app-hello">
        <h1>Onsdag. Benen väntar.</h1>
        <p>3 pass loggade den här veckan</p>
      </div>
      <WorkoutCard date="26 nov" title="Strength + Metcon" parts={["Back squat 5×3 @ 80 %", "12 min AMRAP: 10 wall balls, 8 T2B, 200 m rodd"]} />
      <Card eyebrow="Boka pass">
        <SlotPicker
          label="Välj pass onsdag"
          defaultValue="17:30"
          slots={[{ time: "06:00" }, { time: "17:30" }, { time: "18:30", full: true }, { time: "19:30" }]}
        />
      </Card>
      <Button block>Boka 17:30</Button>
      <div className="row-2">
        <StatTile label="Back squat" value="142,5" unit="kg" />
        <StatTile label="Leaderboard" value="#4" />
      </div>
    </>
  );
}
