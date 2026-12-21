package de.workshop.finanzuhu.cashflow;

import de.workshop.finanzuhu.ledger.LedgerRepository;
import de.workshop.finanzuhu.ledger.Transaction;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.time.LocalDate;
import java.util.*;

import static java.math.BigDecimal.ZERO;

@Service
public final class CashflowService {
    private final LedgerRepository repository;

    public record Point(LocalDate date, BigDecimal income, BigDecimal expenses, BigDecimal balance) {}
    public record Category(String category, BigDecimal total, BigDecimal share) {}
    public record Summary(BigDecimal balance, BigDecimal freeToSpend, LocalDate asOf, String range,
                          BigDecimal income, BigDecimal expenses, BigDecimal net,
                          List<Point> series, List<Category> categories) {}

    /** Verwendet den festen Kontostand aus dem Workshop-Datensatz. */
    public CashflowService(LedgerRepository repository) { this.repository = repository; }

    /** Berechnet Konto, Zeitraumkennzahlen und den Verlauf ohne Zugriff auf die Uhr. */
    public Summary summarize(String requestedRange) {
        var range = switch (requestedRange) { case "week", "month", "3m" -> requestedRange; default -> "3m"; };
        var ledger = repository.read();
        var all = ledger.transactions();
        var end = ledger.asOf();
        var start = startDate(range, end);
        var selected = between(all, start, end);
        var income = sum(selected.stream().filter(t -> t.amount().signum() >= 0).toList());
        var expenses = sum(selected.stream().filter(t -> t.amount().signum() < 0).toList()).negate();
        var balance = ledger.openingBalance().add(sum(all));
        var contracts = new LinkedHashMap<List<String>, BigDecimal>();
        for (var t : all) {
            if (t.recurring() && t.amount().signum() < 0)
                contracts.put(List.of(t.counterparty(), t.category()), t.amount());
        }
        var available = balance.add(contracts.values().stream().reduce(ZERO, BigDecimal::add));
        var totals = new LinkedHashMap<String, BigDecimal>();
        for (var t : selected) {
            if (t.amount().signum() < 0) totals.merge(t.category(), t.amount().negate(), BigDecimal::add);
        }
        var categories = totals.entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .map(e -> new Category(e.getKey(), e.getValue(), e.getValue().divide(expenses, MathContext.DECIMAL128)))
                .toList();
        var points = new ArrayList<Point>();
        var running = ledger.openingBalance().add(sum(all.stream().filter(t -> t.date().isBefore(start)).toList()));
        var bucketDays = range.equals("3m") ? 7 : 1;
        for (var date = start; !date.isAfter(end); date = date.plusDays(bucketDays)) {
            var bucket = between(all, date, date.plusDays(bucketDays - 1));
            var in = sum(bucket.stream().filter(t -> t.amount().signum() >= 0).toList());
            var out = sum(bucket.stream().filter(t -> t.amount().signum() < 0).toList()).negate();
            running = running.add(in).subtract(out);
            points.add(new Point(date, in, out, running));
        }
        return new Summary(balance, available, end, range, income, expenses, income.subtract(expenses), points, categories);
    }

    /** Erster inklusiver Tag; Monatsüberlauf bleibt kompatibel zum JavaScript-Original. */
    static LocalDate startDate(String range, LocalDate end) {
        if (range.equals("week")) return end.minusDays(6);
        var months = range.equals("month") ? 1 : 3;
        return end.withDayOfMonth(1).minusMonths(months).plusDays(end.getDayOfMonth());
    }

    /** Buchungen zwischen zwei inklusiven Stichtagen. */
    private static List<Transaction> between(List<Transaction> all, LocalDate start, LocalDate end) {
        return all.stream().filter(t -> !t.date().isBefore(start) && !t.date().isAfter(end)).toList();
    }

    /** Addiert Buchungen mit Vorzeichen und ohne Gleitkommarundung. */
    private static BigDecimal sum(List<Transaction> all) {
        return all.stream().map(Transaction::amount).reduce(ZERO, BigDecimal::add);
    }
}
