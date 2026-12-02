import Link from "next/link";
import type { ReactNode } from "react";
import { PoweredBy, Wordmark } from "@/components/ui";

// Sidhuvud och sidfot för sajten starkaste.se. Ser likadan ut för alla besökare.
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="preview-note gutter">Förhandsversion. Sajten är inte publik än.</div>
      <header className="site-header gutter">
        <div className="container">
          <Link href="/" aria-label="starkaste.se, till startsidan">
            <Wordmark />
          </Link>
          <nav className="site-nav" aria-label="Sajten">
            <Link href="/rorelser">Rörelsebank</Link>
            <Link href="/app">Appen</Link>
            <Link href="/logga-in">Logga in</Link>
          </nav>
        </div>
      </header>
      <main className="gutter">
        <div className="container">{children}</div>
      </main>
      <footer className="site-footer gutter">
        <div className="container">
          <Wordmark />
          <PoweredBy />
          {/* TODO: länka till Lerumsboxens sida när adressen är bestämd. */}
          <span>Träna med oss i Lerum</span>
        </div>
      </footer>
    </>
  );
}
