package com.example.Styket.service;

import com.example.Styket.entity.TipoEntrada;
import com.example.Styket.entity.Zona;
import com.example.Styket.repository.TipoEntradaRepository;
import com.example.Styket.repository.ZonaRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TipoEntradaService {

    private final TipoEntradaRepository tipoEntradaRepository;
    private final ZonaRepository zonaRepository;

    public TipoEntradaService(TipoEntradaRepository tipoEntradaRepository,
                              ZonaRepository zonaRepository) {
        this.tipoEntradaRepository = tipoEntradaRepository;
        this.zonaRepository = zonaRepository;
    }

    public List<TipoEntrada> listarTiposEntrada() {
        return tipoEntradaRepository.findAll();
    }

    public TipoEntrada buscarPorId(Long id) {
        return tipoEntradaRepository.findById(id).orElse(null);
    }

    public List<TipoEntrada> listarPorZona(Long zonaId) {
        return tipoEntradaRepository.findByZona_Id(zonaId);
    }

    public TipoEntrada guardarTipoEntrada(TipoEntrada tipoEntrada) {

        if (tipoEntrada.getZona() == null ||
            tipoEntrada.getZona().getId() == null) {
            throw new IllegalArgumentException("Debe indicar una zona válida");
        }

        if (tipoEntrada.getPrecio() == null ||
            tipoEntrada.getPrecio().signum() < 0) {
            throw new IllegalArgumentException("El precio debe ser válido");
        }

        if (tipoEntrada.getCantidadTotal() == null ||
            tipoEntrada.getCantidadTotal() <= 0) {
            throw new IllegalArgumentException(
                    "La cantidad total debe ser mayor que cero");
        }

        Zona zona = zonaRepository.findById(tipoEntrada.getZona().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "La zona indicada no existe"));

        tipoEntrada.setZona(zona);

        return tipoEntradaRepository.save(tipoEntrada);
    }

    public TipoEntrada actualizarTipoEntrada(Long id, TipoEntrada datos) {

        TipoEntrada existente = tipoEntradaRepository.findById(id).orElse(null);

        if (existente == null) {
            return null;
        }

        if (datos.getZona() == null || datos.getZona().getId() == null) {
            throw new IllegalArgumentException("Debe indicar una zona válida");
        }

        if (datos.getPrecio() == null ||
            datos.getPrecio().signum() < 0) {
            throw new IllegalArgumentException("El precio debe ser válido");
        }

        if (datos.getCantidadTotal() == null ||
            datos.getCantidadTotal() <= 0) {
            throw new IllegalArgumentException(
                    "La cantidad total debe ser mayor que cero");
        }

        Zona zona = zonaRepository.findById(datos.getZona().getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "La zona indicada no existe"));

        existente.setNombre(datos.getNombre());
        existente.setPrecio(datos.getPrecio());
        existente.setCantidadTotal(datos.getCantidadTotal());
        existente.setEstado(datos.getEstado());
        existente.setZona(zona);

        return tipoEntradaRepository.save(existente);
    }

    public boolean eliminarTipoEntrada(Long id) {
        if (!tipoEntradaRepository.existsById(id)) {
            return false;
        }

        tipoEntradaRepository.deleteById(id);
        return true;
    }
}
