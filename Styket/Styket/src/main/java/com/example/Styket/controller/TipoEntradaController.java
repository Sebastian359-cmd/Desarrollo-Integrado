package com.example.Styket.controller;

import com.example.Styket.entity.TipoEntrada;
import com.example.Styket.service.TipoEntradaService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tipos-entrada")
@CrossOrigin(origins = "http://localhost:4200")
public class TipoEntradaController {

    private final TipoEntradaService tipoEntradaService;

    public TipoEntradaController(TipoEntradaService tipoEntradaService) {
        this.tipoEntradaService = tipoEntradaService;
    }

    @GetMapping
    public List<TipoEntrada> listarTiposEntrada() {
        return tipoEntradaService.listarTiposEntrada();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TipoEntrada> buscarPorId(@PathVariable Long id) {
        TipoEntrada tipo = tipoEntradaService.buscarPorId(id);

        if (tipo == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(tipo);
    }

    @GetMapping("/zona/{zonaId}")
    public List<TipoEntrada> listarPorZona(@PathVariable Long zonaId) {
        return tipoEntradaService.listarPorZona(zonaId);
    }

    @PostMapping
    public ResponseEntity<?> guardarTipoEntrada(
            @RequestBody TipoEntrada tipoEntrada) {
        try {
            return ResponseEntity.ok(
                    tipoEntradaService.guardarTipoEntrada(tipoEntrada));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarTipoEntrada(
            @PathVariable Long id,
            @RequestBody TipoEntrada tipoEntrada) {
        try {
            TipoEntrada actualizada =
                    tipoEntradaService.actualizarTipoEntrada(id, tipoEntrada);

            if (actualizada == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(actualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarTipoEntrada(@PathVariable Long id) {
        if (!tipoEntradaService.eliminarTipoEntrada(id)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
