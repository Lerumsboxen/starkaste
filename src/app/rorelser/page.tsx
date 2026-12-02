import type { Metadata } from "next";
import { SiteFrame } from "@/components/site";
import { Card } from "@/components/ui";
import { listEntries } from "@/lib/content";

export const metadata: Metadata = { title: "Rörelsebank" };

export default async function MovementsPage() {
  const movements = await listEntries("rorelser");
  return (
    <SiteFrame>
      <section className="section">
        <h2>Rörelsebank</h2>
        <p className="lede">Instruktioner för de vanligaste rörelserna i styrketräning och funktionell träning.</p>
        <div className="grid">
          {movements.map((m) => (
            <Card key={m.slug} href={`/rorelser/${m.slug}`} eyebrow={m.category ?? "Rörelse"} title={m.title}>
              {m.description}
            </Card>
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}
