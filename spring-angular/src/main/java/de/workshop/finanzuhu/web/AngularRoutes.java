package de.workshop.finanzuhu.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public final class AngularRoutes {
    /** Ein direkter Aufruf der Buchungsansicht startet die Single-Page-App. */
    @GetMapping("/transactions")
    public String transactions() { return "forward:/index.html"; }
}
