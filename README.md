# Starkaste

Sajten och appen för starkaste.se. Träning, kost och hälsa för alla, powered by Lerumsboxen.

Sajten är inte publik än. Sökmotorer blockeras (se `src/app/robots.ts` och `robots` i `src/app/layout.tsx`) tills vi lanserar.

## Köra lokalt

```
npm install
npm run dev
```

Öppna http://localhost:3000. Utan Supabase-inställningar körs allt med exempeldata, och `/app` har en växlare mellan Starkaste-läget och Lerumsboxen-läget.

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

1. **GitHub:** skapa ett privat repo på ditt personliga konto (till exempel `starkaste`) och pusha koden dit. Vercels gratisnivå kan inte bygga från privata repon som ägs av en organisation.
2. **Supabase:** skapa ett projekt i regionen *North EU (Stockholm)*.
   - Kör `supabase/migrations/20261125120000_init.sql` i SQL Editor.
   - Under Authentication → URL Configuration: lägg till `http://localhost:3000/auth/callback` och Vercel-adressen + `/auth/callback` som Redirect URLs.
   - Kopiera `.env.example` till `.env.local` och fyll i Project URL och Publishable key.
   - Logga in en gång, och gör dig sedan till admin med raden längst ner i migrationsfilen.
3. **Vercel:** importera repot, välj regionen Stockholm (arn1) och lägg in samma två variabler under Environment Variables.

Stripe och Resend kopplas på i nästa steg.
