
package com.example.Styket.controller;

import com.example.Styket.entity.TipoEntrada;
import com.example.Styket.service.TipoEntradaService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tipos-entrada")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class TipoEntradaController {

    private final TipoEntradaService tipoEntradaService;

    public TipoEntradaController(TipoEntradaService tipoEntradaService) {
        this.tipoEntradaService = tipoEntradaService;
    }

    @GetMapping
    public ResponseEntity<List<TipoEntrada>> listarTodos() {
        return ResponseEntity.ok(tipoEntradaService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TipoEntrada> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(tipoEntradaService.buscarPorId(id));
    }

    @GetMapping("/zona/{zonaId}")
    public ResponseEntity<List<TipoEntrada>> listarPorZona(
            @PathVariable Long zonaId) {
        return ResponseEntity.ok(
                tipoEntradaService.listarPorZona(zonaId));
    }

    @GetMapping("/etapa/{etapa}")
    public ResponseEntity<List<TipoEntrada>> listarPorEtapa(
            @PathVariable String etapa) {
        return ResponseEntity.ok(
                tipoEntradaService.listarPorEtapa(etapa));
    }

    @PostMapping
    public ResponseEntity<TipoEntrada> guardar(
            @RequestBody TipoEntrada tipoEntrada) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tipoEntradaService.guardar(tipoEntrada));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TipoEntrada> actualizar(
            @PathVariable Long id,
            @RequestBody TipoEntrada tipoEntrada) {
        return ResponseEntity.ok(
                tipoEntradaService.actualizar(id, tipoEntrada));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        tipoEntradaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
