
package com.example.Styket.service;

import com.example.Styket.entity.EstadoEvento;
import com.example.Styket.entity.Evento;
import com.example.Styket.repository.EventoRepository;

import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

@Service
public class EventoService {

    private final EventoRepository eventoRepository;

    public EventoService(EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
    }

    // Obtener todos los eventos
    public List<Evento> listarEventos() {
        return eventoRepository.findAll();
    }

    // Obtener evento por ID
    public Optional<Evento> obtenerEventoPorId(Long id) {
        return eventoRepository.findById(id);
    }

    // Buscar eventos por tipo
    public List<Evento> buscarPorTipo(String tipo) {
        return eventoRepository.buscarPorTipo(tipo);
    }

    // Crear evento
    @Transactional
    public Evento crearEvento(Evento evento) {

        LocalDate hoy = LocalDate.now(ZoneId.of("America/Lima"));

        if (evento.getFechaFin() != null
                && evento.getFechaFin().isBefore(hoy)) {
            evento.setEstado(EstadoEvento.FINALIZADO);
        } else {
            evento.setEstado(EstadoEvento.PROGRAMADO);
        }

        return eventoRepository.save(evento);
    }

    // Actualizar evento
    @Transactional
    public Evento actualizarEvento(Long id, Evento eventoActualizado) {

        LocalDate hoy = LocalDate.now(ZoneId.of("America/Lima"));

        return eventoRepository.findById(id)
                .map(evento -> {

                    // Mantener el estado actual mientras se actualizan los datos
                    EstadoEvento estadoAnterior = evento.getEstado();

                    BeanUtils.copyProperties(
                            eventoActualizado,
                            evento,
                            "id",
                            "estado");

                    // No reactivar automáticamente un evento cancelado
                    if (estadoAnterior == EstadoEvento.CANCELADO) {
                        evento.setEstado(EstadoEvento.CANCELADO);

                    } else if (evento.getFechaFin() != null
                            && evento.getFechaFin().isBefore(hoy)) {

                        evento.setEstado(EstadoEvento.FINALIZADO);

                    } else {
                        evento.setEstado(EstadoEvento.PROGRAMADO);
                    }

                    return eventoRepository.save(evento);
                })
                .orElse(null);
    }

    // Eliminar evento
    @Transactional
    public boolean eliminarEvento(Long id) {

        Optional<Evento> eventoOptional = eventoRepository.findById(id);

        if (eventoOptional.isEmpty()) {
            return false;
        }

        Evento evento = eventoOptional.get();

        evento.setEstado(EstadoEvento.CANCELADO);

        eventoRepository.save(evento);

        return true;
    }
}
