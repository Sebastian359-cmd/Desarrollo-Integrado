
package com.example.Styket.service;

import com.example.Styket.entity.EstadoEvento;
import com.example.Styket.repository.EventoRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneId;

@Component
public class EventoEstadoScheduler {

    private final EventoRepository eventoRepository;

    public EventoEstadoScheduler(EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
    }

    // Ejecutar todos los días a medianoche, hora de Perú
    @Scheduled(cron = "0 0 0 * * *", zone = "America/Lima")
    public void actualizarEstados() {

        LocalDate hoy = LocalDate.now(ZoneId.of("America/Lima"));

        int actualizados = eventoRepository.actualizarEventosFinalizados(
                hoy,
                EstadoEvento.FINALIZADO,
                EstadoEvento.CANCELADO
        );

        System.out.println(
                "Eventos marcados como finalizados: " + actualizados
        );
    }
}
