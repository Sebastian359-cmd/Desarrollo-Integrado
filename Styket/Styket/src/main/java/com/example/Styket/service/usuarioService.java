
package com.example.Styket.service;

import com.example.Styket.entity.Usuario;
import com.example.Styket.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

@Service
public class usuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public usuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Usuario guardarUsuario(Usuario usuario) {
        usuario.setId(null);
        usuario.setRol("CLIENTE");
        usuario.setPassword(
                passwordEncoder.encode(usuario.getPassword()));

        return usuarioRepository.save(usuario);
    }

    public Usuario actualizarUsuario(Long id, Usuario usuario) {
        Optional<Usuario> usuarioExistente = usuarioRepository.findById(id);

        if (usuarioExistente.isEmpty()) {
            return null;
        }

        Usuario existente = usuarioExistente.get();

        existente.setNombre(usuario.getNombre());
        existente.setApellido(usuario.getApellido());
        existente.setTelefono(usuario.getTelefono());
        existente.setCorreo(usuario.getCorreo());

        if (usuario.getRol() != null
                && !usuario.getRol().isBlank()) {
            existente.setRol(usuario.getRol().trim().toUpperCase());
        }

        if (usuario.getPassword() != null
                && !usuario.getPassword().isBlank()) {
            existente.setPassword(
                    passwordEncoder.encode(usuario.getPassword()));
        }

        return usuarioRepository.save(existente);
    }

    public boolean eliminarUsuario(Long id) {
        if (!usuarioRepository.existsById(id)) {
            return false;
        }

        usuarioRepository.deleteById(id);
        return true;
    }

    public Optional<Usuario> buscarPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo.trim());
    }

    public Optional<Usuario> login(String correo, String password) {
        if (correo == null || password == null) {
            return Optional.empty();
        }

        return usuarioRepository.findByCorreo(correo.trim())
                .filter(usuario -> usuario.getPassword() != null
                        && passwordEncoder.matches(
                                password,
                                usuario.getPassword()));
    }
}
