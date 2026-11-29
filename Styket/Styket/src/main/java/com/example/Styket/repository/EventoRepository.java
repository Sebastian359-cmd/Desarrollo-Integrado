
package com.example.Styket.repository;

import com.example.Styket.entity.EstadoEvento;
import com.example.Styket.entity.Evento;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface EventoRepository extends JpaRepository<Evento, Long> {

    @Query("SELECT e FROM Evento e WHERE e.tipoEvento = :tipo")
    List<Evento> buscarPorTipo(@Param("tipo") String tipo);

    @Modifying
    @Transactional
    @Query("""
                UPDATE Evento e
                SET e.estado = :estadoFinalizado
                WHERE e.fechaFin < :hoy
                AND e.estado <> :estadoCancelado
            """)
    int actualizarEventosFinalizados(
            @Param("hoy") LocalDate hoy,
            @Param("estadoFinalizado") EstadoEvento estadoFinalizado,
            @Param("estadoCancelado") EstadoEvento estadoCancelado);
}
