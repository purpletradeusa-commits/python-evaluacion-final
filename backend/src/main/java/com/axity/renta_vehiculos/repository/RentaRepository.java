package com.axity.renta_vehiculos.repository;

import com.axity.renta_vehiculos.model.EstadoRenta;
import com.axity.renta_vehiculos.model.Renta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentaRepository extends JpaRepository<Renta, Long> {

    List<Renta> findByEstado(EstadoRenta estado);

    boolean existsByVehiculoIdAndEstado(Long vehiculoId, EstadoRenta estado);
}