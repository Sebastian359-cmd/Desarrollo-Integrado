package com.example.Styket.service;

import com.example.Styket.entity.Compra;
import com.example.Styket.entity.DetalleCompra;
import com.example.Styket.entity.TipoEntrada;
import com.example.Styket.repository.CompraRepository;
import com.example.Styket.repository.DetalleCompraRepository;
import com.example.Styket.repository.TipoEntradaRepository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DetalleCompraService {

    private final DetalleCompraRepository detalleRepository;
    private final CompraRepository compraRepository;
    private final TipoEntradaRepository tipoEntradaRepository;

    public DetalleCompraService(
            DetalleCompraRepository detalleRepository,
            CompraRepository compraRepository,
            TipoEntradaRepository tipoEntradaRepository) {

        this.detalleRepository = detalleRepository;
        this.compraRepository = compraRepository;
        this.tipoEntradaRepository = tipoEntradaRepository;
    }

    public List<DetalleCompra> listarDetalles() {
        return detalleRepository.findAll();
    }

    public DetalleCompra buscarPorId(Long id) {
        return detalleRepository.findById(id).orElse(null);
    }

    public List<DetalleCompra> listarPorCompra(Long compraId) {
        return detalleRepository.findByCompra_Id(compraId);
    }

    @Transactional
    public DetalleCompra guardarDetalle(DetalleCompra detalle) {

        if (detalle.getCompra() == null ||
            detalle.getCompra().getId() == null) {
            throw new IllegalArgumentException(
                "Debe indicar una compra válida");
        }

        if (detalle.getTipoEntrada() == null ||
            detalle.getTipoEntrada().getId() == null) {
            throw new IllegalArgumentException(
                "Debe indicar un tipo de entrada válido");
        }

        if (detalle.getCantidad() == null ||
            detalle.getCantidad() <= 0) {
            throw new IllegalArgumentException(
                "La cantidad debe ser mayor que cero");
        }

        Compra compra = compraRepository.findById(
            detalle.getCompra().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("La compra no existe"));

        if (!"PENDIENTE".equals(compra.getEstado())) {
            throw new IllegalArgumentException(
                "Solo se pueden modificar compras pendientes");
        }

        TipoEntrada tipoEntrada = tipoEntradaRepository.findById(
            detalle.getTipoEntrada().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("El tipo de entrada no existe"));

        validarDisponibilidad(tipoEntrada, detalle.getCantidad(), null);

        if (tipoEntrada.getPrecio() == null ||
            tipoEntrada.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "El tipo de entrada no tiene un precio válido");
        }

        detalle.setCompra(compra);
        detalle.setTipoEntrada(tipoEntrada);

        detalle.setPrecioUnitario(tipoEntrada.getPrecio());

        detalle.setSubtotal(
            tipoEntrada.getPrecio().multiply(
                BigDecimal.valueOf(detalle.getCantidad())
            )
        );

        DetalleCompra guardado = detalleRepository.save(detalle);

        actualizarTotalCompra(compra);

        return guardado;
    }

    @Transactional
    public DetalleCompra actualizarDetalle(
            Long id, DetalleCompra datos) {

        DetalleCompra existente = detalleRepository
            .findById(id).orElse(null);

        if (existente == null) {
            return null;
        }

        Compra compra = existente.getCompra();

        if (!"PENDIENTE".equals(compra.getEstado())) {
            throw new IllegalArgumentException(
                "Solo se pueden modificar compras pendientes");
        }

        if (datos.getCantidad() == null || datos.getCantidad() <= 0) {
            throw new IllegalArgumentException(
                "La cantidad debe ser mayor que cero");
        }

        TipoEntrada tipoEntrada = existente.getTipoEntrada();

        if (datos.getTipoEntrada() != null &&
            datos.getTipoEntrada().getId() != null) {

            tipoEntrada = tipoEntradaRepository.findById(
                datos.getTipoEntrada().getId()
            ).orElseThrow(() ->
                new IllegalArgumentException(
                    "El tipo de entrada no existe"));
        }

        validarDisponibilidad(
            tipoEntrada, datos.getCantidad(), existente.getId());

        if (tipoEntrada.getPrecio() == null ||
            tipoEntrada.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "El tipo de entrada no tiene un precio válido");
        }

        existente.setTipoEntrada(tipoEntrada);
        existente.setCantidad(datos.getCantidad());
        existente.setPrecioUnitario(tipoEntrada.getPrecio());

        existente.setSubtotal(
            tipoEntrada.getPrecio().multiply(
                BigDecimal.valueOf(datos.getCantidad())
            )
        );

        DetalleCompra actualizado = detalleRepository.save(existente);

        actualizarTotalCompra(compra);

        return actualizado;
    }

    @Transactional
    public boolean eliminarDetalle(Long id) {

        DetalleCompra existente = detalleRepository
            .findById(id).orElse(null);

        if (existente == null) {
            return false;
        }

        Compra compra = existente.getCompra();

        if (!"PENDIENTE".equals(compra.getEstado())) {
            throw new IllegalArgumentException(
                "Solo se pueden modificar compras pendientes");
        }

        detalleRepository.delete(existente);

        actualizarTotalCompra(compra);

        return true;
    }

    private void validarDisponibilidad(
            TipoEntrada tipoEntrada,
            Long cantidad,
            Long detalleId) {

        if (tipoEntrada.getCantidadTotal() == null) {
            throw new IllegalArgumentException(
                "El tipo de entrada no tiene una cantidad configurada");
        }

        Long comprometidas =
            detalleRepository.sumarCantidadComprometida(
                tipoEntrada.getId(), detalleId);

        if (comprometidas == null) {
            comprometidas = 0L;
        }

        long disponibles =
            tipoEntrada.getCantidadTotal() - comprometidas;

        if (cantidad > disponibles) {
            throw new IllegalArgumentException(
                "No hay suficientes entradas disponibles. "
                + "Disponibles: " + Math.max(disponibles, 0));
        }
    }

    private void actualizarTotalCompra(Compra compra) {

        BigDecimal nuevoTotal = detalleRepository
            .findByCompra_Id(compra.getId())
            .stream()
            .map(DetalleCompra::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        compra.setTotal(nuevoTotal);

        compraRepository.save(compra);
    }
}
