package com.example.Styket.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CompraAdminDTO(
    Long id,
    String comprador,
    String correo,
    LocalDateTime fechaCompra,
    Long cantidadEntradas,
    BigDecimal total,
    String estado,
    String referencia
) {}