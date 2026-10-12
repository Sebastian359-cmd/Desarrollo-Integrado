package com.example.Styket.service;

import com.example.Styket.entity.Evento;
import com.example.Styket.repository.EventoRepository;

import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    // Buscar eventos por tipo mediante JPQL
    public List<Evento> buscarPorTipo(String tipo) {
        return eventoRepository.buscarPorTipo(tipo);
    }

    // Crear evento
    @Transactional
    public Evento crearEvento(Evento evento) {
        return eventoRepository.save(evento);
    }

    // Actualizar evento
    @Transactional
    public Evento actualizarEvento(Long id, Evento eventoActualizado) {
        return eventoRepository.findById(id)
                .map(evento -> {
                    BeanUtils.copyProperties(
                            eventoActualizado,
                            evento,
                            "id");
                    return eventoRepository.save(evento);
                })
                .orElse(null);
    }

    // Eliminar evento
    @Transactional
    public boolean eliminarEvento(Long id) {
        if (eventoRepository.existsById(id)) {
            eventoRepository.deleteById(id);
            return true;
        }
        return false;
    }
}