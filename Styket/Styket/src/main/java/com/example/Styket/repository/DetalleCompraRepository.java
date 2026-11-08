package com.example.Styket.repository;

import com.example.Styket.entity.DetalleCompra;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface DetalleCompraRepository
        extends JpaRepository<DetalleCompra, Long> {

    List<DetalleCompra> findByCompra_Id(Long compraId);

    @Query("""
        SELECT COALESCE(SUM(d.cantidad), 0)
        FROM DetalleCompra d
        WHERE d.tipoEntrada.id = :tipoEntradaId
        AND d.compra.estado IN ('PENDIENTE', 'PAGADA')
        AND (:detalleId IS NULL OR d.id <> :detalleId)
        """)
    Long sumarCantidadComprometida(
            @Param("tipoEntradaId") Long tipoEntradaId,
            @Param("detalleId") Long detalleId);
}
