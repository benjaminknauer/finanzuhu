package de.workshop.finanzuhu.ledger;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Unveränderlicher Stand eines einzelnen Demokontos. */
public record Ledger(BigDecimal openingBalance, List<Transaction> transactions) {
    /** Hält die Eingabedaten unabhängig vom Aufrufer unveränderlich. */
    public Ledger {
        transactions = List.copyOf(transactions);
    }

    /** Die Demo bleibt beim Datum der letzten Buchung stehen, nicht bei der Systemuhr. */
    public LocalDate asOf() {
        return transactions.getLast().date();
    }
}
