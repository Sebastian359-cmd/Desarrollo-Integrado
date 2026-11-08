package com.example.Styket.repository;

import com.example.Styket.entity.TipoEntrada;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TipoEntradaRepository extends JpaRepository<TipoEntrada, Long> {

    List<TipoEntrada> findByZona_Id(Long zonaId);
}
