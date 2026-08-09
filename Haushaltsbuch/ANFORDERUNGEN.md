# Haushaltsbuch — Anforderungen

## Ziel

Privates Haushaltsbuch zur Erfassung von Einnahmen und Ausgaben, sowohl Bargeld
als auch Konten (Girokonto, Kreditkarte, Tagesgeld etc.), erreichbar über
iPhone, iPad und Mac. Möglichst kostengünstig (Betrieb komplett innerhalb
kostenloser Free-Tiers).

## Nutzer & Zugriff

- Einzelnutzer-Anwendung — nur der Kontoinhaber selbst nutzt die App.
- Nur Login (E-Mail/Passwort), **keine öffentliche Registrierung**. Der
  Nutzer-Account wird einmalig direkt in Supabase angelegt.
- Keine zusätzliche Geräte-Sperre (kein PIN, kein Face ID/Touch ID) — der
  Login allein reicht aus.
- Reine Online-Nutzung, kein Offline-Modus/-Sync.

## Konten

- Konten sind frei anlegbar (beliebige Anzahl, eigener Name), mit einem Typ:
  Girokonto, Kreditkarte, Tagesgeld, Bargeld oder Sonstiges.
- Jedes Konto hat einen Startsaldo.
- Buchungen von Konten werden **ausschließlich manuell erfasst** — kein
  CSV-Bankimport, keine automatische Bank-Anbindung (z. B. FinAPI, GoCardless).

## Buchungen

- Erfassung von Einnahmen und Ausgaben, jeweils einem Konto zugeordnet, mit
  Betrag, Datum, Kategorie und optionaler Notiz.
- Nur Euro — keine Unterstützung mehrerer Währungen.

## Umbuchungen

- Eigene Umbuchungs-Funktion zwischen zwei eigenen Konten (z. B. Bargeld vom
  Girokonto abheben), mit Quell- und Zielkonto.
- Umbuchungen zählen **nicht** als Einnahme/Ausgabe in den Auswertungen.

## Kategorien & Budgets

- Vorgegebene Startliste an Kategorien (Lebensmittel, Wohnen/Miete, Freizeit,
  Transport, Gesundheit, Versicherung, Sonstiges, Gehalt, Sonstige
  Einnahmen), die frei erweitert, bearbeitet und gelöscht werden kann.
- Optionales Monatsbudget pro Kategorie.

## Wiederkehrende Buchungen

- Vorlagen für regelmäßige Buchungen (z. B. Miete, Gehalt, Abos), die
  monatlich an einem festen Tag automatisch als echte Buchung angelegt werden.

## Auswertungen

- Ausgaben nach Kategorie als **Kreis-/Donut-Diagramm**.
- Einnahmen- und Ausgaben-Verlauf über die Zeit.
- Kontostand-Verlauf je Konto.
- Kennzahlen (Nettovermögen, Einnahmen/Ausgaben des Monats, Sparquote) als
  Übersicht auf dem Dashboard.

## CSV-Export

- Buchungen exportierbar als CSV-Datei, filterbar nach Zeitraum, Konto und
  Kategorie.
- Format: Semikolon als Trennzeichen, Komma als Dezimaltrennzeichen,
  UTF-8 mit BOM — für direktes Öffnen in deutschem Excel.

## Technische Rahmenbedingungen

- **Sprache:** Deutsche Benutzeroberfläche.
- **Stack:** Vite + React 19 + TypeScript, Supabase (Datenbank + Auth,
  Zugriffsschutz über Row-Level-Security), Vercel-Hosting.
- **Oberfläche:** Fluent UI v9 (`@fluentui/react-components`) für alle
  UI-Komponenten, `@fluentui/react-charts` für die Auswertungs-Diagramme.
- **PWA:** Installierbar auf dem Homescreen von iPhone/iPad/Mac (eigenes
  Icon, Vollbildmodus), kein Offline-Datencaching.
- **Kosten:** Vollständig im kostenlosen Free-Tier von Vercel (Hobby) und
  Supabase betreibbar.
- **Projektstruktur:** Eigenständiges Verzeichnis `Haushaltsbuch/` im
  bestehenden Repo, als Geschwisterprojekt zu `veranstaltungssystem/`, mit
  eigenem Supabase- und eigenem Vercel-Projekt.
