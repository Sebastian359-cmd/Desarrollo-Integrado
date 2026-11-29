package com.example.Styket.service;

import com.example.Styket.dto.CompraAdminDTO;
import com.example.Styket.dto.PagoAdminDTO;
import com.example.Styket.dto.EntradaAdminDTO;
import com.example.Styket.entity.*;
import com.example.Styket.repository.*;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminVentasService {

    private final CompraRepository compraRepository;
    private final DetalleCompraRepository detalleRepository;
    private final PagoRepository pagoRepository;
    private final EntradaRepository entradaRepository;

    public AdminVentasService(
            CompraRepository compraRepository,
            DetalleCompraRepository detalleRepository,
            PagoRepository pagoRepository,
            EntradaRepository entradaRepository) {

        this.compraRepository = compraRepository;
        this.detalleRepository = detalleRepository;
        this.pagoRepository = pagoRepository;
        this.entradaRepository = entradaRepository;
    }

    public List<CompraAdminDTO> listarCompras() {

        return compraRepository.findAll().stream().map(compra -> {

            Usuario usuario = compra.getUsuario();

            List<DetalleCompra> detalles =
                detalleRepository.findByCompra_Id(compra.getId());

            long cantidad = detalles.stream()
                .mapToLong(detalle ->
                    detalle.getCantidad() == null
                        ? 0L
                        : detalle.getCantidad())
                .sum();

            String comprador = usuario == null
                ? "Sin usuario"
                : usuario.getNombre() + " " + usuario.getApellido();

            String correo = usuario == null
                ? ""
                : usuario.getCorreo();

            return new CompraAdminDTO(
                compra.getId(),
                comprador,
                correo,
                compra.getFechaCompra(),
                cantidad,
                compra.getTotal(),
                compra.getEstado(),
                compra.getReferencia()
            );

        }).toList();
    }

    public List<PagoAdminDTO> listarPagos() {

        return pagoRepository.findAll().stream().map(pago -> {

            Compra compra = pago.getCompra();
            Usuario usuario = compra == null
                ? null
                : compra.getUsuario();

            String comprador = usuario == null
                ? "Sin usuario"
                : usuario.getNombre() + " " + usuario.getApellido();

            return new PagoAdminDTO(
                pago.getId(),
                compra == null ? null : compra.getId(),
                comprador,
                pago.getMetodoPago(),
                pago.getMonto(),
                pago.getReferenciaPago(),
                pago.getFechaPago(),
                pago.getEstado()
            );

        }).toList();
    }

    public List<EntradaAdminDTO> listarEntradas() {

        return entradaRepository.findAll().stream().map(entrada -> {

            DetalleCompra detalle = entrada.getDetalleCompra();

            Compra compra = detalle == null
                ? null
                : detalle.getCompra();

            Usuario usuario = compra == null
                ? null
                : compra.getUsuario();

            TipoEntrada tipoEntrada = detalle == null
                ? null
                : detalle.getTipoEntrada();

            Zona zona = tipoEntrada == null
                ? null
                : tipoEntrada.getZona();

            Evento evento = zona == null
                ? null
                : zona.getEvento();

            String comprador = usuario == null
                ? "Sin usuario"
                : usuario.getNombre() + " " + usuario.getApellido();

            return new EntradaAdminDTO(
                entrada.getId(),
                entrada.getCodigoQr(),
                evento == null ? "Sin evento" : evento.getNombreEvento(),
                comprador,
                tipoEntrada == null ? "Sin tipo" : tipoEntrada.getNombre(),
                zona == null ? "Sin zona" : zona.getNombre(),
                entrada.getFechaEmision(),
                entrada.getFechaUso(),
                entrada.getEstado()
            );

        }).toList();
    }
}