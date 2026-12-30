# Spieleabend – Gameshow-App

App für die Spielleitung: Steuerung auf dem Laptop, eigene TV-Ansicht für den Fernseher.
Läuft komplett lokal (kein Server, kein Internet nötig).

## Starten

```bash
npm install      # einmalig
npm run dev      # Steuerung unter http://localhost:5173
```

1. Fernseher als **erweiterten Bildschirm** anschließen (nicht spiegeln).
2. In der Steuerung auf **📺 TV-Fenster** klicken und das Fenster auf den Fernseher ziehen.
3. Im TV-Fenster einmal klicken → Vollbild und Ton.

Der Spielstand wird im Browser gespeichert. Neu laden oder versehentlich schließen ist kein Problem.
**↶ Rückgängig** macht die letzte Eingabe rückgängig.

## Thema und Spieleauswahl (⚙️ Setup)

- **Thema des Abends:** Halloween, Weihnachten, Silvester oder Neutral. Ändert Hintergrund, Farben, Schrift und Deko
  auf dem TV und in der Steuerung sofort. Der Titel auf dem Willkommensbildschirm lässt sich frei eintragen
  (leer = Titel des Themas). Mit „Teamnamen zum Thema übernehmen“ bekommen die Teams passende Namen, Emojis und Farben.
- **Spieleauswahl:** Alle verfügbaren Spiele als Karten. Antippen wählt ein Spiel für den Abend aus oder ab.
  Darunter steht die Reihenfolge der ausgewählten Spiele.
- **Alles zurücksetzen** beginnt einen neuen Abend. Thema und Titel bleiben dabei erhalten.

## Volle Kontrolle als Spielleitung

- **Steuerung und TV sind getrennt.** Die Leiste „📺 Auf dem TV“ zeigt (und wählt), was der Fernseher gerade zeigt.
  Der rote Punkt im Tab markiert, was live läuft.
- **TV folgt meiner Auswahl:** an = der TV wechselt mit, wenn du einen Tab öffnest. Aus = du kannst in Ruhe
  vorbereiten und schickst eine Ansicht mit „Diese Ansicht auf den TV“ rüber. Das Setup schaltet den TV nie um.
- **Reihenfolge ändern / Spiele überspringen:** jederzeit im Setup oder unter „Wertung“. Übersprungene Spiele
  behalten ihren Spielstand, zählen aber nicht in die Gesamtwertung und lassen sich wieder dazunehmen.
- **Fragen springen:** Die Nummernleiste in jedem Spiel springt direkt zu jeder Frage/Runde/Bild – grün = erledigt,
  gestrichelt = angefangen. Eingaben bleiben beim Springen erhalten.
- **Top 30:** Runden frei wählen und überspringen, Einträge ändern oder löschen (Feld leeren), Plätze korrigieren;
  Rankings jederzeit wechseln und wieder öffnen. Die Punkte werden immer aus allen Runden neu berechnet.
- **Wertung:** jederzeit ändern oder löschen.

## Inhalte bearbeiten (🛠 Inhalte)

Alle Fragen, Lösungen, Rankings, Kategorien und Bilder pflegst du in der App unter **🛠 Inhalte**.
Gespeichert wird automatisch als Datei im Projektordner:

- `data/content.json` – alle Texte, Fragen und Lösungen
- `data/images/` – hochgeladene Bilder

Damit ist nach einem Neustart (App, Browser oder Rechner) alles wieder da. **Sicherung:** den Ordner `data/` kopieren.
Solange noch nichts gespeichert wurde, gilt die Vorlage aus `src/data/content.ts`.

Hinweise:
- **Top 30:** Die Vorlage-Listen sind **ungeprüft**. Bitte gegen die Quelle prüfen und dann „geprüft“ anhaken.
  Andere Schreibweisen mit `|` anhängen (`München|Muenchen`).
- **Schätzspiel:** „Anzeige“ ist der Lösungstext auf dem TV (leer = die Zahl). Änderst du die Zahl, wird sie in der
  Anzeige automatisch mitgeändert.
- **A, B, C oder D?:** Pro Frage vier Antworten; der Punkt vor einer Antwort markiert die richtige. Mit „Backup“ markierte
  Fragen sind Reserve: Der TV zählt sie bei „Frage x von y“ nicht mit und zeigt sie als „Zusatzfrage“.
- Der **Spielstand** (Teams, Punkte) liegt im Browser. Darum läuft die App immer unter derselben Adresse
  (http://localhost:5173) – bitte immer `npm run dev` verwenden.

## Eingaben live auf dem TV

Bei **Top 30** und beim **Schätzspiel** erscheint ein Eintrag sofort auf dem TV, sobald du ihn bestätigst:
mit **Enter** (springt gleich zum nächsten Team), durch Verlassen des Feldes oder bei Top 30 durch Auswahl aus der
Vorschlagsliste. Halb getippte Wörter sieht niemand. Ein orange umrandetes Feld ist noch nicht übertragen, **Esc** verwirft.
Top 30 zeigt Platz und Punkte sofort; beim Schätzspiel kommen Lösung und Sieger erst mit **„Aufdecken & auswerten“**.

Bei **A, B, C oder D?** tippst du für jedes Team den Buchstaben vom Zettel an. Das Team erscheint sofort auf dem TV unter
seiner Antwort (nochmal antippen nimmt den Tipp zurück). **„Auflösen“** färbt die richtige Antwort grün und vergibt die Punkte.

## Wertung

Jedes Spiel ergibt eine Platzierung. Der Sieger bekommt so viele Punkte, wie es Teams gibt, jeder
weitere Platz einen weniger. Bei Gleichstand teilen sich die Teams den Platz, der nächste wird übersprungen.
Vor dem Übernehmen lassen sich die Plätze korrigieren.

## Entwicklung

```bash
npm test         # Logik-Tests (Wertung, Spiele, Timer)
npm run build    # Typprüfung + Produktions-Build nach dist/
```
