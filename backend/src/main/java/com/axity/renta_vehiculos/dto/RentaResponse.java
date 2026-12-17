package com.axity.renta_vehiculos.dto;

import com.axity.renta_vehiculos.model.EstadoRenta;
import com.axity.renta_vehiculos.model.EstadoVehiculo;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RentaResponse(
        Long id,
        Long clienteId,
        String cliente,
        Long vehiculoId,
        String vehiculo,
        EstadoVehiculo estadoVehiculo,
        Long empleadoId,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        LocalDate fechaDevolucion,
        BigDecimal tarifaAplicada,
        BigDecimal total,
        EstadoRenta estado
) {
}
