package com.example.Styket.controller;

import com.example.Styket.entity.Compra;
import com.example.Styket.service.CompraService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/compras")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class CompraController {

    private final CompraService compraService;

    public CompraController(CompraService compraService) {
        this.compraService = compraService;
    }

    @GetMapping
    public ResponseEntity<List<Compra>> listarCompras() {
        return ResponseEntity.ok(compraService.listarCompras());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Compra> buscarPorId(@PathVariable Long id) {
        Compra compra = compraService.buscarPorId(id);

        if (compra == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(compra);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Compra>> listarPorUsuario(
            @PathVariable Long usuarioId) {
        return ResponseEntity.ok(
            compraService.listarPorUsuario(usuarioId));
    }

    @PostMapping
    public ResponseEntity<?> guardarCompra(@RequestBody Compra compra) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                .body(compraService.guardarCompra(compra));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarCompra(
            @PathVariable Long id,
            @RequestBody Compra compra) {
        try {
            Compra actualizada = compraService.actualizarCompra(id, compra);

            if (actualizada == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(actualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarCompra(@PathVariable Long id) {
        if (!compraService.eliminarCompra(id)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
