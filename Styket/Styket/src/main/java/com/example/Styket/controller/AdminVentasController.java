package com.example.Styket.controller;

import com.example.Styket.dto.CompraAdminDTO;
import com.example.Styket.dto.PagoAdminDTO;
import com.example.Styket.dto.EntradaAdminDTO;
import com.example.Styket.service.AdminVentasService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/ventas")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class AdminVentasController {

    private final AdminVentasService adminVentasService;

    public AdminVentasController(AdminVentasService adminVentasService) {
        this.adminVentasService = adminVentasService;
    }

    @GetMapping("/compras")
    public ResponseEntity<List<CompraAdminDTO>> listarCompras() {
        return ResponseEntity.ok(adminVentasService.listarCompras());
    }

    @GetMapping("/pagos")
    public ResponseEntity<List<PagoAdminDTO>> listarPagos() {
        return ResponseEntity.ok(adminVentasService.listarPagos());
    }

    @GetMapping("/entradas")
    public ResponseEntity<List<EntradaAdminDTO>> listarEntradas() {
        return ResponseEntity.ok(adminVentasService.listarEntradas());
    }
}