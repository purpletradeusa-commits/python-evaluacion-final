package com.axity.renta_vehiculos.service;

import com.axity.renta_vehiculos.dto.ClienteRequest;
import com.axity.renta_vehiculos.dto.ClienteResponse;
import com.axity.renta_vehiculos.model.Cliente;
import com.axity.renta_vehiculos.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    @Transactional(readOnly = true)
    public List<ClienteResponse> listar() {
        return clienteRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ClienteResponse crear(ClienteRequest request) {
        Cliente cliente = new Cliente();
        cliente.setNombreCompleto(request.nombreCompleto());
        cliente.setDireccion(request.direccion());
        cliente.setFechaNacimiento(request.fechaNacimiento());
        cliente.setTelefono(request.telefono());
        return toResponse(clienteRepository.save(cliente));
    }

    private ClienteResponse toResponse(Cliente c) {
        return new ClienteResponse(
                c.getId(),
                c.getNombreCompleto(),
                c.getDireccion(),
                c.getFechaNacimiento(),
                c.getTelefono());
    }
}
