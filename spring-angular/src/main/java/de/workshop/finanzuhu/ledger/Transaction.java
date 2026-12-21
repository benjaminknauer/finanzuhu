package de.workshop.finanzuhu.ledger;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Eine Kontobuchung. Ausgaben haben einen negativen Betrag. */
public record Transaction(String id, LocalDate date, BigDecimal amount, String description,
                          String counterparty, String category, String type, String method, boolean recurring) {}
