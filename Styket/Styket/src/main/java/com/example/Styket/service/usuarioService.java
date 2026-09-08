package com.example.Styket.service;

import com.example.Styket.entity.Usuario;
import com.example.Styket.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class usuarioService {

    private final UsuarioRepository usuarioRepository;

    public usuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    // Listar todos los usuarios
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    // Buscar usuario por ID
    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    // Registrar usuario
    public Usuario guardarUsuario(Usuario usuario) {
        return usuarioRepository.save(usuario);
    }

    // Actualizar usuario
    public Usuario actualizarUsuario(Long id, Usuario usuario) {

        Optional<Usuario> usuarioExistente = usuarioRepository.findById(id);

        if (usuarioExistente.isPresent()) {

            Usuario existente = usuarioExistente.get();

            existente.setNombre(usuario.getNombre());
            existente.setApellido(usuario.getApellido());
            existente.setTelefono(usuario.getTelefono());
            existente.setCorreo(usuario.getCorreo());
            existente.setPassword(usuario.getPassword());
            existente.setRol(usuario.getRol());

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

    // Login
    public Optional<Usuario> login(String correo, String password) {
        return usuarioRepository.findByCorreoAndPassword(correo, password);
    }
}