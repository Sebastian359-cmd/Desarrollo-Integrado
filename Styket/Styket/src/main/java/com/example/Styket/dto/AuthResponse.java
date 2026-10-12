package com.example.Styket.dto;

public record AuthResponse(
        String token,
        String tipo,
        long expiraEnSegundos,
        UsuarioPublico usuario) {
    public record UsuarioPublico(
            Long id,
            String nombre,
            String apellido,
            String correo,
            String rol) {
    }
}