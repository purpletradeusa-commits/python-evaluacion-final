package com.axity.renta_vehiculos.repository;

import com.axity.renta_vehiculos.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
}
