
package com.example.Styket.repository;

import com.example.Styket.entity.TipoEntrada;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TipoEntradaRepository extends JpaRepository<TipoEntrada, Long> {

    List<TipoEntrada> findByZona_Id(Long zonaId);

    List<TipoEntrada> findByEtapa(String etapa);

    List<TipoEntrada> findByZona_IdAndEstado(Long zonaId, String estado);
}
