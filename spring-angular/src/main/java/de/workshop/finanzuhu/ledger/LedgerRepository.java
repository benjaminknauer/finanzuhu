package de.workshop.finanzuhu.ledger;

public interface LedgerRepository {
    /** Liefert das Demokonto samt aufsteigend sortierten Buchungen. */
    Ledger read();
}
