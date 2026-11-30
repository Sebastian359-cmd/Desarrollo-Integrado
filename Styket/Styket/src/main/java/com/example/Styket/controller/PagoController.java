package com.example.Styket.controller;

import com.example.Styket.entity.Pago;
import com.example.Styket.service.PagoService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pagos")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class PagoController {

    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @GetMapping
    public ResponseEntity<List<Pago>> listarPagos() {
        return ResponseEntity.ok(pagoService.listarPagos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pago> buscarPorId(@PathVariable Long id) {

        Pago pago = pagoService.buscarPorId(id);

        if (pago == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(pago);
    }

    @GetMapping("/compra/{compraId}")
    public ResponseEntity<List<Pago>> listarPorCompra(
            @PathVariable Long compraId) {

        return ResponseEntity.ok(
            pagoService.listarPorCompra(compraId));
    }

    @PostMapping
    public ResponseEntity<?> registrarPago(@RequestBody Pago pago) {

        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                .body(pagoService.registrarPago(pago));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/confirmar")
    public ResponseEntity<?> confirmarPago(@PathVariable Long id) {

        try {
            Pago pago = pagoService.confirmarPago(id);

            if (pago == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(pago);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/rechazar")
    public ResponseEntity<?> rechazarPago(@PathVariable Long id) {

        try {
            Pago pago = pagoService.rechazarPago(id);

            if (pago == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(pago);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
