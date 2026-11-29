package com.example.Styket.dto;

import java.time.LocalDateTime;

public record EntradaAdminDTO(
    Long id,
    String codigoQr,
    String evento,
    String comprador,
    String tipoEntrada,
    String zona,
    LocalDateTime fechaEmision,
    LocalDateTime fechaUso,
    String estado
) {}
