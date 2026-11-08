
package com.example.Styket.service;

import com.example.Styket.entity.TipoEntrada;
import com.example.Styket.entity.Zona;
import com.example.Styket.repository.TipoEntradaRepository;
import com.example.Styket.repository.ZonaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class TipoEntradaService {

    private final TipoEntradaRepository tipoEntradaRepository;
    private final ZonaRepository zonaRepository;

    public TipoEntradaService(
            TipoEntradaRepository tipoEntradaRepository,
            ZonaRepository zonaRepository) {
        this.tipoEntradaRepository = tipoEntradaRepository;
        this.zonaRepository = zonaRepository;
    }

    @Transactional(readOnly = true)
    public List<TipoEntrada> listarTodos() {
        return tipoEntradaRepository.findAll();
    }

    @Transactional(readOnly = true)
    public TipoEntrada buscarPorId(Long id) {
        return tipoEntradaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Tipo de entrada no encontrado"));
    }

    @Transactional(readOnly = true)
    public List<TipoEntrada> listarPorZona(Long zonaId) {
        return tipoEntradaRepository.findByZona_Id(zonaId);
    }

    @Transactional(readOnly = true)
    public List<TipoEntrada> listarPorEtapa(String etapa) {
        return tipoEntradaRepository.findByEtapa(
                normalizarEtapa(etapa));
    }

    public TipoEntrada guardar(TipoEntrada tipoEntrada) {

        validarDatos(tipoEntrada);

        Zona zona = zonaRepository.findById(tipoEntrada.getZona().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "La zona indicada no existe"));

        tipoEntrada.setZona(zona);
        tipoEntrada.setEtapa(normalizarEtapa(tipoEntrada.getEtapa()));

        if (tipoEntrada.getEstado() == null ||
                tipoEntrada.getEstado().isBlank()) {
            tipoEntrada.setEstado("ACTIVO");
        }

        return tipoEntradaRepository.save(tipoEntrada);
    }

    public TipoEntrada actualizar(Long id, TipoEntrada datos) {

        TipoEntrada existente = buscarPorId(id);

        validarDatos(datos);

        Zona zona = zonaRepository.findById(datos.getZona().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "La zona indicada no existe"));

        existente.setNombre(datos.getNombre());
        existente.setPrecio(datos.getPrecio());
        existente.setCantidadTotal(datos.getCantidadTotal());
        existente.setEstado(datos.getEstado());
        existente.setEtapa(normalizarEtapa(datos.getEtapa()));
        existente.setFechaInicio(datos.getFechaInicio());
        existente.setFechaFin(datos.getFechaFin());
        existente.setZona(zona);

        return tipoEntradaRepository.save(existente);
    }

    public void eliminar(Long id) {

        TipoEntrada tipoEntrada = buscarPorId(id);

        tipoEntradaRepository.delete(tipoEntrada);
    }

    private void validarDatos(TipoEntrada tipoEntrada) {

        if (tipoEntrada.getNombre() == null ||
                tipoEntrada.getNombre().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre es obligatorio");
        }

        if (tipoEntrada.getPrecio() == null ||
                tipoEntrada.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El precio debe ser mayor o igual a cero");
        }

        if (tipoEntrada.getCantidadTotal() == null ||
                tipoEntrada.getCantidadTotal() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La cantidad debe ser mayor que cero");
        }

        if (tipoEntrada.getZona() == null ||
                tipoEntrada.getZona().getId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Debes indicar una zona");
        }

        if (tipoEntrada.getEtapa() == null ||
                tipoEntrada.getEtapa().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La etapa de venta es obligatoria");
        }

        if (tipoEntrada.getFechaInicio() == null ||
                tipoEntrada.getFechaFin() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Las fechas de inicio y fin son obligatorias");
        }

        if (tipoEntrada.getFechaFin()
                .isBefore(tipoEntrada.getFechaInicio())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La fecha final no puede ser anterior a la inicial");
        }

        normalizarEtapa(tipoEntrada.getEtapa());
    }

    private String normalizarEtapa(String etapa) {

        String valor = etapa.trim().toUpperCase();

        if (!valor.equals("PREVENTA")
                && !valor.equals("REGULAR")
                && !valor.equals("ULTIMA_ETAPA")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Etapa inválida. Usa PREVENTA, REGULAR o ULTIMA_ETAPA");
        }

        return valor;
    }
}
