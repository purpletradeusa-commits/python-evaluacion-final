package com.axity.renta_vehiculos.dto;

import com.axity.renta_vehiculos.model.EstadoVehiculo;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record DevolucionRequest(
        LocalDate fechaDevolucion,
        @NotNull EstadoVehiculo estadoVehiculo
) {
}