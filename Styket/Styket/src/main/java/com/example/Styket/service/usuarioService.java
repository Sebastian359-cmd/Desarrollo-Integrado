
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

    // Listar todos los usuarios
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    // Buscar usuario por ID
    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    // Registrar usuario con contraseña protegida
    public Usuario guardarUsuario(Usuario usuario) {
        usuario.setPassword(
            passwordEncoder.encode(usuario.getPassword())
        );

        return usuarioRepository.save(usuario);
    }

    // Actualizar usuario
    public Usuario actualizarUsuario(Long id, Usuario usuario) {

        Optional<Usuario> usuarioExistente =
                usuarioRepository.findById(id);

        if (usuarioExistente.isPresent()) {
            Usuario existente = usuarioExistente.get();

            existente.setNombre(usuario.getNombre());
            existente.setApellido(usuario.getApellido());
            existente.setTelefono(usuario.getTelefono());
            existente.setCorreo(usuario.getCorreo());
            existente.setRol(usuario.getRol());

            // Cambiar contraseña solo si se proporcionó una nueva
            if (usuario.getPassword() != null
                    && !usuario.getPassword().isBlank()) {
                existente.setPassword(
                    passwordEncoder.encode(usuario.getPassword())
                );
            }

            return usuarioRepository.save(existente);
        }

        return null;
    }

    // Eliminar usuario
    public boolean eliminarUsuario(Long id) {
        if (usuarioRepository.existsById(id)) {
            usuarioRepository.deleteById(id);
            return true;
        }

        return false;
    }

    // Buscar por correo
    public Optional<Usuario> buscarPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo);
    }


    public Optional<Usuario> login(String correo, String password) {
    Optional<Usuario> resultado =
            usuarioRepository.findByCorreo(correo.trim());

    if (resultado.isEmpty()) {
        System.out.println("LOGIN: correo no encontrado");
        return Optional.empty();
    }

    Usuario usuario = resultado.get();

    boolean coincide = passwordEncoder.matches(
            password,
            usuario.getPassword()
    );

    System.out.println("LOGIN: usuario encontrado");
    System.out.println("LOGIN: contraseña coincide = " + coincide);
    System.out.println("LOGIN: rol = " + usuario.getRol());

    return coincide ? Optional.of(usuario) : Optional.empty();
}
}
