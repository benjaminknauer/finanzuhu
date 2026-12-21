package de.workshop.finanzuhu.cashflow;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/summary")
public final class CashflowController {
    private final CashflowService service;

    /** Bindet die Übersicht an den HTTP-Endpunkt. */
    public CashflowController(CashflowService service) { this.service = service; }

    /** Liefert Verlauf und Kennzahlen für Woche, Monat oder drei Monate. */
    @GetMapping
    public CashflowService.Summary summary(@RequestParam(defaultValue = "3m") String range) {
        return service.summarize(range);
    }
}
