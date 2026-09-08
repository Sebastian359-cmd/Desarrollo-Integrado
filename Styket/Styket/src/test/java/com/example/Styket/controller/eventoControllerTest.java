package com.example.Styket.controller;

import com.example.Styket.entity.Evento;
import com.example.Styket.service.EventoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class eventoControllerTest {

    @Mock
    private EventoService eventoService;

    @InjectMocks
    private EventoController eventoController;

    private Evento evento;

    @BeforeEach
    void setUp() {

        evento = new Evento();

        evento.setId(1L);
        evento.setNombreEvento("Concierto STYKET");
        evento.setFechaInicio(LocalDate.of(2026, 10, 15));
        evento.setFechaFin(LocalDate.of(2026, 10, 15));
        evento.setLugar("Lima");
        evento.setTipoEvento("Concierto");
        evento.setAforo(500);
        evento.setImagen("concierto.jpg");
        evento.setDescripcion("Concierto de prueba para STYKET");
    }

    // =========================================================
    // PRUEBA 1: LISTAR TODOS LOS EVENTOS
    // =========================================================

    @Test
    void listarEventos_debeRetornarListaDeEventos() {

        Evento evento2 = new Evento();

        evento2.setId(2L);
        evento2.setNombreEvento("Festival STYKET");
        evento2.setFechaInicio(LocalDate.of(2026, 11, 20));
        evento2.setFechaFin(LocalDate.of(2026, 11, 20));
        evento2.setLugar("Lima");
        evento2.setTipoEvento("Festival");
        evento2.setAforo(1000);
        evento2.setImagen("festival.jpg");
        evento2.setDescripcion("Festival de prueba");

        List<Evento> eventos = Arrays.asList(evento, evento2);

        when(eventoService.listarEventos()).thenReturn(eventos);

        List<Evento> resultado = eventoController.listarEventos();

        assertNotNull(resultado);
        assertEquals(2, resultado.size());
        assertEquals("Concierto STYKET",
                resultado.get(0).getNombreEvento());
        assertEquals("Festival STYKET",
                resultado.get(1).getNombreEvento());

        verify(eventoService, times(1)).listarEventos();

        System.out.println("✓ Prueba listarEventos: CORRECTA");
    }

    // =========================================================
    // PRUEBA 2: OBTENER EVENTO EXISTENTE
    // =========================================================

    @Test
    void obtenerEvento_debeRetornarEventoCuandoExiste() {

        Long id = 1L;

        when(eventoService.obtenerEventoPorId(id))
                .thenReturn(Optional.of(evento));

        ResponseEntity<Evento> respuesta =
                eventoController.obtenerEvento(id);

        assertNotNull(respuesta);
        assertEquals(200, respuesta.getStatusCode().value());
        assertNotNull(respuesta.getBody());

        assertEquals(1L, respuesta.getBody().getId());
        assertEquals("Concierto STYKET",
                respuesta.getBody().getNombreEvento());

        verify(eventoService, times(1))
                .obtenerEventoPorId(id);

        System.out.println("✓ Prueba obtenerEvento existente: CORRECTA");
    }

    // =========================================================
    // PRUEBA 3: OBTENER EVENTO INEXISTENTE
    // =========================================================

    @Test
    void obtenerEvento_debeRetornar404CuandoNoExiste() {

        Long id = 999L;

        when(eventoService.obtenerEventoPorId(id))
                .thenReturn(Optional.empty());

        ResponseEntity<Evento> respuesta =
                eventoController.obtenerEvento(id);

        assertNotNull(respuesta);
        assertEquals(404, respuesta.getStatusCode().value());
        assertNull(respuesta.getBody());

        verify(eventoService, times(1))
                .obtenerEventoPorId(id);

        System.out.println("✓ Prueba obtenerEvento inexistente: CORRECTA");
    }

    // =========================================================
    // PRUEBA 4: CREAR EVENTO
    // =========================================================

    @Test
    void crearEvento_debeRetornarEventoCreado() {

        when(eventoService.crearEvento(evento))
                .thenReturn(evento);

        ResponseEntity<Evento> respuesta =
                eventoController.crearEvento(evento);

        assertNotNull(respuesta);
        assertEquals(200, respuesta.getStatusCode().value());
        assertNotNull(respuesta.getBody());

        assertEquals(1L, respuesta.getBody().getId());
        assertEquals("Concierto STYKET",
                respuesta.getBody().getNombreEvento());
        assertEquals("Lima",
                respuesta.getBody().getLugar());
        assertEquals("Concierto",
                respuesta.getBody().getTipoEvento());
        assertEquals(500,
                respuesta.getBody().getAforo());

        verify(eventoService, times(1))
                .crearEvento(evento);

        System.out.println("✓ Prueba crearEvento: CORRECTA");
    }

    // =========================================================
    // PRUEBA 5: ACTUALIZAR EVENTO EXISTENTE
    // =========================================================

    @Test
    void actualizarEvento_debeRetornarEventoActualizado() {

        Long id = 1L;

        Evento eventoActualizado = new Evento();

        eventoActualizado.setId(1L);
        eventoActualizado.setNombreEvento("Concierto STYKET Actualizado");
        eventoActualizado.setFechaInicio(
                LocalDate.of(2026, 12, 10));
        eventoActualizado.setFechaFin(
                LocalDate.of(2026, 12, 10));
        eventoActualizado.setLugar("Arequipa");
        eventoActualizado.setTipoEvento("Concierto");
        eventoActualizado.setAforo(800);
        eventoActualizado.setImagen("concierto-nuevo.jpg");
        eventoActualizado.setDescripcion(
                "Concierto actualizado");

        when(eventoService.actualizarEvento(id, eventoActualizado))
                .thenReturn(eventoActualizado);

        ResponseEntity<Evento> respuesta =
                eventoController.actualizarEvento(
                        id,
                        eventoActualizado
                );

        assertNotNull(respuesta);
        assertEquals(200, respuesta.getStatusCode().value());
        assertNotNull(respuesta.getBody());

        assertEquals(1L, respuesta.getBody().getId());
        assertEquals(
                "Concierto STYKET Actualizado",
                respuesta.getBody().getNombreEvento()
        );
        assertEquals(
                "Arequipa",
                respuesta.getBody().getLugar()
        );
        assertEquals(
                800,
                respuesta.getBody().getAforo()
        );

        verify(eventoService, times(1))
                .actualizarEvento(id, eventoActualizado);

        System.out.println(
                "✓ Prueba actualizarEvento existente: CORRECTA"
        );
    }

    // =========================================================
    // PRUEBA 6: ACTUALIZAR EVENTO INEXISTENTE
    // =========================================================

    @Test
    void actualizarEvento_debeRetornar404CuandoNoExiste() {

        Long id = 999L;

        when(eventoService.actualizarEvento(id, evento))
                .thenReturn(null);

        ResponseEntity<Evento> respuesta =
                eventoController.actualizarEvento(id, evento);

        assertNotNull(respuesta);
        assertEquals(404, respuesta.getStatusCode().value());
        assertNull(respuesta.getBody());

        verify(eventoService, times(1))
                .actualizarEvento(id, evento);

        System.out.println(
                "✓ Prueba actualizarEvento inexistente: CORRECTA"
        );
    }

    // =========================================================
    // PRUEBA 7: ELIMINAR EVENTO EXISTENTE
    // =========================================================

    @Test
    void eliminarEvento_debeRetornar204CuandoSeElimina() {

        Long id = 1L;

        when(eventoService.eliminarEvento(id))
                .thenReturn(true);

        ResponseEntity<Void> respuesta =
                eventoController.eliminarEvento(id);

        assertNotNull(respuesta);
        assertEquals(204, respuesta.getStatusCode().value());
        assertNull(respuesta.getBody());

        verify(eventoService, times(1))
                .eliminarEvento(id);

        System.out.println(
                "✓ Prueba eliminarEvento existente: CORRECTA"
        );
    }

    // =========================================================
    // PRUEBA 8: ELIMINAR EVENTO INEXISTENTE
    // =========================================================

    @Test
    void eliminarEvento_debeRetornar404CuandoNoExiste() {

        Long id = 999L;

        when(eventoService.eliminarEvento(id))
                .thenReturn(false);

        ResponseEntity<Void> respuesta =
                eventoController.eliminarEvento(id);

        assertNotNull(respuesta);
        assertEquals(404, respuesta.getStatusCode().value());
        assertNull(respuesta.getBody());

        verify(eventoService, times(1))
                .eliminarEvento(id);

        System.out.println(
                "✓ Prueba eliminarEvento inexistente: CORRECTA"
        );
    }
}