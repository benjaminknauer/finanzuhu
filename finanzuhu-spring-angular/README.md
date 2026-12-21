# Finanz Uhu · Workshop-Starter

Kleine Banking-Demo: **Overview** mit Cashflow und **Transactions** mit Buchungssuche. 131 feste Demo-Buchungen für ein Konto. Keine Anmeldedaten, Bank-API oder Datenbank.

## Lokal mit Docker entwickeln

Voraussetzung: Docker Desktop oder Docker Engine mit Compose v2 und freier Port 4200. Die Befehle laufen auf dem eigenen Rechner, nicht in der Workshop-Sandbox.

```sh
sh ./scripts/dev-up.sh
```

Danach [http://localhost:4200](http://localhost:4200) öffnen. Beim ersten Start lädt Compose Images und Abhängigkeiten; Angular startet, sobald das Backend erreichbar ist.

- `frontend/src/`: Angular aktualisiert den Browser beim Speichern (Polling auch für Docker-Desktop-Bind-Mounts).
- `src/main/`: Der Watcher baut Spring Boot bei Änderungen neu und startet es nach erfolgreichem Build neu. Bei einem Compilerfehler bleibt die letzte lauffähige Version aktiv.
- Nach Änderungen an `frontend/package-lock.json`: `docker compose restart frontend`.
- Tests im laufenden Container: `docker compose exec backend mvn test`. Nicht parallel zu einem Rebuild ausführen.
- Stoppen: `docker compose --profile dev down`. Benannte Volumes bleiben als Cache erhalten.

## Docker im Firmennetz

`dev-up.sh` bindet `~/.m2/settings.xml` und `~/.npmrc` einzeln und schreibgeschützt ein, wenn sie vorhanden sind. Fehlende Dateien werden übersprungen. Für andere Pfade setze `MAVEN_SETTINGS_FILE` bzw. `NPMRC_FILE` auf absolute Pfade. Variablen, auf die deine Konfiguration verweist, müssen im jeweiligen Container verfügbar sein. Schlägt bereits der Image-Pull fehl, konfiguriere den Proxy in Docker Desktop.

Ohne Firmenkonfiguration geht auch `docker compose --profile dev up` direkt.

## Fertigen Stand in Docker ansehen

```sh
docker compose --profile app up --build app
```

[http://localhost:8080](http://localhost:8080) öffnen. Der Build bündelt Angular und Spring Boot in einer Anwendung. Nur die UI bzw. der App-Port wird lokal veröffentlicht; der Dev-Backend-Port bleibt im Compose-Netz.

## Start ohne Docker

JDK 21 oder neuer und Internet für den ersten Build genügen. Maven und Node lädt der Build in den Workspace.

```sh
./mvnw -Pweb verify
java -jar target/finanzuhu-1.0.0.jar
```

Windows: `mvnw.cmd -Pweb verify` statt `./mvnw -Pweb verify`. Für getrennte lokale Entwicklung: `./mvnw spring-boot:run`, in einem zweiten Terminal `cd frontend && npm ci && npm start`. Dafür wird Node 24 lokal benötigt.

## Aufbau

| Teil | Inhalt |
| --- | --- |
| `ledger/` | Buchungsmodell, CSV-Datenzugriff, Suche und optionale Filter |
| `cashflow/` | Zeitraumregeln, Geldbeträge, Kategorien und Verlauf |
| `frontend/src/` | Angular-Shell, Overview, Transactions und SVG-Chart |
| `src/test/` | JUnit 5, Mockito, AssertJ und HTTP-Integrationstests mit Spring Boot |

Fachliche Pakete statt zusätzlicher Architekturschichten. Die REST-Controller liefern JSON, Angular rendert die View. Die CSV und die Konto-Metadaten werden einmal in den Speicher geladen. Beträge rechnet Java mit `BigDecimal`; die letzte Buchung liefert den Stichtag.

Spring Boot 4.2.1, Angular 22.3.4 (CLI/Build 22.3.2), Maven 3.10.3, Node 24.24.0. JUnit 5 bleibt bewusst gepinnt; für den HTTP-Test startet Spring Boot direkt, da die JUnit-Extension von Boot 4.2 JUnit 6 voraussetzt. Keine zusätzliche Agent-Konfiguration und keine Musterlösung im Starter.

## Vorlage und Weitergabe

Nachbau der Workshop-Demo [wideraHannes/finanzuhu](https://github.com/wideraHannes/finanzuhu/tree/f631e1bc2100553e87a98bb0154a8c94a0c02002). Demodaten, Logo und Farbpalette stammen aus dieser Vorlage, die Implementierung wurde für Spring und Angular neu geschrieben. Die Vorlage enthält keine ausgewiesene Lizenz; vor einer öffentlichen Weiterveröffentlichung die Rechte für übernommene Assets und Daten mit den Rechteinhabern klären.
