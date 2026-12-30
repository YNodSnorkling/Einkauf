# Einkauf-App – Übergabe

Stand: 9. Dezember 2026 · Website: https://ynodsnorkling.github.io/Einkauf/ · Repository: YNodSnorkling/Einkauf

Diese Datei ist der Einstieg für jeden neuen Chat. Sie beschreibt, was die App kann, wie sie gebaut ist,
wie man sie baut, testet und ausliefert, welche Entscheidungen gefallen sind und was offen ist.

---

## 1. Worum es geht

Eine selbst gebaute Familien-App (Marcus und Nicole Stemler, Forst/Pfalz, zwei Kinder) mit vier Reitern:

- **Liste** – Einkaufsliste im Stil von Google Notizen (Keep): Kästchen, Ziehen am 6-Punkte-Griff, Anmerkungen in
  Klammern, Leerzeilen als Trenner, Zeilen mit „:“ am Ende als Überschrift (z. B. „Baumarkt:“). Sortierung nach dem
  Laufweg eines Supermarkts (Aldi Standard, dazu Lidl, Rewe, Hit, Wasgau, Globus). „Rückgängig“ nach dem Abhaken.
- **Plan** – Wochenplan Mo–So (werktags Abend, Wochenende Mittag+Abend), Portionen, Kochzeit, Kopplung an die
  Liste (Zutaten landen auf der Liste und verschwinden beim Ausplanen wieder). KI: „Woche füllen“ und ✨ Vorschlag.
- **Rezepte** – Rezeptverwaltung mit Fotos, Tags, Favoriten, Filter. KI-Import aus Fotos (Kamera, mehrere Seiten),
  Text oder Link. Rund 140 Rezepte (eigene + Paket mit 128 Rezepten, Fotos aus Wikipedia).
- **Vorrat** – „Gerade da“ und „Immer da“ (Grundvorrat); „Was kochen wir damit?“ mit Vorschlägen aus eigenen Rezepten
  und neuen Ideen von Gemini.

Mehrere **Haushalte** (seit 9.12.): jeder Haushalt hat eigene Liste, Plan, Vorrat, Einstellungen und Rezeptbuch.
Haushalt „Familie Stemler“ (Verwalter: Marcus) und „cholewa“ (Nachbar). Beitritt per Einladungscode.

## 2. Arbeitsweise, die sich bewährt hat

- Erst Anforderungen klären und bei Unklarheit **fragen statt annehmen**; bei größeren Umbauten zuerst einen Plan
  vorlegen und auf Freigabe warten.
- **Vor jedem Hochladen alle Tests laufen lassen** (siehe 5). Fehlerbilder vom iPhone (Screenshots, „Letzte
  KI-Anfragen“, App-Version unter Zahnrad → Konto) sind die wichtigste Quelle.
- Die Nutzer sind Laien: Antworten auf Deutsch, ohne Fachjargon, mit klaren Schritten für Firebase-Klicks.
- Kein Paketmanager im Arbeitsbereich nötig: alles ist reines HTML/CSS/JS ohne Build-Abhängigkeiten.

## 3. Aufbau

```
entwicklung/
  build.py              baut dist/index.html (claude.ai-Artefakt, alt) und site/ (Website)
  firebase-config.json  öffentliche Firebase-Web-Konfiguration + reCAPTCHA-Schlüssel (App Check)
  firestore.rules       Datenbank-Regeln (von Hand in der Firebase-Konsole einfügen!)
  src/
    index.html          Vorlage claude.ai-Version
    site.html           Vorlage Website: lädt Firebase (gstatic, Version 13.2.0), Anmeldung, Firestore-Hülle
    ai_call.js          ein einzelner Gemini-Aufruf (Firebase AI Logic) – eigene Datei, damit testbar
    logic.js            reine Logik: Zeilen lesen, Kategorien/Wörterbuch (~1.280 Stämme, Tippfehler),
                        Zutaten lesen, Mengen, Datum/KW
    app.js              die ganze App (Zustand, Darstellung, Liste, Plan, Rezepte, Vorrat, Sync, KI, Haushalte)
    app.css             Aussehen (dunkles Grau #353849, Akzent #ffc964)
    site/               Service Worker (sw.js), Manifest, Icons, rezepte-paket-1.json
  img/                  Fotos, die in eingebaute Rezepte eingebettet werden
  pack/                 Ursprung des Rezeptpakets (rezepte.txt) und Bild-Zuordnung (bilder.py)
  test/                 Playwright-Tests (Chrome) + Nachbauten von Firestore (fake_db.js) und Gemini (fake_ai.js)
```

Das Repository-Wurzelverzeichnis ist die ausgelieferte Website (GitHub Pages, Branch main, Ordner /).

### Daten und Sync (Firestore)
- Pfad je Haushalt: `households/{hid}/` mit den Sammlungen `rows`, `plan`, `recipes`, `pantry` (je Eintrag ein
  Dokument) sowie `config/main` (Einstellungen: markets, categories, overrides, marketOverrides, slots,
  defaultPortions, defaultMarket, v, packs) und `meta/history` (Eingabe-Vorschläge).
- `members/{uid}` → `{hid, role, email, code}`; `admins/{uid}` = Verwalter; `invites/{CODE}` → `{hid, createdBy,
  expires(ms)}`, 7 Tage gültig, mehrfach nutzbar; `system/bootstrap` = einmaliger Umzug (wer ihn macht, ist Verwalter).
- Der alte Bestand von vor den Haushalten liegt noch in den Wurzel-Sammlungen (rows, plan, …) – nur für den
  Verwalter lesbar, nicht gelöscht.
- Sync: Diff gegen zuletzt gespeicherten Stand, Schreiben gebündelt (500 ms), Wiederholung alle 20 s, lokale
  Änderungen haben Vorrang vor fremden, solange sie nicht gespeichert sind. Zeilen-Reihenfolge über gebrochene
  `pos`-Werte. Firestore-Offline-Cache aktiv.
- Noch nicht gespeicherte Änderungen an Liste und Plan liegen zusätzlich auf dem Gerät (`einkauf-ungespeichert`) und werden
  beim nächsten Start nachgeholt. Hat inzwischen jemand anderes denselben Eintrag geändert, gewinnt der gemeinsame Stand.
  Angefangener Text im Feld „Listeneintrag“ liegt unter `einkauf-entwurf`.
- Hängende Verbindung (30.12.: ein iPhone blieb beim Start in „loading“ stehen, ohne Fehlermeldung): `checkSync` in app.js fragt
  beim Start, nach dem Hintergrund und jede Minute beim Server nach. Antwortet Firestore nicht, obwohl Netz da ist, zeigt die
  Liste einen Hinweis und die App lädt sich neu; hilft das nicht, dauerhaft im „einfachen Modus“ (`einkauf-einfach`:
  Firestore ohne IndexedDB, mit Long Polling). Nicht wieder ausschalten: im alten Zwischenspeicher können alte Änderungen liegen.

### KI (Gemini über Firebase AI Logic, Gemini Developer API, App Check mit reCAPTCHA Enterprise)
- Kern: `aiRun(task, …)` in app.js. Je Aufgabe Modell, Nachdenk-Stufe und Zeitlimit (`AI_TASKS`):
  categorize/plan/dish/ideas → gemini-3.5-flash-lite (Ausweich: 3.6-flash bzw. 3.1-flash-lite);
  recipe/recipeUrl → gemini-3.6-flash. Höchstens ein Ausweichmodell. Festes Antwortformat (responseSchema) außer
  beim Link-Import (Google lehnt Schema + URL-Werkzeug ab).
- Fehlerarten: vorübergehend → anderes Modell; nicht unterstützte Einstellung → gleiches Modell ohne Extras;
  App Check/Rechte → sofort abbrechen; App war im Hintergrund → neu versuchen; nach Rückkehr in die App 1,2 s warten
  (iOS-Fehler „Load failed“).
- Protokoll der letzten 30 KI-Anfragen auf dem Gerät: Zahnrad → Konto → „Letzte KI-Anfragen“.
- Wochenplan-Prompt bewusst schlicht: Tag, Werktag/Wochenende, Personen, Wünsche, eigene Rezepttitel, kürzlich
  Gegessenes. Vorschläge sind eigene Rezepte oder neue Gerichte; Rezepte für neue Gerichte schreibt Gemini erst beim
  Einplanen.

## 4. Bauen und ausliefern

```
cd entwicklung
python3 build.py                 # baut site/ (und dist/)
# Tests laufen lassen (siehe 5), dann:
cp -r site/. ..                  # Website ins Wurzelverzeichnis
cd .. && git add -A && git commit -m "…" && git push
```
Die Website ist 1–2 Minuten nach dem Push online. Die App zeigt unter Zahnrad → Konto „App-Version TT.MM. HH:MM“
(Zeitpunkt des Bauens) – damit lässt sich prüfen, ob ein Gerät die neue Version hat. Am iPhone App einmal ganz
schließen und neu öffnen.

**Firestore-Regeln** werden nicht automatisch ausgeliefert: Inhalt von `firestore.rules` in der Firebase-Konsole
unter Firestore Database → Regeln einfügen und veröffentlichen. Lehre aus dem 9.12.: keine eigene Hilfsfunktion
`path()` verwenden (kollidiert mit der eingebauten) – Pfade immer ausschreiben.

## 5. Tests

Voraussetzung: Python 3 mit Playwright und Chrome unter /usr/bin/google-chrome; Node für logic.test.js.
Aus dem Ordner `entwicklung/` nach `python3 build.py`:

| Test | prüft |
|---|---|
| `node test/logic.test.js` | Logik (Kategorien, Zutaten, Datum) |
| `test/e2e.py` | Liste: Schreiben, Überschriften, Sortieren, Ziehen, Märkte, Kategorien |
| `test/e2e_recipes.py` | Rezepte, Editor, Fotos, Filter |
| `test/e2e_plan.py` | Plan, Kopplung an die Liste (Uhr fest auf 27.11.2026) |
| `test/e2e_vorrat.py` | Vorrat und Vorschläge |
| `test/e2e_sync.py` | Sync zwischen zwei Geräten (claude.ai-Variante) |
| `test/e2e_site.py` | Website mit nachgebautem Firebase: Anmeldung, Import, KI-Funktionen, Tastatur am iPhone |
| `test/e2e_verlust.py` | Einträge gehen nicht verloren: App-Start, schnelles Schließen, „Fertig“ vergessen, zweites Handy |
| `test/e2e_ai.py` | KI unter Störungen: Überlastung, Zeitlimit, kaputte Antworten, Hintergrund, Protokoll |
| `test/e2e_households.py` | Umzug, Beitritt mit Code, zweiter Haushalt, Trennung der Daten, Regeln (Nachbau) |

Jeder Test endet mit „0 Fehler“. Die Regeln werden nur im Nachbau (fake_db.js) geprüft – echte Firestore-Regeln
lassen sich hier nicht testen; nach Regeländerungen mit echten Konten gegenprüfen.

## 6. Firebase-Projekt „einkauf-11eac“ (Spark, kostenlos)
- Authentication: E-Mail/Passwort. **Registrierung ist ausgeschaltet** (bräuchte ein Upgrade) – Konten legt der
  Verwalter unter Authentication → Nutzer an; beim ersten Anmelden fragt die App nach dem Einladungscode.
- Firestore: Datenbank (default), Regeln aus `firestore.rules`. App Check für Firestore nicht erzwungen.
- AI Logic mit Gemini Developer API; App Check (reCAPTCHA Enterprise, Domain ynodsnorkling.github.io) erzwungen.

## 7. Entscheidungen
- Hosting: GitHub Pages + Firebase statt claude.ai-Artefakt (claude.ai-Version läuft nicht mehr weiter).
- KI direkt aus der App (Variante A). Variante B (Aufträge per Cloud Function, läuft auch bei gesperrtem Handy)
  nur bei Bedarf – bräuchte den Blaze-Tarif.
- Haushalte im selben Firebase-Projekt; Marcus ist einziger Verwalter; Mitglieder dürfen für ihren Haushalt einladen;
  neuer Haushalt startet mit Kopie des Rezeptbuchs und (derzeit) Kopie der Einstellungen des Verwalters.
- Kein Vorratsabgleich im Wochenplan.

## 8. Offen
1. **Start-Template für neue Haushalte** (Märkte, Laufwege, Kategorien, gelernte Zuordnungen, Rezeptbuch):
   derzeit wird alles vom Verwalter-Haushalt kopiert. Fragen an Marcus stehen noch aus: was ins Template gehört
   (neutral / ohne eigene Korrekturen / eigenes gepflegtes Vorlage-Profil), ob das Rezeptbuch dazugehört, ob
   „cholewa“ zurückgesetzt werden soll.
2. Knopf „Neu hier? Mit Einladungscode registrieren“ ausblenden, solange die Registrierung aus ist? (gefragt)
3. Prüfen, ob der Nachbar mit den korrigierten Regeln beitreten konnte und bei Stemlers alles synchron ist.
4. Spezifikations-Dokument auf den heutigen Stand bringen (Firebase/GitHub, KI, Haushalte).
5. Altbestand in den Wurzel-Sammlungen nach ein paar Tagen löschen (erst nach Rückfrage).

## 9. Ideenspeicher
- Haushalt verlassen/Mitglied entfernen in der App; Haushalt löschen.
- Rezept an einen anderen Haushalt schicken.
- Variante B für die KI (Server), falls die direkte Anbindung im Alltag nicht reicht.
