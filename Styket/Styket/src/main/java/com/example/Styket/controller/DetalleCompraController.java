package com.example.Styket.controller;

import com.example.Styket.entity.DetalleCompra;
import com.example.Styket.service.DetalleCompraService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/detalles-compra")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class DetalleCompraController {

    private final DetalleCompraService detalleCompraService;

    public DetalleCompraController(
            DetalleCompraService detalleCompraService) {
        this.detalleCompraService = detalleCompraService;
    }

    @GetMapping
    public ResponseEntity<List<DetalleCompra>> listarDetalles() {
        return ResponseEntity.ok(
            detalleCompraService.listarDetalles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DetalleCompra> buscarPorId(
            @PathVariable Long id) {

        DetalleCompra detalle = detalleCompraService.buscarPorId(id);

        if (detalle == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(detalle);
    }

    @GetMapping("/compra/{compraId}")
    public ResponseEntity<List<DetalleCompra>> listarPorCompra(
            @PathVariable Long compraId) {

        return ResponseEntity.ok(
            detalleCompraService.listarPorCompra(compraId));
    }

    @PostMapping
    public ResponseEntity<?> guardarDetalle(
            @RequestBody DetalleCompra detalle) {

        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                .body(detalleCompraService.guardarDetalle(detalle));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarDetalle(
            @PathVariable Long id,
            @RequestBody DetalleCompra detalle) {

        try {
            DetalleCompra actualizado =
                detalleCompraService.actualizarDetalle(id, detalle);

            if (actualizado == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(actualizado);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarDetalle(
            @PathVariable Long id) {

        try {
            if (!detalleCompraService.eliminarDetalle(id)) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.noContent().build();

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
