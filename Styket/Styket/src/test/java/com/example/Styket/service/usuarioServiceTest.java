/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Styket.service;

import com.example.Styket.entity.Usuario;
import com.example.Styket.repository.UsuarioRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class usuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private usuarioService usuarioService;

    private Usuario usuario;

    @BeforeEach
    void setUp() {

        usuario = new Usuario();

        usuario.setId(1L);
        usuario.setNombre("Sebastian");
        usuario.setApellido("Trigunda");
        usuario.setTelefono("999999999");
        usuario.setCorreo("sebastian@gmail.com");
        usuario.setPassword("123456");
        usuario.setRol("USUARIO");
    }

    // =========================================================
    // LISTAR
    // =========================================================

    @Test
    void listarUsuarios_debeRetornarListaDeUsuarios() {

        Usuario usuario2 = new Usuario();

        usuario2.setId(2L);
        usuario2.setNombre("Juan");
        usuario2.setApellido("Perez");
        usuario2.setTelefono("988888888");
        usuario2.setCorreo("juan@gmail.com");
        usuario2.setPassword("123456");
        usuario2.setRol("ADMIN");

        List<Usuario> usuarios =
                Arrays.asList(usuario, usuario2);

        when(usuarioRepository.findAll())
                .thenReturn(usuarios);

        List<Usuario> resultado =
                usuarioService.listarUsuarios();

        assertNotNull(resultado);
        assertEquals(2, resultado.size());

        assertEquals(
                "Sebastian",
                resultado.get(0).getNombre()
        );

        assertEquals(
                "Juan",
                resultado.get(1).getNombre()
        );

        verify(usuarioRepository, times(1))
                .findAll();

        System.out.println(
                "✓ Prueba listarUsuarios Service: CORRECTA"
        );
    }

    // =========================================================
    // BUSCAR POR ID - EXISTE
    // =========================================================

    @Test
    void buscarPorId_debeRetornarUsuarioCuandoExiste() {

        Long id = 1L;

        when(usuarioRepository.findById(id))
                .thenReturn(Optional.of(usuario));

        Optional<Usuario> resultado =
                usuarioService.buscarPorId(id);

        assertTrue(resultado.isPresent());

        assertEquals(
                1L,
                resultado.get().getId()
        );

        assertEquals(
                "Sebastian",
                resultado.get().getNombre()
        );

        verify(usuarioRepository, times(1))
                .findById(id);

        System.out.println(
                "✓ Prueba buscarPorId existente Service: CORRECTA"
        );
    }

    // =========================================================
    // BUSCAR POR ID - NO EXISTE
    // =========================================================

    @Test
    void buscarPorId_debeRetornarVacioCuandoNoExiste() {

        Long id = 999L;

        when(usuarioRepository.findById(id))
                .thenReturn(Optional.empty());

        Optional<Usuario> resultado =
                usuarioService.buscarPorId(id);

        assertFalse(resultado.isPresent());

        verify(usuarioRepository, times(1))
                .findById(id);

        System.out.println(
                "✓ Prueba buscarPorId inexistente Service: CORRECTA"
        );
    }

    // =========================================================
    // GUARDAR
    // =========================================================

    @Test
    void guardarUsuario_debeGuardarYRetornarUsuario() {

        when(usuarioRepository.save(usuario))
                .thenReturn(usuario);

        Usuario resultado =
                usuarioService.guardarUsuario(usuario);

        assertNotNull(resultado);

        assertEquals(
                1L,
                resultado.getId()
        );

        assertEquals(
                "Sebastian",
                resultado.getNombre()
        );

        assertEquals(
                "sebastian@gmail.com",
                resultado.getCorreo()
        );

        verify(usuarioRepository, times(1))
                .save(usuario);

        System.out.println(
                "✓ Prueba guardarUsuario Service: CORRECTA"
        );
    }

    // =========================================================
    // ACTUALIZAR - EXISTE
    // =========================================================

    @Test
    void actualizarUsuario_debeActualizarCuandoExiste() {

        Long id = 1L;

        Usuario datosActualizados = new Usuario();

        datosActualizados.setNombre("Sebastian Actualizado");
        datosActualizados.setApellido("Nuevo Apellido");
        datosActualizados.setTelefono("988888888");
        datosActualizados.setCorreo(
                "sebastian.actualizado@gmail.com"
        );
        datosActualizados.setPassword("654321");
        datosActualizados.setRol("ADMIN");

        when(usuarioRepository.findById(id))
                .thenReturn(Optional.of(usuario));

        when(usuarioRepository.save(usuario))
                .thenReturn(usuario);

        Usuario resultado =
                usuarioService.actualizarUsuario(
                        id,
                        datosActualizados
                );

        assertNotNull(resultado);

        assertEquals(
                "Sebastian Actualizado",
                resultado.getNombre()
        );

        assertEquals(
                "Nuevo Apellido",
                resultado.getApellido()
        );

        assertEquals(
                "988888888",
                resultado.getTelefono()
        );

        assertEquals(
                "sebastian.actualizado@gmail.com",
                resultado.getCorreo()
        );

        assertEquals(
                "654321",
                resultado.getPassword()
        );

        assertEquals(
                "ADMIN",
                resultado.getRol()
        );

        verify(usuarioRepository, times(1))
                .findById(id);

        verify(usuarioRepository, times(1))
                .save(usuario);

        System.out.println(
                "✓ Prueba actualizarUsuario existente Service: CORRECTA"
        );
    }

    // =========================================================
    // ACTUALIZAR - NO EXISTE
    // =========================================================

    @Test
    void actualizarUsuario_debeRetornarNullCuandoNoExiste() {

        Long id = 999L;

        when(usuarioRepository.findById(id))
                .thenReturn(Optional.empty());

        Usuario resultado =
                usuarioService.actualizarUsuario(
                        id,
                        usuario
                );

        assertNull(resultado);

        verify(usuarioRepository, times(1))
                .findById(id);

        verify(usuarioRepository, never())
                .save(any(Usuario.class));

        System.out.println(
                "✓ Prueba actualizarUsuario inexistente Service: CORRECTA"
        );
    }

    // =========================================================
    // ELIMINAR - EXISTE
    // =========================================================

    @Test
    void eliminarUsuario_debeEliminarCuandoExiste() {

        Long id = 1L;

        when(usuarioRepository.existsById(id))
                .thenReturn(true);

        boolean resultado =
                usuarioService.eliminarUsuario(id);

        assertTrue(resultado);

        verify(usuarioRepository, times(1))
                .existsById(id);

        verify(usuarioRepository, times(1))
                .deleteById(id);

        System.out.println(
                "✓ Prueba eliminarUsuario existente Service: CORRECTA"
        );
    }

    // =========================================================
    // ELIMINAR - NO EXISTE
    // =========================================================

    @Test
    void eliminarUsuario_debeRetornarFalseCuandoNoExiste() {

        Long id = 999L;

        when(usuarioRepository.existsById(id))
                .thenReturn(false);

        boolean resultado =
                usuarioService.eliminarUsuario(id);

        assertFalse(resultado);

        verify(usuarioRepository, times(1))
                .existsById(id);

        verify(usuarioRepository, never())
                .deleteById(id);

        System.out.println(
                "✓ Prueba eliminarUsuario inexistente Service: CORRECTA"
        );
    }

    // =========================================================
    // BUSCAR POR CORREO
    // =========================================================

    @Test
    void buscarPorCorreo_debeRetornarUsuarioCuandoExiste() {

        String correo = "sebastian@gmail.com";

        when(usuarioRepository.findByCorreo(correo))
                .thenReturn(Optional.of(usuario));

        Optional<Usuario> resultado =
                usuarioService.buscarPorCorreo(correo);

        assertTrue(resultado.isPresent());

        assertEquals(
                correo,
                resultado.get().getCorreo()
        );

        assertEquals(
                "Sebastian",
                resultado.get().getNombre()
        );

        verify(usuarioRepository, times(1))
                .findByCorreo(correo);

        System.out.println(
                "✓ Prueba buscarPorCorreo Service: CORRECTA"
        );
    }

    // =========================================================
    // BUSCAR POR CORREO - NO EXISTE
    // =========================================================

    @Test
    void buscarPorCorreo_debeRetornarVacioCuandoNoExiste() {

        String correo = "noexiste@gmail.com";

        when(usuarioRepository.findByCorreo(correo))
                .thenReturn(Optional.empty());

        Optional<Usuario> resultado =
                usuarioService.buscarPorCorreo(correo);

        assertFalse(resultado.isPresent());

        verify(usuarioRepository, times(1))
                .findByCorreo(correo);

        System.out.println(
                "✓ Prueba buscarPorCorreo inexistente Service: CORRECTA"
        );
    }

    // =========================================================
    // LOGIN - CORRECTO
    // =========================================================

    @Test
    void login_debeRetornarUsuarioCuandoCredencialesCorrectas() {

        String correo = "sebastian@gmail.com";
        String password = "123456";

        when(usuarioRepository.findByCorreoAndPassword(
                correo,
                password
        )).thenReturn(Optional.of(usuario));

        Optional<Usuario> resultado =
                usuarioService.login(
                        correo,
                        password
                );

        assertTrue(resultado.isPresent());

        assertEquals(
                correo,
                resultado.get().getCorreo()
        );

        assertEquals(
                "Sebastian",
                resultado.get().getNombre()
        );

        verify(usuarioRepository, times(1))
                .findByCorreoAndPassword(
                        correo,
                        password
                );

        System.out.println(
                "✓ Prueba login correcto Service: CORRECTA"
        );
    }

    // =========================================================
    // LOGIN - INCORRECTO
    // =========================================================

    @Test
    void login_debeRetornarVacioCuandoCredencialesIncorrectas() {

        String correo = "sebastian@gmail.com";
        String password = "incorrecta";

        when(usuarioRepository.findByCorreoAndPassword(
                correo,
                password
        )).thenReturn(Optional.empty());

        Optional<Usuario> resultado =
                usuarioService.login(
                        correo,
                        password
                );

        assertFalse(resultado.isPresent());

        verify(usuarioRepository, times(1))
                .findByCorreoAndPassword(
                        correo,
                        password
                );

        System.out.println(
                "✓ Prueba login incorrecto Service: CORRECTA"
        );
    }
}