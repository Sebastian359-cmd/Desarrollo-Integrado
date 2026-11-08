package com.example.Styket.service;

import com.example.Styket.entity.Compra;
import com.example.Styket.entity.Usuario;
import com.example.Styket.repository.CompraRepository;
import com.example.Styket.repository.UsuarioRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class CompraService {

    private final CompraRepository compraRepository;
    private final UsuarioRepository usuarioRepository;

    public CompraService(CompraRepository compraRepository,
                         UsuarioRepository usuarioRepository) {
        this.compraRepository = compraRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<Compra> listarCompras() {
        return compraRepository.findAll();
    }

    public Compra buscarPorId(Long id) {
        return compraRepository.findById(id).orElse(null);
    }

    public List<Compra> listarPorUsuario(Long usuarioId) {
        return compraRepository.findByUsuario_Id(usuarioId);
    }

    public Compra guardarCompra(Compra compra) {

        if (compra.getUsuario() == null ||
            compra.getUsuario().getId() == null) {
            throw new IllegalArgumentException(
                "Debe indicar un usuario válido");
        }

        Usuario usuario = usuarioRepository.findById(
            compra.getUsuario().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("El usuario indicado no existe"));

        if (compra.getTotal() == null ||
            compra.getTotal().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "El total no puede ser negativo ni estar vacío");
        }

        compra.setUsuario(usuario);
        compra.setFechaCompra(LocalDateTime.now());
        compra.setEstado("PENDIENTE");
        compra.setReferencia("STK-" +
            UUID.randomUUID().toString().substring(0, 12).toUpperCase());

        return compraRepository.save(compra);
    }

    public Compra actualizarCompra(Long id, Compra datos) {

        Compra existente = compraRepository.findById(id).orElse(null);

        if (existente == null) {
            return null;
        }

        if (datos.getTotal() == null ||
            datos.getTotal().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "El total no puede ser negativo ni estar vacío");
        }

        existente.setTotal(datos.getTotal());

        if (datos.getEstado() != null &&
            !datos.getEstado().isBlank()) {
            existente.setEstado(datos.getEstado());
        }

        return compraRepository.save(existente);
    }

    public boolean eliminarCompra(Long id) {

        if (!compraRepository.existsById(id)) {
            return false;
        }

        compraRepository.deleteById(id);
        return true;
    }
}
