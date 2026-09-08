package com.example.Styket.controller;

import com.example.Styket.entity.Evento;
import com.example.Styket.service.EventoService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/eventos")
@CrossOrigin(origins = "http://localhost:4200")
public class EventoController {

    private final EventoService eventoService;


    public EventoController(EventoService eventoService) {
        this.eventoService = eventoService;
    }


    // GET - Todos los eventos
    @GetMapping
    public List<Evento> listarEventos() {

        return eventoService.listarEventos();
    }


    // GET - Evento por ID
    @GetMapping("/{id}")
    public ResponseEntity<Evento> obtenerEvento(@PathVariable Long id) {

        return eventoService.obtenerEventoPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    // POST - Crear evento
    @PostMapping
    public ResponseEntity<Evento> crearEvento(
            @RequestBody Evento evento) {

        Evento nuevoEvento = eventoService.crearEvento(evento);

        return ResponseEntity.ok(nuevoEvento);
    }


    // PUT - Actualizar evento
    @PutMapping("/{id}")
    public ResponseEntity<Evento> actualizarEvento(
            @PathVariable Long id,
            @RequestBody Evento evento) {

        Evento eventoActualizado =
                eventoService.actualizarEvento(id, evento);

        if (eventoActualizado == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(eventoActualizado);
    }


    // DELETE - Eliminar evento
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarEvento(
            @PathVariable Long id) {

        boolean eliminado = eventoService.eliminarEvento(id);

        if (!eliminado) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}