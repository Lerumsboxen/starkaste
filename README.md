# Starkaste

Sajten och appen för starkaste.se. Träning, kost och hälsa för alla, powered by Lerumsboxen.

Sajten är inte publik än. Sökmotorer blockeras (se `src/app/robots.ts` och `robots` i `src/app/layout.tsx`) tills vi lanserar.

## Köra lokalt

```
npm install
npm run dev
```

Öppna http://localhost:3000 (eller kör `npm run dev -- --port 3100`, som är porten Supabase är inställt på). Utan Supabase-inställningar körs allt med exempeldata, och `/app` har en växlare mellan Starkaste-läget och Lerumsboxen-läget.

## Struktur

| Var | Vad |
| --- | --- |
| `src/app/` | Sidorna. `/` startsida, `/rorelser` rörelsebank, `/app` appen, `/logga-in` inloggning. |
| `src/components/ui.tsx` | Komponenterna från designsystemet (Button, Card, Wordmark med loggan och så vidare). |
| `src/components/interactive.tsx` | Komponenter med eget tillstånd (SlotPicker, TabBar). |
| `src/styles/tokens.css` | Färger, avstånd och radier, genererade från designsystemets `tokens.json`. Ändra i designsystemet, inte här. |
| `src/styles/components.css` | Komponentstilarna från designsystemet. |
| `content/rorelser/*.md` | Rörelsebanken. En Markdown-fil per rörelse. |
| `supabase/migrations/` | Databasschemat: profiler, Lerumsboxens medlemslista, dagens pass. |
| `src/proxy.ts` | Håller inloggningen vid liv (hette middleware före Next.js 16). |

Designsystemet: https://claude.ai/artifact/FyP7taiejJHb1j5D5rLFLH

## Lägen

- **Sajten** ser likadan ut för alla och följer enhetens ljusa eller mörka läge.
- **Appen** (`/app`) visar Lerumsboxen-läget för den som finns i tabellen `members`, och Starkaste-läget för alla andra.

## Skriva en ny rörelse

Skapa `content/rorelser/<namn-med-bindestreck>.md`:

```
---
title: Frontböj
description: En mening om vad rörelsen är.
category: Ben
---

## Utförande

1. Första steget.
```

## Koppla på tjänsterna

Alla tre har gratisnivåer som räcker under byggfasen.

1. **GitHub:** repot ligger på https://github.com/Lerumsboxen/starkaste. Vercels gratisnivå kan inte bygga från privata repon som ägs av en organisation.
2. **Supabase:** projektet ligger i Frankfurt (eu-central-1).
   - Kör filerna i `supabase/migrations/` i namnordning i Supabases **SQL Editor** i webbläsaren. Använd inte DB Pro eller andra klienter som delar upp skriptet vid semikolon: funktionerna går då sönder.
   - Under Authentication → URL Configuration: Site URL `http://localhost:3100`, och Redirect URLs `http://localhost:3100/**` plus Vercel-adressen + `/**`.
   - Kopiera `.env.example` till `.env.local` och fyll i Project URL och Publishable key.
   - Logga in en gång, och gör dig sedan till admin med raden längst ner i den första migrationsfilen.
3. **Vercel:** importera repot, välj regionen Frankfurt (fra1) så att servrarna står nära databasen, och lägg in samma två variabler under Environment Variables.

Supabases inbyggda mejl skickar bara ett par inloggningslänkar i timmen per projekt. Resend kopplas på för att ta bort den gränsen.

Stripe och Resend kopplas på i nästa steg.
