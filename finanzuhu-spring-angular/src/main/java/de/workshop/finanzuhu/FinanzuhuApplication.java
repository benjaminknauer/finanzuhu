package de.workshop.finanzuhu;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class FinanzuhuApplication {
    /** Startet HTTP-API und, im Workshop-Build, die Angular-Oberfläche. */
    public static void main(String[] args) {
        SpringApplication.run(FinanzuhuApplication.class, args);
    }
}
