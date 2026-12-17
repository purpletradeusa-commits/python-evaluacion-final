package com.axity.renta_vehiculos.dto;

import java.time.LocalDate;

public record ClienteResponse(
        Long id,
        String nombreCompleto,
        String direccion,
        LocalDate fechaNacimiento,
        String telefono
) {
}
