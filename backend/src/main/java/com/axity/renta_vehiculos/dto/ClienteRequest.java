package com.axity.renta_vehiculos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ClienteRequest(
        @NotBlank @Size(max = 150) String nombreCompleto,
        @NotBlank @Size(max = 250) String direccion,
        @NotNull @Past LocalDate fechaNacimiento,
        @NotBlank @Size(max = 20) String telefono
) {
}
