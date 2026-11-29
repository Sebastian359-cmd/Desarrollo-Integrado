package com.example.Styket.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PagoAdminDTO {

    private Long id;
    private Long compraId;
    private String comprador;
    private String metodoPago;
    private BigDecimal monto;
    private String referenciaPago;
    private LocalDateTime fechaPago;
    private String estado;

    public PagoAdminDTO(
            Long id,
            Long compraId,
            String comprador,
            String metodoPago,
            BigDecimal monto,
            String referenciaPago,
            LocalDateTime fechaPago,
            String estado) {

        this.id = id;
        this.compraId = compraId;
        this.comprador = comprador;
        this.metodoPago = metodoPago;
        this.monto = monto;
        this.referenciaPago = referenciaPago;
        this.fechaPago = fechaPago;
        this.estado = estado;
    }

    public Long getId() { return id; }
    public Long getCompraId() { return compraId; }
    public String getComprador() { return comprador; }
    public String getMetodoPago() { return metodoPago; }
    public BigDecimal getMonto() { return monto; }
    public String getReferenciaPago() { return referenciaPago; }
    public LocalDateTime getFechaPago() { return fechaPago; }
    public String getEstado() { return estado; }
}