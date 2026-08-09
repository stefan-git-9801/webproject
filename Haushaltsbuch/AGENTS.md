# AGENTS.md — Haushaltsbuch

Kontext für KI-Agenten (und Menschen), die an diesem Projekt weiterarbeiten.
Dokumentiert die getroffenen Entscheidungen und das *Warum* dahinter, damit
sie nicht versehentlich rückgängig gemacht werden. Fachliche Anforderungen
stehen in [ANFORDERUNGEN.md](ANFORDERUNGEN.md) — dieses Dokument ist die
technische Ergänzung dazu.

## Stack

- Vite + React 19 + TypeScript, `@vitejs/plugin-react` + React Compiler über
  `@rolldown/plugin-babel` (gespiegelt vom Geschwisterprojekt
  `../veranstaltungssystem`, siehe dessen `vite.config.ts`).
- Supabase (Postgres + Auth) als einziges Backend — **kein eigenes Backend,
  kein `api/`-Verzeichnis, keine Vercel-Serverless-Functions**. Die App
  spricht direkt vom Browser mit Supabase über den Anon/Publishable Key;
  Row-Level-Security ist die einzige und vollständige Sicherheitsgrenze.
- Fluent UI v9 (`@fluentui/react-components`) für alle UI-Komponenten,
  `@fluentui/react-charts` für Diagramme — explizite Nutzervorgabe.
- `react-router-dom` für Routing, `vite-plugin-pwa` für das PWA-Manifest.
- Deployment: eigenes Vercel-Projekt (Root Directory `Haushaltsbuch`),
  eigenes Supabase-Projekt — beide getrennt von `veranstaltungssystem`.

## Bewusste Entscheidungen (nicht ohne Rücksprache ändern)

- **Keine Datenfetching-Bibliothek.** Jede Entität hat einen schlanken
  `useState`/`useEffect`-Hook unter `src/hooks/` mit `refetch()`, der nach
  jeder Mutation erneut aufgerufen wird. Bewusst gegen React Query/SWR
  entschieden — Datenvolumen und Nutzerzahl (Einzelnutzer) rechtfertigen die
  Zusatzkomplexität nicht. Nicht nachträglich einführen, ohne dass sich der
  Umfang der App grundlegend ändert.
- **`react-hooks/set-state-in-effect` ist in `eslint.config.js` deaktiviert.**
  Die Regel markiert das oben beschriebene Fetch-on-Mount-Muster fälschlich
  als Fehler, sobald eine im Effekt aufgerufene async-Funktion irgendwo
  `setState` aufruft — unabhängig vom `await`. Das ist ein bekannter False
  Positive für dieses Muster, keine echte Race Condition.
- **Wiederkehrende Buchungen werden clientseitig generiert**
  (`src/lib/recurring.ts`, aufgerufen beim Mount von `OverviewPage`), nicht
  über `pg_cron` in Supabase. Begründung: Einzelnutzer-App, niemand
  verlässt sich auf exaktes Timing: die generierten Buchungen tragen ihr
  korrektes historisches Datum unabhängig davon, wann sie eingefügt wurden.
  Spart PL/pgSQL und Cron-Wartung.
- **Umbuchungen sind eine einzelne `transactions`-Zeile** mit
  `type='transfer'`, `account_id` = Quelle, `transfer_to_account_id` = Ziel
  — kein verknüpftes Zeilenpaar. Einfacher zu bearbeiten/löschen, keine
  Sync-Logik zwischen zwei Zeilen nötig.
- **Kein Bank-Sync, kein CSV-Bankimport.** Nur manuelle Erfassung — explizit
  vom Nutzer gewählt, um keine laufenden Kosten für Kontoschnittstellen
  (FinAPI, GoCardless etc.) zu verursachen.
- **Kein Signup-Formular.** Nur `/login`. Der einzige Nutzer wird manuell in
  Supabase Studio angelegt (siehe `supabase/schema.sql`, Kommentar zum
  Kategorien-Seed). Kleinere Angriffsfläche für eine Einzelnutzer-App.
- **Kein Offline-Modus.** Reine Online-Nutzung; die PWA-Konfiguration in
  `vite.config.ts` cached nur den App-Shell (Workbox-Standardverhalten),
  nicht die Supabase-Daten.
- **Nur Euro.** Keine Mehrwährungsunterstützung, kein Umrechnungscode.
- **Ausgaben-nach-Kategorie ist ein Donut-Chart**, obwohl die interne
  `dataviz`-Skill-Konvention für Anteile am Ganzen eigentlich ein
  horizontales Balkendiagramm empfiehlt. Bewusste Nutzerentscheidung — nicht
  stillschweigend auf Balken umstellen.
- **CSV-Export: Semikolon-Trennzeichen, Komma-Dezimal, UTF-8-BOM**
  (`src/lib/csv.ts`) — für direktes Öffnen in deutschem Excel, nicht das
  „Standard“-Komma/Punkt-Format.

## Konventionen

- **Datenmodell/RLS-Muster:** Jede Tabelle hat `user_id uuid not null
  default auth.uid()` und exakt eine Policy `for all using (user_id =
  auth.uid()) with check (user_id = auth.uid())`. Neue Tabellen sollten
  demselben Muster folgen (siehe `supabase/schema.sql`).
- **Seiten/Routen** liegen unter `src/pages/`, folgen der Struktur in
  `src/routes.ts` (Pfad, deutsches Label, Fluent-Icon). Neue Hauptbereiche
  dort eintragen, nicht separat verdrahten.
- **Diagrammfarben** kommen ausschließlich aus `src/lib/chartColors.ts`
  (validierte, fixe kategoriale Reihenfolge aus der `dataviz`-Skill,
  Slot 2 = Grün = Einnahmen, Slot 8 = Rot = Ausgaben). Keine neuen Hex-Werte
  frei erfinden — bei Bedarf `node scripts/validate_palette.js` aus der
  `dataviz`-Skill gegen neue Farben laufen lassen.
- **UI-Sprache ist Deutsch**, durchgängig — Labels, Fehlermeldungen,
  Kategorienamen.
- **Formulare** nutzen Fluent `Field`/`Input`/`Dropdown`/`Dialog`; Datumsfelder
  bewusst natives `<input type="date">` statt Fluent-DatePicker (weniger
  Abhängigkeiten).

## Wichtige Dateien

| Datei | Zweck |
|---|---|
| `supabase/schema.sql` | Vollständiges DB-Schema + RLS + Default-Kategorien-Seed |
| `src/lib/recurring.ts` | Materialisierung wiederkehrender Buchungen |
| `src/lib/balances.ts` | Kontostand-/Netto­vermögen-Berechnung aus Transaktionen |
| `src/lib/chartColors.ts` | Validierte Diagrammfarben (dataviz-Skill) |
| `src/lib/csv.ts` | CSV-Export-Format (Semikolon/Komma/BOM) |
| `.env.example` | Erwartete Env-Vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

## Bekannte offene Punkte

- JS-Bundle > 500 kB (Vite-Warnung beim Build) — Code-Splitting bewusst nicht
  umgesetzt, da für eine private Einzelnutzer-App nicht kosten-/aufwandswert.
- `veranstaltungssystem/.env` enthält (unabhängig von diesem Projekt) einen
  im Klartext committeten Supabase-Key — separate Aufräumaufgabe, siehe
  Projektverlauf.
