package com.example.Styket.service;

import com.example.Styket.entity.Compra;
import com.example.Styket.entity.DetalleCompra;
import com.example.Styket.entity.Entrada;
import com.example.Styket.entity.Pago;
import com.example.Styket.repository.CompraRepository;
import com.example.Styket.repository.DetalleCompraRepository;
import com.example.Styket.repository.PagoRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PagoService {

    private final PagoRepository pagoRepository;
    private final CompraRepository compraRepository;
    private final DetalleCompraRepository detalleRepository;
    private final EntradaService entradaService;

    public PagoService(
            PagoRepository pagoRepository,
            CompraRepository compraRepository,
            DetalleCompraRepository detalleRepository,
            EntradaService entradaService) {

        this.pagoRepository = pagoRepository;
        this.compraRepository = compraRepository;
        this.detalleRepository = detalleRepository;
        this.entradaService = entradaService;
    }

    public List<Pago> listarPagos() {
        return pagoRepository.findAll();
    }

    public Pago buscarPorId(Long id) {
        return pagoRepository.findById(id).orElse(null);
    }

    public List<Pago> listarPorCompra(Long compraId) {
        return pagoRepository.findByCompra_Id(compraId);
    }

    @Transactional
    public Pago registrarPago(Pago pago) {

        if (pago.getCompra() == null ||
            pago.getCompra().getId() == null) {
            throw new IllegalArgumentException(
                "Debe indicar una compra válida");
        }

        Compra compra = compraRepository.findById(
            pago.getCompra().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("La compra no existe"));

        if (!"PENDIENTE".equalsIgnoreCase(compra.getEstado())) {
            throw new IllegalArgumentException(
                "La compra no se encuentra pendiente de pago");
        }

        if (pago.getMonto() == null ||
            pago.getMonto().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                "El monto debe ser mayor que cero");
        }

        if (compra.getTotal() == null ||
            pago.getMonto().compareTo(compra.getTotal()) != 0) {
            throw new IllegalArgumentException(
                "El monto del pago debe coincidir con el total de la compra");
        }

        if (pago.getMetodoPago() == null ||
            pago.getMetodoPago().isBlank()) {
            throw new IllegalArgumentException(
                "Debe indicar un método de pago");
        }

        pago.setCompra(compra);
        pago.setEstado("PENDIENTE");
        pago.setFechaPago(null);
        pago.setReferenciaPago(
            "PAY-" + UUID.randomUUID().toString()
                .substring(0, 12).toUpperCase()
        );

        return pagoRepository.save(pago);
    }

    @Transactional
    public Pago confirmarPago(Long id) {

        Pago pago = pagoRepository.findById(id).orElse(null);

        if (pago == null) {
            return null;
        }

        if ("APROBADO".equalsIgnoreCase(pago.getEstado())) {
            return pago;
        }

        if (!"PENDIENTE".equalsIgnoreCase(pago.getEstado())) {
            throw new IllegalArgumentException(
                "Solo se pueden confirmar pagos pendientes");
        }

        Compra compra = compraRepository.findById(
            pago.getCompra().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("La compra no existe"));

        if (!"PENDIENTE".equalsIgnoreCase(compra.getEstado())) {
            throw new IllegalArgumentException(
                "La compra ya no está pendiente de pago");
        }

        if (compra.getTotal() == null ||
            pago.getMonto().compareTo(compra.getTotal()) != 0) {
            throw new IllegalArgumentException(
                "El monto del pago no coincide con la compra");
        }

        List<DetalleCompra> detalles =
            detalleRepository.findByCompra_Id(compra.getId());

        if (detalles.isEmpty()) {
            throw new IllegalArgumentException(
                "La compra no tiene detalles registrados");
        }

        BigDecimal sumaDetalles = detalles.stream()
            .map(DetalleCompra::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (sumaDetalles.compareTo(compra.getTotal()) != 0) {
            throw new IllegalArgumentException(
                "El total de la compra no coincide con sus detalles");
        }

        compra.setEstado("PAGADA");
        compraRepository.save(compra);

        pago.setEstado("APROBADO");
        pago.setFechaPago(LocalDateTime.now());

        Pago pagoGuardado = pagoRepository.save(pago);

        for (DetalleCompra detalle : detalles) {
            List<Entrada> emitidas =
                entradaService.emitirEntradas(detalle.getId());

            if (emitidas.size() != detalle.getCantidad()) {
                throw new IllegalStateException(
                    "No se pudieron emitir todas las entradas");
            }
        }

        return pagoGuardado;
    }

    @Transactional
    public Pago rechazarPago(Long id) {

        Pago pago = pagoRepository.findById(id).orElse(null);

        if (pago == null) {
            return null;
        }

        if (!"PENDIENTE".equalsIgnoreCase(pago.getEstado())) {
            throw new IllegalArgumentException(
                "Solo se pueden rechazar pagos pendientes");
        }

        pago.setEstado("RECHAZADO");
        pago.setFechaPago(LocalDateTime.now());

        return pagoRepository.save(pago);
    }
}
