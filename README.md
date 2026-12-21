# Finanz Uhu · Workshop-Starter

Zwei Implementierungen derselben lesenden Banking-Demo: ein Cashflow-Dashboard und eine filterbare Transaktionsliste mit festen Demodaten. Keine Datenbank und keine echte Bankanbindung. Wähle im Workshop einen Stack. Die Projekte laufen unabhängig voneinander und müssen nicht gemeinsam gestartet werden.

| Variante | Ordner | Startadresse |
| --- | --- | --- |
| Original mit Next.js und TypeScript | [`nextjs/`](nextjs/README.md) | [localhost:3000](http://localhost:3000) |
| Workshop-Port mit Spring Boot und Angular | [`spring-angular/`](spring-angular/README.md) | [localhost:4200](http://localhost:4200) im Dev-Modus |

## Branching-Konzept

- `main` bleibt unverändert am Original des Forks. Der Workshop-Port und Übungslösungen landen dort nicht.
- `workshop/spring-angular` ist der gemeinsame Workshop-Startpunkt. Hier liegen das Next.js-Original und der Spring-Boot-/Angular-Port nebeneinander.
- Für jede Übung zweigst du vom Workshop-Startpunkt ab und arbeitest z. B. auf `uebung/<name>-filter`. Wenn du einen PR für das Review öffnest, ist `workshop/spring-angular` der Zielbranch, nicht `main`. Lass den PR für das Review offen, damit der Startpunkt für alle gleich bleibt.

```sh
git clone --branch workshop/spring-angular https://github.com/benjaminknauer/finanzuhu.git
cd finanzuhu
git switch -c uebung/dein-name-filter
```

## Spring Boot und Angular

Mit Docker und Compose v2 starten, ohne Java oder Node auf dem eigenen Rechner zu installieren:

```sh
cd spring-angular
docker compose --profile dev up
```

Der Dev-Modus ist für Angular Live Reload und Spring-Boot-Neustarts beim Speichern eingerichtet. Führe die Befehle auf deinem Rechner aus, nicht in der Workshop-Sandbox. Alternativen und Testbefehle stehen im [Java-Starter-README](spring-angular/README.md). Der vollständige Containerstart ist noch auf einem Teilnehmerrechner zu prüfen.

## Next.js

```sh
cd nextjs
npm ci
npm run dev
```

Die ursprünglichen OpenCode-Instructions und SDLC-Materialien liegen in [`nextjs/`](nextjs/README.md). Starte OpenCode für den Java-Workshop aus `spring-angular/`; dort gibt es absichtlich keine mitgelieferte `AGENTS.md` oder Agent-Konfiguration.

## Herkunft

Das Next.js-Projekt stammt aus [wideraHannes/finanzuhu](https://github.com/wideraHannes/finanzuhu). Der Java-/Angular-Port wurde separat neu implementiert. Herkunft der übernommenen Demodaten und Grafiken: [spring-angular/README.md](spring-angular/README.md#vorlage-und-weitergabe).
