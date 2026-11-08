package com.example.Styket.service;

import com.example.Styket.entity.Evento;
import com.example.Styket.entity.Zona;
import com.example.Styket.repository.EventoRepository;
import com.example.Styket.repository.ZonaRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ZonaService {

    private final ZonaRepository zonaRepository;
    private final EventoRepository eventoRepository;

    public ZonaService(ZonaRepository zonaRepository,
                       EventoRepository eventoRepository) {
        this.zonaRepository = zonaRepository;
        this.eventoRepository = eventoRepository;
    }

    public List<Zona> listarZonas() {
        return zonaRepository.findAll();
    }

    public Zona buscarPorId(Long id) {
        return zonaRepository.findById(id).orElse(null);
    }

    public List<Zona> listarPorEvento(Long eventoId) {
        return zonaRepository.findByEvento_Id(eventoId);
    }

    public Zona guardarZona(Zona zona) {
        if (zona.getEvento() == null || zona.getEvento().getId() == null) {
            throw new IllegalArgumentException("Debe indicar un evento válido");
        }

        Evento evento = eventoRepository.findById(zona.getEvento().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "El evento indicado no existe"));

        zona.setEvento(evento);

        return zonaRepository.save(zona);
    }

    public Zona actualizarZona(Long id, Zona datos) {
        Zona zonaExistente = zonaRepository.findById(id).orElse(null);

        if (zonaExistente == null) {
            return null;
        }

        if (datos.getEvento() == null || datos.getEvento().getId() == null) {
            throw new IllegalArgumentException("Debe indicar un evento válido");
        }

        Evento evento = eventoRepository.findById(datos.getEvento().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "El evento indicado no existe"));

        zonaExistente.setNombre(datos.getNombre());
        zonaExistente.setCapacidad(datos.getCapacidad());
        zonaExistente.setDescripcion(datos.getDescripcion());
        zonaExistente.setEvento(evento);

        return zonaRepository.save(zonaExistente);
    }

    public boolean eliminarZona(Long id) {
        if (!zonaRepository.existsById(id)) {
            return false;
        }

        zonaRepository.deleteById(id);
        return true;
    }
}
