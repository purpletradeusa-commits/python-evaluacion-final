package com.axity.renta_vehiculos.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            "ClaveSecretaSoloParaElExamenAxity2026-CambiarEnProduccion",
            120
    );

    @Test
    void generaYValidaTokenConDatosDelEmpleado() {
        String token = jwtService.generarToken(7L, "admin01");
        assertNotNull(token);

        AuthUser usuario = jwtService.validar(token);
        assertEquals(7L, usuario.empleadoId());
        assertEquals("admin01", usuario.username());
    }
}
