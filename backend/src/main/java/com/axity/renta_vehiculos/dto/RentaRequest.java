package com.axity.renta_vehiculos.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record RentaRequest(
        @NotNull Long clienteId,
        @NotNull Long vehiculoId,
        @NotNull Long empleadoId,
        @NotNull LocalDate fechaInicio,
        @NotNull LocalDate fechaFin
) {
}