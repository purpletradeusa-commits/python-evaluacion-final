package com.axity.renta_vehiculos.dto;

import com.axity.renta_vehiculos.model.EstadoVehiculo;

import java.math.BigDecimal;

public record VehiculoResponse(
        Long id,
        Long categoriaId,
        String categoria,
        String marca,
        String modelo,
        Short anio,
        String placas,
        BigDecimal tarifaDiaria,
        EstadoVehiculo estado
) {
}