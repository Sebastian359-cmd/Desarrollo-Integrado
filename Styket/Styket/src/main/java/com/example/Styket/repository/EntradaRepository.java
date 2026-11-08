package com.example.Styket.repository;

import com.example.Styket.entity.Entrada;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EntradaRepository extends JpaRepository<Entrada, Long> {

    List<Entrada> findByDetalleCompra_Id(Long detalleCompraId);

    Optional<Entrada> findByCodigoQr(String codigoQr);

    boolean existsByCodigoQr(String codigoQr);
}
