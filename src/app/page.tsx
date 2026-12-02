import Link from "next/link";
import { SiteFrame } from "@/components/site";
import { Card } from "@/components/ui";
import { listEntries } from "@/lib/content";

export default async function Home() {
  const movements = await listEntries("rorelser");
  return (
    <SiteFrame>
      <section className="hero">
        <h1>Bli lite starkare varje vecka.</h1>
        <p className="lede">Träning, kost och hälsa för alla. Rörelser med instruktioner, guider och verktyg, skrivna av coacherna i Lerumsboxen.</p>
        <div className="hero-actions">
          <Link className="st-btn st-btn-primary" href="/rorelser">Utforska rörelsebanken</Link>
          <Link className="st-btn st-btn-secondary" href="/app">Öppna appen</Link>
        </div>
      </section>

      <section className="section" aria-labelledby="h-trana">
        <h2 id="h-trana">Träna</h2>
        <div className="grid">
          <Card href="/rorelser" featured eyebrow="Rörelsebank" title={`${movements.length} rörelser med instruktioner`}>
            Steg för steg, vanliga fel och hur du skalar.
          </Card>
          <Card eyebrow="Räkna ut" title="Din 1RM">Kommer snart.</Card>
          <Card eyebrow="Timer" title="EMOM, AMRAP och Tabata">Kommer snart.</Card>
        </div>
      </section>

      <section className="section" aria-labelledby="h-kost">
        <h2 id="h-kost">Kost och hälsa</h2>
        <div className="grid">
          <Card eyebrow="Guide" title="Så mycket protein behöver du">Kommer snart.</Card>
          <Card eyebrow="Guide" title="Sömn och återhämtning">Kommer snart.</Card>
          <Card eyebrow="Räkna ut" title="Ditt kaloribehov">Kommer snart.</Card>
        </div>
      </section>
    </SiteFrame>
  );
}
