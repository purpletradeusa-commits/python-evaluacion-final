package com.axity.renta_vehiculos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record VehiculoRequest(
        @NotNull Long categoriaId,
        @NotBlank @Size(max = 60) String marca,
        @NotBlank @Size(max = 60) String modelo,
        @NotNull @Min(1900) @Max(2100) Short anio,
        @NotBlank @Size(max = 15) String placas,
        @NotNull @DecimalMin("0.01") BigDecimal tarifaDiaria
) {
}