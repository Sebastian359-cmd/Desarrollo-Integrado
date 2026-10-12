package com.example.Styket.repository;

import com.example.Styket.entity.Evento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventoRepository extends JpaRepository<Evento, Long> {

    @Query("SELECT e FROM Evento e WHERE e.tipoEvento = :tipo")
    List<Evento> buscarPorTipo(@Param("tipo") String tipo);
}