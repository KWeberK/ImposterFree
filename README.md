# 🕵️ IMPOSTER – Party-Wortspiel Web-App

Eine moderne, Splash-inspirierte Web-App für das klassische **Imposter**-Partyspiel auf Deutsch – komplett clientseitig, PWA-fähig und **sofort gratis auf Vercel publishbar**.

## Features
- **Pass-and-Play mit Anti-Spick-Schutz:** 3D-Flip-Karten mit *Gedrückt halten zum Aufdecken*.
- **Imposter Hint-Wort-Option:** Frei einstellbar zwischen *Kein Hinweis (Schwer)*, *Nur Kategorie* und *Hint-Wort an*.
- **Splash-Pro-Features kostenlos freigeschaltet:**
  - **12 kuratierte Kategorien (~340+ Begriffe)** inkl. *Filme & Serien*, *Gaming & Tech*, *Musik*, *Promis & Marken*, *Schule/Uni* und *Party & Spicy 18+*.
  - **Eigene Wörterlisten (Custom Lists):** Erstellen, bearbeiten, Bulk-Import per Text (`Wort : Hint`), lokales Speichern sowie **Teilen per Share-Code (`IMP1-...`) oder JSON**.
  - **Undercover-Modus:** Der Imposter weiß nicht, dass er der Imposter ist, und erhält ein verwandtes Wort.
  - **Chaos-Modus:** Zufällige Imposter-Anzahl (optional inkl. Schock-Runden *Alle* oder *Keiner*).
  - **Diskussions-Timer, Last-Chance-Regel, Rangliste & Konfetti-Effekte.**

## Lokal starten
```bash
npm install
npm run dev
```

## Gratis auf Vercel deployen
Die App enthält bereits eine fertige `vercel.json` (Vite Static SPA, kein Server/Backend nötig):

### Option 1: Über GitHub + Vercel Dashboard (empfohlen)
1. Dieses Projekt in ein GitHub-Repository pushen.
2. Auf [vercel.com](https://vercel.com) kostenlos anmelden → **Add New Project** → Repository auswählen.
3. Vercel erkennt **Vite** automatisch (`npm run build`, Output: `dist`) → **Deploy** klicken!

### Option 2: Direkt per Vercel CLI
```bash
npx vercel
```
Für das finale Production-Deployment:
```bash
npx vercel --prod
```
