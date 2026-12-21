package de.workshop.finanzuhu.ledger;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Locale;

@Service
public final class TransactionsService {
    private final LedgerRepository repository;

    /** Verwendet dieselbe Demodatenquelle wie die Cashflow-Übersicht. */
    public TransactionsService(LedgerRepository repository) { this.repository = repository; }

    public record Result(List<Transaction> items, int total, List<String> categories) {}

    /** Kombiniert die gesetzten Filter; Gesamtzahl und Kategorien bleiben ungefiltert. */
    public Result find(String q, String category, String type) {
        var query = q.toLowerCase(Locale.ROOT);
        var all = repository.read().transactions();
        var items = all.stream().filter(t ->
                (query.isEmpty() || t.description().toLowerCase(Locale.ROOT).contains(query)
                    || t.counterparty().toLowerCase(Locale.ROOT).contains(query))
                && (category.isEmpty() || category.equals(t.category()))
                && (type.isEmpty() || type.equals(t.type()))).toList();
        return new Result(items, all.size(), all.stream().map(Transaction::category).distinct().sorted().toList());
    }
}
