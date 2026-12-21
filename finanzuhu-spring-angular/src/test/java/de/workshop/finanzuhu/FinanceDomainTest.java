package de.workshop.finanzuhu;

import de.workshop.finanzuhu.cashflow.CashflowService;
import de.workshop.finanzuhu.ledger.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class FinanceDomainTest {
    private LedgerRepository repo;

    /** Kleiner, kontrollierter Datensatz; nur die Datenquelle ist gemockt. */
    @BeforeEach void setUp() {
        repo = mock(LedgerRepository.class);
        when(repo.read()).thenReturn(new Ledger(new BigDecimal("1000.00"), List.of(
                tx("1", "2026-09-10", "-450.00", "Rent", "Home", "expense", true),
                tx("2", "2026-09-19", "-50.00", "Market", "Groceries", "expense", false),
                tx("3", "2026-09-25", "720.00", "Salary", "Salary", "income", true),
                tx("4", "2026-09-25", "-12.80", "Market", "Groceries", "expense", false)
        )));
    }

    /** Anfang und Ende der Woche sind inklusiv; der ältere Umsatz bleibt im Kontostand. */
    @Test void weekHasInclusiveBoundariesAndAccountBalance() {
        var summary = new CashflowService(repo).summarize("week");
        assertThat(summary.asOf()).isEqualTo(LocalDate.parse("2026-09-25"));
        assertThat(summary.income()).isEqualByComparingTo("720");
        assertThat(summary.expenses()).isEqualByComparingTo("62.80");
        assertThat(summary.net()).isEqualByComparingTo("657.20");
        assertThat(summary.balance()).isEqualByComparingTo("1207.20");
        assertThat(summary.freeToSpend()).isEqualByComparingTo("757.20");
        assertThat(summary.series()).hasSize(7);
        assertThat(summary.series().getLast().balance()).isEqualByComparingTo(summary.balance());
    }

    /** Filter schneiden per UND; Metadaten stammen weiter aus dem vollständigen Ledger. */
    @Test void searchAndCategoryAndTypeCompose() {
        var service = new TransactionsService(repo);
        assertThat(service.find("mArKeT", "Groceries", "expense").items())
                .extracting(Transaction::id).containsExactly("2","4");
        var empty = service.find("market", "Groceries", "income");
        assertThat(empty.items()).isEmpty();
        assertThat(empty.total()).isEqualTo(4);
        assertThat(empty.categories()).containsExactly("Groceries","Home","Salary");
    }

    /** Unbekannte API-Werte verwenden denselben Default wie das Original. */
    @Test void unknownRangeUsesThreeMonths() {
        assertThat(new CashflowService(repo).summarize("unknown").range()).isEqualTo("3m");
    }

    /** Erzeugt eine Buchung mit centgenauem Betrag. */
    private static Transaction tx(String id,String date,String amount,String text,String category,String type,boolean recurring) {
        return new Transaction(id,LocalDate.parse(date),new BigDecimal(amount),text,text,category,type,"transfer",recurring);
    }
}
