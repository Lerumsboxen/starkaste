import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteFrame } from "@/components/site";
import { PoweredBy } from "@/components/ui";
import { getEntry, listEntries } from "@/lib/content";

export async function generateStaticParams() {
  return (await listEntries("rorelser")).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/rorelser/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry("rorelser", slug);
  return entry ? { title: entry.title, description: entry.description } : {};
}

export default function MovementPage({ params }: PageProps<"/rorelser/[slug]">) {
  // Sidhuvudet visas direkt, rörelsen strömmar in när adressen är läst.
  return (
    <SiteFrame>
      <article className="prose">
        <Link className="back" href="/rorelser">← Rörelsebank</Link>
        <Suspense fallback={<p className="lede" aria-busy="true">Hämtar rörelsen…</p>}>
          <Movement params={params} />
        </Suspense>
        <p>
          <PoweredBy />
        </p>
      </article>
    </SiteFrame>
  );
}

async function Movement({ params }: { params: PageProps<"/rorelser/[slug]">["params"] }) {
  const { slug } = await params;
  const entry = await getEntry("rorelser", slug);
  if (!entry) notFound();
  return (
    <>
      <h1>{entry.title}</h1>
      <p className="lede">{entry.description}</p>
      {/* Innehållet kommer från våra egna Markdown-filer i content/. */}
      <div dangerouslySetInnerHTML={{ __html: entry.html }} />
    </>
  );
}
