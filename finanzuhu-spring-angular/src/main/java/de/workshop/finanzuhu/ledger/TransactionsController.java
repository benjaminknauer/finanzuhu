package de.workshop.finanzuhu.ledger;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
public final class TransactionsController {
    private final TransactionsService service;

    /** Bindet die Buchungssuche an den HTTP-Endpunkt. */
    public TransactionsController(TransactionsService service) { this.service = service; }

    /** Listet Buchungen mit optionaler Textsuche, Kategorie und Buchungsart. */
    @GetMapping
    public TransactionsService.Result list(@RequestParam(defaultValue = "") String q,
                                           @RequestParam(defaultValue = "") String category,
                                           @RequestParam(defaultValue = "") String type) {
        return service.find(q, category, type);
    }
}
