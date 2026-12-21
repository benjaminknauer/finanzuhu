package de.workshop.finanzuhu;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.AfterAll;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.test.util.TestPropertyValues;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.assertj.core.api.Assertions.assertThat;

class FinanceHttpTest {
    private static ConfigurableApplicationContext context;
    private static int port;

    /** Startet den echten Spring-Boot-Kontext ohne die JUnit-6-Extension von Boot 4.2. */
    @BeforeAll static void start() {
        var application = new SpringApplication(FinanzuhuApplication.class);
        application.addInitializers(ctx -> TestPropertyValues.of("server.port=0", "spring.main.banner-mode=off").applyTo(ctx));
        context = application.run();
        port = ((WebServerApplicationContext) context).getWebServer().getPort();
    }

    /** Gibt den eingebetteten Server nach den Tests wieder frei. */
    @AfterAll static void stop() { if (context != null) context.close(); }

    /** Prüft die echte HTTP-Route mit dem mitgelieferten CSV-Bestand. */
    @Test void readsLedgerOverHttp() throws Exception {
        var ledger = get("/api/transactions");
        assertThat(ledger.path("total").asInt()).isEqualTo(131);
        assertThat(ledger.path("items").size()).isEqualTo(131);
        var filtered = get("/api/transactions?q=netflix&category=Subscriptions&type=expense");
        assertThat(filtered.path("items").size()).isEqualTo(3);
        assertThat(filtered.path("total").asInt()).isEqualTo(131);
    }

    /** Monatssummen und Referenzdatum bleiben über alle Rechner hinweg gleich. */
    @Test void matchesOriginalMonthTotals() throws Exception {
        var summary = get("/api/summary?range=month");
        assertThat(summary.path("asOf").asText()).isEqualTo("2026-09-25");
        assertThat(summary.path("balance").decimalValue()).isEqualByComparingTo("7846.85");
        assertThat(summary.path("freeToSpend").decimalValue()).isEqualByComparingTo("6446.19");
        assertThat(summary.path("net").decimalValue()).isEqualByComparingTo("624.41");
    }

    /** Ruft den zufällig gebundenen Testserver über den normalen HTTP-Einstieg auf. */
    private JsonNode get(String path) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).GET().build();
        var result = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(result.statusCode()).isEqualTo(200);
        return new JsonMapper().readTree(result.body());
    }
}
