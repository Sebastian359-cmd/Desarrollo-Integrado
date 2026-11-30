package com.example.Styket.controller;

import com.example.Styket.entity.Zona;
import com.example.Styket.service.ZonaService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/zonas")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class ZonaController {

    private final ZonaService zonaService;

    public ZonaController(ZonaService zonaService) {
        this.zonaService = zonaService;
    }

    @GetMapping
    public List<Zona> listarZonas() {
        return zonaService.listarZonas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Zona> buscarPorId(@PathVariable Long id) {
        Zona zona = zonaService.buscarPorId(id);

        if (zona == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(zona);
    }

    @GetMapping("/evento/{eventoId}")
    public List<Zona> listarPorEvento(@PathVariable Long eventoId) {
        return zonaService.listarPorEvento(eventoId);
    }

    @PostMapping
    public ResponseEntity<?> guardarZona(@RequestBody Zona zona) {
        try {
            return ResponseEntity.ok(zonaService.guardarZona(zona));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarZona(
            @PathVariable Long id,
            @RequestBody Zona zona) {
        try {
            Zona actualizada = zonaService.actualizarZona(id, zona);

            if (actualizada == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(actualizada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarZona(@PathVariable Long id) {
        if (!zonaService.eliminarZona(id)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
