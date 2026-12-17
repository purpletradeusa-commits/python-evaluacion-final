package com.axity.renta_vehiculos.service;

import com.axity.renta_vehiculos.dto.VehiculoRequest;
import com.axity.renta_vehiculos.dto.VehiculoResponse;
import com.axity.renta_vehiculos.model.Categoria;
import com.axity.renta_vehiculos.model.EstadoVehiculo;
import com.axity.renta_vehiculos.model.Vehiculo;
import com.axity.renta_vehiculos.repository.CategoriaRepository;
import com.axity.renta_vehiculos.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehiculoService {

    private final VehiculoRepository vehiculoRepository;
    private final CategoriaRepository categoriaRepository;

    @Transactional(readOnly = true)
    public List<VehiculoResponse> listar() {
        return vehiculoRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VehiculoResponse> listarDisponibles() {
        return vehiculoRepository.findByEstado(EstadoVehiculo.AVAILABLE).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public VehiculoResponse crear(VehiculoRequest request) {
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "La categoria no existe"));

        if (vehiculoRepository.existsByPlacas(request.placas())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Ya existe un vehiculo con esas placas");
        }

        Vehiculo vehiculo = new Vehiculo();
        vehiculo.setCategoria(categoria);
        vehiculo.setMarca(request.marca());
        vehiculo.setModelo(request.modelo());
        vehiculo.setAnio(request.anio());
        vehiculo.setPlacas(request.placas());
        vehiculo.setTarifaDiaria(request.tarifaDiaria());
        vehiculo.setEstado(EstadoVehiculo.AVAILABLE);

        return toResponse(vehiculoRepository.save(vehiculo));
    }

    private VehiculoResponse toResponse(Vehiculo v) {
        return new VehiculoResponse(
                v.getId(),
                v.getCategoria().getId(),
                v.getCategoria().getNombre(),
                v.getMarca(),
                v.getModelo(),
                v.getAnio(),
                v.getPlacas(),
                v.getTarifaDiaria(),
                v.getEstado());
    }
}