package com.example.Styket.controller;

import com.example.Styket.entity.Entrada;
import com.example.Styket.service.EntradaService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/entradas")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class EntradaController {

    private final EntradaService entradaService;

    public EntradaController(EntradaService entradaService) {
        this.entradaService = entradaService;
    }

    @GetMapping
    public ResponseEntity<List<Entrada>> listarEntradas() {
        return ResponseEntity.ok(entradaService.listarEntradas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Entrada> buscarPorId(@PathVariable Long id) {

        Entrada entrada = entradaService.buscarPorId(id);

        if (entrada == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(entrada);
    }

    @GetMapping("/detalle/{detalleCompraId}")
    public ResponseEntity<List<Entrada>> listarPorDetalle(
            @PathVariable Long detalleCompraId) {

        return ResponseEntity.ok(
            entradaService.listarPorDetalle(detalleCompraId));
    }

    @GetMapping("/codigo/{codigoQr}")
    public ResponseEntity<Entrada> buscarPorCodigoQr(
            @PathVariable String codigoQr) {

        Entrada entrada = entradaService.buscarPorCodigoQr(codigoQr);

        if (entrada == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(entrada);
    }

    @PostMapping("/emitir/{detalleCompraId}")
    public ResponseEntity<?> emitirEntradas(
            @PathVariable Long detalleCompraId) {

        try {
            List<Entrada> entradas =
                entradaService.emitirEntradas(detalleCompraId);

            return ResponseEntity.ok(entradas);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
