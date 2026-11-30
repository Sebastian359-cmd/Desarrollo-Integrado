package com.example.Styket.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.Styket.dto.AuthResponse;
import com.example.Styket.entity.Usuario;
import com.example.Styket.service.JwtService;
import com.example.Styket.service.usuarioService;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = {
    "http://localhost:4200",
    "https://styket.vercel.app"
})
public class UsuarioController {

    private final usuarioService usuarioService;
    private final JwtService jwtService;

    public UsuarioController(
            usuarioService usuarioService,
            JwtService jwtService) {
        this.usuarioService = usuarioService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public ResponseEntity<List<Usuario>> listarUsuarios() {
        return ResponseEntity.ok(usuarioService.listarUsuarios());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Usuario> buscarPorId(
            @PathVariable Long id) {
        return usuarioService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Usuario> guardarUsuario(
            @RequestBody Usuario usuario) {
        return ResponseEntity.ok(
                usuarioService.guardarUsuario(usuario));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Usuario> actualizarUsuario(
            @PathVariable Long id,
            @RequestBody Usuario usuario) {

        Usuario actualizado = usuarioService.actualizarUsuario(id, usuario);

        if (actualizado == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(actualizado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarUsuario(
            @PathVariable Long id) {

        if (usuarioService.eliminarUsuario(id)) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }

    @GetMapping("/correo/{correo}")
    public ResponseEntity<Usuario> buscarPorCorreo(
            @PathVariable String correo) {
        return usuarioService.buscarPorCorreo(correo)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @RequestBody Usuario usuario) {

        return usuarioService.login(
                usuario.getCorreo(),
                usuario.getPassword()).map(autenticado -> {
                    String token = jwtService.generarToken(autenticado);

                    AuthResponse.UsuarioPublico datosUsuario = new AuthResponse.UsuarioPublico(
                            autenticado.getId(),
                            autenticado.getNombre(),
                            autenticado.getApellido(),
                            autenticado.getCorreo(),
                            autenticado.getRol().toUpperCase());

                    AuthResponse respuesta = new AuthResponse(
                            token,
                            "Bearer",
                            jwtService.getExpirationSeconds(),
                            datosUsuario);

                    return ResponseEntity.ok(respuesta);

                }).orElseGet(() -> ResponseEntity.status(401).build());
    }
}
