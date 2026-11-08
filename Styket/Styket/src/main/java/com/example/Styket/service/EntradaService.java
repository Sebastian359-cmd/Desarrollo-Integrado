package com.example.Styket.service;

import com.example.Styket.entity.Compra;
import com.example.Styket.entity.DetalleCompra;
import com.example.Styket.entity.Entrada;
import com.example.Styket.repository.CompraRepository;
import com.example.Styket.repository.DetalleCompraRepository;
import com.example.Styket.repository.EntradaRepository;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EntradaService {

    private final EntradaRepository entradaRepository;
    private final DetalleCompraRepository detalleRepository;
    private final CompraRepository compraRepository;

    public EntradaService(
            EntradaRepository entradaRepository,
            DetalleCompraRepository detalleRepository,
            CompraRepository compraRepository) {

        this.entradaRepository = entradaRepository;
        this.detalleRepository = detalleRepository;
        this.compraRepository = compraRepository;
    }

    public List<Entrada> listarEntradas() {
        return entradaRepository.findAll();
    }

    public Entrada buscarPorId(Long id) {
        return entradaRepository.findById(id).orElse(null);
    }

    public List<Entrada> listarPorDetalle(Long detalleCompraId) {
        return entradaRepository.findByDetalleCompra_Id(detalleCompraId);
    }

    public Entrada buscarPorCodigoQr(String codigoQr) {
        return entradaRepository.findByCodigoQr(codigoQr).orElse(null);
    }

    @Transactional
    public List<Entrada> emitirEntradas(Long detalleCompraId) {

        DetalleCompra detalle = detalleRepository.findById(
            detalleCompraId
        ).orElseThrow(() ->
            new IllegalArgumentException("El detalle de compra no existe"));

        Compra compra = compraRepository.findById(
            detalle.getCompra().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("La compra no existe"));

        if (!"PAGADA".equalsIgnoreCase(compra.getEstado())) {
            throw new IllegalArgumentException(
                "No se pueden emitir entradas: la compra todavía no está pagada");
        }

        if (detalle.getCantidad() == null || detalle.getCantidad() <= 0) {
            throw new IllegalArgumentException(
                "La cantidad de entradas no es válida");
        }

        List<Entrada> existentes =
            entradaRepository.findByDetalleCompra_Id(detalleCompraId);

        if (existentes.size() > detalle.getCantidad()) {
            throw new IllegalArgumentException(
                "La cantidad de entradas existentes supera la cantidad comprada");
        }

        long faltantes = detalle.getCantidad() - existentes.size();

        List<Entrada> nuevasEntradas = new ArrayList<>();

        for (long i = 0; i < faltantes; i++) {

            Entrada entrada = new Entrada();

            String codigo;

            do {
                codigo = UUID.randomUUID().toString();
            } while (entradaRepository.existsByCodigoQr(codigo));

            entrada.setCodigoQr(codigo);
            entrada.setEstado("EMITIDA");
            entrada.setFechaEmision(LocalDateTime.now());
            entrada.setFechaUso(null);
            entrada.setDetalleCompra(detalle);

            nuevasEntradas.add(entrada);
        }

        if (!nuevasEntradas.isEmpty()) {
            entradaRepository.saveAll(nuevasEntradas);
        }

        return entradaRepository.findByDetalleCompra_Id(detalleCompraId);
    }
}
