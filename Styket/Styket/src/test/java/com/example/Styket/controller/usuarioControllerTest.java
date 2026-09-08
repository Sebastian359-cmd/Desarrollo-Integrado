/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Styket.controller;


import com.example.Styket.entity.Usuario;
import com.example.Styket.service.usuarioService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.ResponseEntity;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class usuarioControllerTest {

    @Mock
    private usuarioService usuarioService;

    @InjectMocks
    private UsuarioController usuarioController;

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
    // GET - LISTAR TODOS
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

        when(usuarioService.listarUsuarios())
                .thenReturn(usuarios);

        ResponseEntity<List<Usuario>> respuesta =
                usuarioController.listarUsuarios();

        assertNotNull(respuesta);
        assertEquals(200, respuesta.getStatusCode().value());

        assertNotNull(respuesta.getBody());
        assertEquals(2, respuesta.getBody().size());

        assertEquals(
                "Sebastian",
                respuesta.getBody().get(0).getNombre()
        );

        assertEquals(
                "Juan",
                respuesta.getBody().get(1).getNombre()
        );

        verify(usuarioService, times(1))
                .listarUsuarios();

        System.out.println(
                "✓ Prueba listarUsuarios Controller: CORRECTA"
        );
    }

    // =========================================================
    // GET - BUSCAR POR ID - EXISTE
    // =========================================================

    @Test
    void buscarPorId_debeRetornarUsuarioCuandoExiste() {

        Long id = 1L;

        when(usuarioService.buscarPorId(id))
                .thenReturn(Optional.of(usuario));

        ResponseEntity<Usuario> respuesta =
                usuarioController.buscarPorId(id);

        assertNotNull(respuesta);

        assertEquals(
                200,
                respuesta.getStatusCode().value()
        );

        assertNotNull(respuesta.getBody());

        assertEquals(
                1L,
                respuesta.getBody().getId()
        );

        assertEquals(
                "Sebastian",
                respuesta.getBody().getNombre()
        );

        assertEquals(
                "sebastian@gmail.com",
                respuesta.getBody().getCorreo()
        );

        verify(usuarioService, times(1))
                .buscarPorId(id);

        System.out.println(
                "✓ Prueba buscarPorId existente Controller: CORRECTA"
        );
    }

    // =========================================================
    // GET - BUSCAR POR ID - NO EXISTE
    // =========================================================

    @Test
    void buscarPorId_debeRetornar404CuandoNoExiste() {

        Long id = 999L;

        when(usuarioService.buscarPorId(id))
                .thenReturn(Optional.empty());

        ResponseEntity<Usuario> respuesta =
                usuarioController.buscarPorId(id);

        assertNotNull(respuesta);

        assertEquals(
                404,
                respuesta.getStatusCode().value()
        );

        assertNull(respuesta.getBody());

        verify(usuarioService, times(1))
                .buscarPorId(id);

        System.out.println(
                "✓ Prueba buscarPorId inexistente Controller: CORRECTA"
        );
    }

    // =========================================================
    // POST - GUARDAR USUARIO
    // =========================================================

    @Test
    void guardarUsuario_debeRetornarUsuarioGuardado() {

        when(usuarioService.guardarUsuario(usuario))
                .thenReturn(usuario);

        ResponseEntity<Usuario> respuesta =
                usuarioController.guardarUsuario(usuario);

        assertNotNull(respuesta);

        assertEquals(
                200,
                respuesta.getStatusCode().value()
        );

        assertNotNull(respuesta.getBody());

        assertEquals(
                1L,
                respuesta.getBody().getId()
        );

        assertEquals(
                "Sebastian",
                respuesta.getBody().getNombre()
        );

        assertEquals(
                "Trigunda",
                respuesta.getBody().getApellido()
        );

        assertEquals(
                "sebastian@gmail.com",
                respuesta.getBody().getCorreo()
        );

        assertEquals(
                "USUARIO",
                respuesta.getBody().getRol()
        );

        verify(usuarioService, times(1))
                .guardarUsuario(usuario);

        System.out.println(
                "✓ Prueba guardarUsuario Controller: CORRECTA"
        );
    }

    // =========================================================
    // PUT - ACTUALIZAR - EXISTE
    // =========================================================

    @Test
    void actualizarUsuario_debeRetornarUsuarioActualizado() {

        Long id = 1L;

        Usuario actualizado = new Usuario();

        actualizado.setId(1L);
        actualizado.setNombre("Sebastian Actualizado");
        actualizado.setApellido("Trigunda");
        actualizado.setTelefono("988888888");
        actualizado.setCorreo("sebastian.actualizado@gmail.com");
        actualizado.setPassword("654321");
        actualizado.setRol("ADMIN");

        when(usuarioService.actualizarUsuario(id, actualizado))
                .thenReturn(actualizado);

        ResponseEntity<Usuario> respuesta =
                usuarioController.actualizarUsuario(
                        id,
                        actualizado
                );

        assertNotNull(respuesta);

        assertEquals(
                200,
                respuesta.getStatusCode().value()
        );

        assertNotNull(respuesta.getBody());

        assertEquals(
                1L,
                respuesta.getBody().getId()
        );

        assertEquals(
                "Sebastian Actualizado",
                respuesta.getBody().getNombre()
        );

        assertEquals(
                "sebastian.actualizado@gmail.com",
                respuesta.getBody().getCorreo()
        );

        assertEquals(
                "ADMIN",
                respuesta.getBody().getRol()
        );

        verify(usuarioService, times(1))
                .actualizarUsuario(id, actualizado);

        System.out.println(
                "✓ Prueba actualizarUsuario existente Controller: CORRECTA"
        );
    }

    // =========================================================
    // PUT - ACTUALIZAR - NO EXISTE
    // =========================================================

    @Test
    void actualizarUsuario_debeRetornar404CuandoNoExiste() {

        Long id = 999L;

        when(usuarioService.actualizarUsuario(id, usuario))
                .thenReturn(null);

        ResponseEntity<Usuario> respuesta =
                usuarioController.actualizarUsuario(
                        id,
                        usuario
                );

        assertNotNull(respuesta);

        assertEquals(
                404,
                respuesta.getStatusCode().value()
        );

        assertNull(respuesta.getBody());

        verify(usuarioService, times(1))
                .actualizarUsuario(id, usuario);

        System.out.println(
                "✓ Prueba actualizarUsuario inexistente Controller: CORRECTA"
        );
    }

    // =========================================================
    // DELETE - EXISTE
    // =========================================================

    @Test
    void eliminarUsuario_debeRetornar204CuandoSeElimina() {

        Long id = 1L;

        when(usuarioService.eliminarUsuario(id))
                .thenReturn(true);

        ResponseEntity<Void> respuesta =
                usuarioController.eliminarUsuario(id);

        assertNotNull(respuesta);

        assertEquals(
                204,
                respuesta.getStatusCode().value()
        );

        assertNull(respuesta.getBody());

        verify(usuarioService, times(1))
                .eliminarUsuario(id);

        System.out.println(
                "✓ Prueba eliminarUsuario existente Controller: CORRECTA"
        );
    }

    // =========================================================
    // DELETE - NO EXISTE
    // =========================================================

    @Test
    void eliminarUsuario_debeRetornar404CuandoNoExiste() {

        Long id = 999L;

        when(usuarioService.eliminarUsuario(id))
                .thenReturn(false);

        ResponseEntity<Void> respuesta =
                usuarioController.eliminarUsuario(id);

        assertNotNull(respuesta);

        assertEquals(
                404,
                respuesta.getStatusCode().value()
        );

        assertNull(respuesta.getBody());

        verify(usuarioService, times(1))
                .eliminarUsuario(id);

        System.out.println(
                "✓ Prueba eliminarUsuario inexistente Controller: CORRECTA"
        );
    }

    // =========================================================
    // GET - BUSCAR POR CORREO - EXISTE
    // =========================================================

    @Test
    void buscarPorCorreo_debeRetornarUsuarioCuandoExiste() {

        String correo = "sebastian@gmail.com";

        when(usuarioService.buscarPorCorreo(correo))
                .thenReturn(Optional.of(usuario));

        ResponseEntity<Usuario> respuesta =
                usuarioController.buscarPorCorreo(correo);

        assertNotNull(respuesta);

        assertEquals(
                200,
                respuesta.getStatusCode().value()
        );

        assertNotNull(respuesta.getBody());

        assertEquals(
                "sebastian@gmail.com",
                respuesta.getBody().getCorreo()
        );

        assertEquals(
                "Sebastian",
                respuesta.getBody().getNombre()
        );

        verify(usuarioService, times(1))
                .buscarPorCorreo(correo);

        System.out.println(
                "✓ Prueba buscarPorCorreo existente Controller: CORRECTA"
        );
    }

    // =========================================================
    // GET - BUSCAR POR CORREO - NO EXISTE
    // =========================================================

    @Test
    void buscarPorCorreo_debeRetornar404CuandoNoExiste() {

        String correo = "noexiste@gmail.com";

        when(usuarioService.buscarPorCorreo(correo))
                .thenReturn(Optional.empty());

        ResponseEntity<Usuario> respuesta =
                usuarioController.buscarPorCorreo(correo);

        assertNotNull(respuesta);

        assertEquals(
                404,
                respuesta.getStatusCode().value()
        );

        assertNull(respuesta.getBody());

        verify(usuarioService, times(1))
                .buscarPorCorreo(correo);

        System.out.println(
                "✓ Prueba buscarPorCorreo inexistente Controller: CORRECTA"
        );
    }

    // =========================================================
    // POST - LOGIN CORRECTO
    // =========================================================

    @Test
    void login_debeRetornarUsuarioCuandoCredencialesCorrectas() {

        String correo = "sebastian@gmail.com";
        String password = "123456";

        when(usuarioService.login(correo, password))
                .thenReturn(Optional.of(usuario));

        ResponseEntity<Usuario> respuesta =
                usuarioController.login(usuario);

        assertNotNull(respuesta);

        assertEquals(
                200,
                respuesta.getStatusCode().value()
        );

        assertNotNull(respuesta.getBody());

        assertEquals(
                "sebastian@gmail.com",
                respuesta.getBody().getCorreo()
        );

        assertEquals(
                "Sebastian",
                respuesta.getBody().getNombre()
        );

        verify(usuarioService, times(1))
                .login(correo, password);

        System.out.println(
                "✓ Prueba login correcto Controller: CORRECTA"
        );
    }

    // =========================================================
    // POST - LOGIN INCORRECTO
    // =========================================================

    @Test
    void login_debeRetornar401CuandoCredencialesIncorrectas() {

        String correo = "sebastian@gmail.com";
        String password = "incorrecta";

        Usuario usuarioLogin = new Usuario();

        usuarioLogin.setCorreo(correo);
        usuarioLogin.setPassword(password);

        when(usuarioService.login(correo, password))
                .thenReturn(Optional.empty());

        ResponseEntity<Usuario> respuesta =
                usuarioController.login(usuarioLogin);

        assertNotNull(respuesta);

        assertEquals(
                401,
                respuesta.getStatusCode().value()
        );

        assertNull(respuesta.getBody());

        verify(usuarioService, times(1))
                .login(correo, password);

        System.out.println(
                "✓ Prueba login incorrecto Controller: CORRECTA"
        );
    }
}