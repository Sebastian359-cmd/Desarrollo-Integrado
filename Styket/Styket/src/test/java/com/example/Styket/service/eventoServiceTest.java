/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Styket.service;

/**
 *
 * @author USER
 */
import com.example.Styket.entity.Evento;
import com.example.Styket.repository.EventoRepository;
import com.example.Styket.service.EventoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class eventoServiceTest {

    @Mock
    private EventoRepository eventoRepository;

    @InjectMocks
    private EventoService eventoService;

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

    // ==========================================
    // TEST 1: LISTAR EVENTOS
    // ==========================================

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

        when(eventoRepository.findAll()).thenReturn(eventos);

        List<Evento> resultado = eventoService.listarEventos();

        assertNotNull(resultado);
        assertEquals(2, resultado.size());

        assertEquals(
                "Concierto STYKET",
                resultado.get(0).getNombreEvento()
        );

        assertEquals(
                "Festival STYKET",
                resultado.get(1).getNombreEvento()
        );

        verify(eventoRepository, times(1)).findAll();

        System.out.println("✓ Prueba listarEventos Service: CORRECTA");
    }

    // ==========================================
    // TEST 2: OBTENER EVENTO EXISTENTE
    // ==========================================

    @Test
    void obtenerEventoPorId_debeRetornarEventoCuandoExiste() {

        Long id = 1L;

        when(eventoRepository.findById(id))
                .thenReturn(Optional.of(evento));

        Optional<Evento> resultado =
                eventoService.obtenerEventoPorId(id);

        assertTrue(resultado.isPresent());

        assertEquals(
                1L,
                resultado.get().getId()
        );

        assertEquals(
                "Concierto STYKET",
                resultado.get().getNombreEvento()
        );

        verify(eventoRepository, times(1))
                .findById(id);

        System.out.println(
                "✓ Prueba obtenerEvento existente Service: CORRECTA"
        );
    }

    // ==========================================
    // TEST 3: OBTENER EVENTO INEXISTENTE
    // ==========================================

    @Test
    void obtenerEventoPorId_debeRetornarVacioCuandoNoExiste() {

        Long id = 999L;

        when(eventoRepository.findById(id))
                .thenReturn(Optional.empty());

        Optional<Evento> resultado =
                eventoService.obtenerEventoPorId(id);

        assertFalse(resultado.isPresent());

        verify(eventoRepository, times(1))
                .findById(id);

        System.out.println(
                "✓ Prueba obtenerEvento inexistente Service: CORRECTA"
        );
    }

    // ==========================================
    // TEST 4: CREAR EVENTO
    // ==========================================

    @Test
    void crearEvento_debeGuardarYRetornarEvento() {

        when(eventoRepository.save(evento))
                .thenReturn(evento);

        Evento resultado =
                eventoService.crearEvento(evento);

        assertNotNull(resultado);

        assertEquals(
                1L,
                resultado.getId()
        );

        assertEquals(
                "Concierto STYKET",
                resultado.getNombreEvento()
        );

        assertEquals(
                "Lima",
                resultado.getLugar()
        );

        assertEquals(
                500,
                resultado.getAforo()
        );

        verify(eventoRepository, times(1))
                .save(evento);

        System.out.println(
                "✓ Prueba crearEvento Service: CORRECTA"
        );
    }

    // ==========================================
    // TEST 5: ACTUALIZAR EVENTO EXISTENTE
    // ==========================================

    @Test
    void actualizarEvento_debeActualizarCuandoExiste() {

        Long id = 1L;

        Evento eventoActualizado = new Evento();

        eventoActualizado.setId(1L);
        eventoActualizado.setNombreEvento(
                "Concierto STYKET Actualizado"
        );
        eventoActualizado.setFechaInicio(
                LocalDate.of(2026, 12, 10)
        );
        eventoActualizado.setFechaFin(
                LocalDate.of(2026, 12, 10)
        );
        eventoActualizado.setLugar("Arequipa");
        eventoActualizado.setTipoEvento("Concierto");
        eventoActualizado.setAforo(800);
        eventoActualizado.setImagen("concierto-nuevo.jpg");
        eventoActualizado.setDescripcion(
                "Concierto actualizado"
        );

        when(eventoRepository.findById(id))
                .thenReturn(Optional.of(evento));

        when(eventoRepository.save(any(Evento.class)))
                .thenReturn(evento);

        Evento resultado =
                eventoService.actualizarEvento(
                        id,
                        eventoActualizado
                );

        assertNotNull(resultado);

        assertEquals(
                "Concierto STYKET Actualizado",
                resultado.getNombreEvento()
        );

        assertEquals(
                "Arequipa",
                resultado.getLugar()
        );

        assertEquals(
                800,
                resultado.getAforo()
        );

        verify(eventoRepository, times(1))
                .findById(id);

        verify(eventoRepository, times(1))
                .save(evento);

        System.out.println(
                "✓ Prueba actualizarEvento existente Service: CORRECTA"
        );
    }

    // ==========================================
    // TEST 6: ACTUALIZAR EVENTO INEXISTENTE
    // ==========================================

    @Test
    void actualizarEvento_debeRetornarNullCuandoNoExiste() {

        Long id = 999L;

        when(eventoRepository.findById(id))
                .thenReturn(Optional.empty());

        Evento resultado =
                eventoService.actualizarEvento(
                        id,
                        evento
                );

        assertNull(resultado);

        verify(eventoRepository, times(1))
                .findById(id);

        verify(eventoRepository, never())
                .save(any(Evento.class));

        System.out.println(
                "✓ Prueba actualizarEvento inexistente Service: CORRECTA"
        );
    }

    // ==========================================
    // TEST 7: ELIMINAR EVENTO EXISTENTE
    // ==========================================

    @Test
    void eliminarEvento_debeEliminarCuandoExiste() {

        Long id = 1L;

        when(eventoRepository.existsById(id))
                .thenReturn(true);

        boolean resultado =
                eventoService.eliminarEvento(id);

        assertTrue(resultado);

        verify(eventoRepository, times(1))
                .existsById(id);

        verify(eventoRepository, times(1))
                .deleteById(id);

        System.out.println(
                "✓ Prueba eliminarEvento existente Service: CORRECTA"
        );
    }

    // ==========================================
    // TEST 8: ELIMINAR EVENTO INEXISTENTE
    // ==========================================

    @Test
    void eliminarEvento_debeRetornarFalseCuandoNoExiste() {

        Long id = 999L;

        when(eventoRepository.existsById(id))
                .thenReturn(false);

        boolean resultado =
                eventoService.eliminarEvento(id);

        assertFalse(resultado);

        verify(eventoRepository, times(1))
                .existsById(id);

        verify(eventoRepository, never())
                .deleteById(id);

        System.out.println(
                "✓ Prueba eliminarEvento inexistente Service: CORRECTA"
        );
    }
}