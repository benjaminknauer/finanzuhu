# Verifikation

Getestet am 20.12.2026 auf Linux mit JDK 21, Maven Wrapper und Chromium.

- **Build:** Ein ausführbares JAR mit Spring Boot und Angular. Direkte Aufrufe von `/` und `/transactions` funktionieren.
- **JUnit 5:** Fünf Tests bestanden (Fachlogik mit Mockito und AssertJ sowie HTTP-Tests mit echtem Spring-Kontext und CSV-Daten).
- **API-Parität:** Sieben Requests mit der Original-Demo verglichen: alle drei Zeiträume, unbekannter Zeitraum, alle Buchungen, kombinierte Filter und keine Treffer. JSON stimmt bis auf erwartbare Rundungsunterschiede im Original überein.
- **Browser:** Overview und Transactions mit 1.440 × 1.000 und 390 × 844 geprüft. Suche, Filterkombination, leere Trefferliste, Reset, Sortierung, Zeitraumwechsel und Theme-Wechsel geprüft. Kein horizontaler Überlauf. Im [Bildvergleich](browser-vergleich.jpg) sind kleine Unterschiede an Schrift, Icons, Chart und nativem Kategorie-Select zu sehen; kein pixelidentischer Klon.
- **Entwicklung:** Beide Compose-Profile mit `docker compose config` validiert. Separat geprüft: Angular-Änderung erscheint ohne manuelles Neuladen und der Backend-Watcher lädt eine geänderte CSV/Account-Ressource nach Neustart. Kein Docker-Daemon in der Testumgebung: Die Container wurden dort nicht gestartet. Den Compose-Erststart auf einem Workshop-Rechner vorab ausprobieren.
