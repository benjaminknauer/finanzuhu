package de.workshop.finanzuhu.ledger;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Comparator;

@Repository
public final class CsvLedgerRepository implements LedgerRepository {
    private final Ledger ledger;

    /** Lädt die mitgelieferten Ressourcen einmal beim Start. Es gibt keine Datenbank. */
    public CsvLedgerRepository(ObjectMapper mapper) throws IOException {
        try (var account = new ClassPathResource("data/account.json").getInputStream();
             var csv = new ClassPathResource("data/transactions.csv").getInputStream()) {
            var opening = mapper.readTree(account).get("openingBalance").decimalValue();
            var booked = new String(csv.readAllBytes(), StandardCharsets.UTF_8).lines().skip(1)
                    .filter(line -> !line.isBlank()).map(CsvLedgerRepository::parse)
                    .sorted(Comparator.comparing(Transaction::date)).toList();
            if (booked.isEmpty()) throw new IllegalStateException("Demo ledger is empty");
            ledger = new Ledger(opening, booked);
        }
    }

    /** Das feste Demoformat enthält keine Kommas oder Anführungszeichen in Feldern. */
    private static Transaction parse(String line) {
        var c = line.split(",", -1);
        if (c.length != 9) throw new IllegalArgumentException("Invalid demo transaction row");
        return new Transaction(c[0], LocalDate.parse(c[1]), new BigDecimal(c[2]), c[3], c[4],
                c[5], c[6], c[7], Boolean.parseBoolean(c[8]));
    }

    /** Gibt den beim Start geladenen Stand ohne erneutes Dateilesen zurück. */
    @Override public Ledger read() { return ledger; }
}
