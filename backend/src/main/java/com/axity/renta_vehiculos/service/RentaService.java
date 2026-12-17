package com.axity.renta_vehiculos.service;

import com.axity.renta_vehiculos.dto.DevolucionRequest;
import com.axity.renta_vehiculos.dto.RentaRequest;
import com.axity.renta_vehiculos.dto.RentaResponse;
import com.axity.renta_vehiculos.model.Cliente;
import com.axity.renta_vehiculos.model.EstadoRenta;
import com.axity.renta_vehiculos.model.EstadoVehiculo;
import com.axity.renta_vehiculos.model.Renta;
import com.axity.renta_vehiculos.model.Vehiculo;
import com.axity.renta_vehiculos.repository.ClienteRepository;
import com.axity.renta_vehiculos.repository.RentaRepository;
import com.axity.renta_vehiculos.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RentaService {

    private final RentaRepository rentaRepository;
    private final ClienteRepository clienteRepository;
    private final VehiculoRepository vehiculoRepository;

    @Transactional(readOnly = true)
    public List<RentaResponse> listar() {
        return rentaRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RentaResponse> listarActivas() {
        return rentaRepository.findByEstado(EstadoRenta.ACTIVE).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public RentaResponse crear(RentaRequest request, Long empleadoId) {
        if (request.fechaFin().isBefore(request.fechaInicio())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La fecha de fin no puede ser anterior a la fecha de inicio");
        }

        Cliente cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "El cliente no existe"));

        Vehiculo vehiculo = vehiculoRepository.findById(request.vehiculoId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "El vehiculo no existe"));

        if (vehiculo.getEstado() == EstadoVehiculo.MAINTENANCE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "El vehiculo esta en mantenimiento y no puede rentarse");
        }

        if (vehiculo.getEstado() != EstadoVehiculo.AVAILABLE
                || rentaRepository.existsByVehiculoIdAndEstado(vehiculo.getId(), EstadoRenta.ACTIVE)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "El vehiculo no esta disponible");
        }

        Renta renta = new Renta();
        renta.setCliente(cliente);
        renta.setVehiculo(vehiculo);
        renta.setEmpleadoId(empleadoId);
        renta.setFechaInicio(request.fechaInicio());
        renta.setFechaFin(request.fechaFin());
        renta.setTarifaAplicada(vehiculo.getTarifaDiaria());
        renta.setEstado(EstadoRenta.ACTIVE);

        vehiculo.setEstado(EstadoVehiculo.RENTED);
        vehiculoRepository.save(vehiculo);

        return toResponse(rentaRepository.save(renta));
    }

    @Transactional
    public RentaResponse devolver(Long id, DevolucionRequest request) {
        Renta renta = rentaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "La renta no existe"));

        if (renta.getEstado() != EstadoRenta.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "La renta no esta activa");
        }

        if (request.estadoVehiculo() == EstadoVehiculo.RENTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Al devolver, el vehiculo debe quedar AVAILABLE o MAINTENANCE");
        }

        LocalDate fechaDevolucion = request.fechaDevolucion() != null
                ? request.fechaDevolucion()
                : LocalDate.now();

        if (fechaDevolucion.isBefore(renta.getFechaInicio())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La fecha de devolucion no puede ser anterior al inicio de la renta");
        }

        renta.setFechaDevolucion(fechaDevolucion);
        renta.setEstado(EstadoRenta.COMPLETED);

        Vehiculo vehiculo = renta.getVehiculo();
        vehiculo.setEstado(request.estadoVehiculo());
        vehiculoRepository.save(vehiculo);

        return toResponse(rentaRepository.save(renta));
    }

    private BigDecimal calcularTotal(Renta renta) {
        LocalDate fin = renta.getFechaDevolucion() != null
                ? renta.getFechaDevolucion()
                : renta.getFechaFin();
        long dias = Math.max(1, ChronoUnit.DAYS.between(renta.getFechaInicio(), fin));
        return renta.getTarifaAplicada().multiply(BigDecimal.valueOf(dias));
    }

    private RentaResponse toResponse(Renta r) {
        Vehiculo v = r.getVehiculo();
        return new RentaResponse(
                r.getId(),
                r.getCliente().getId(),
                r.getCliente().getNombreCompleto(),
                v.getId(),
                v.getMarca() + " " + v.getModelo() + " (" + v.getPlacas() + ")",
                v.getEstado(),
                r.getEmpleadoId(),
                r.getFechaInicio(),
                r.getFechaFin(),
                r.getFechaDevolucion(),
                r.getTarifaAplicada(),
                calcularTotal(r),
                r.getEstado());
    }
}
