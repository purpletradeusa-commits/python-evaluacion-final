package com.axity.renta_vehiculos.controller;

import com.axity.renta_vehiculos.dto.DevolucionRequest;
import com.axity.renta_vehiculos.dto.RentaRequest;
import com.axity.renta_vehiculos.dto.RentaResponse;
import com.axity.renta_vehiculos.security.AuthUser;
import com.axity.renta_vehiculos.service.RentaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rentas")
@RequiredArgsConstructor
public class RentaController {

    private final RentaService rentaService;

    @GetMapping
    public List<RentaResponse> listar() {
        return rentaService.listar();
    }

    @GetMapping("/activas")
    public List<RentaResponse> listarActivas() {
        return rentaService.listarActivas();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RentaResponse crear(@Valid @RequestBody RentaRequest request,
                               @AuthenticationPrincipal AuthUser usuario) {
        return rentaService.crear(request, usuario.empleadoId());
    }

    @PutMapping("/{id}/devolucion")
    public RentaResponse devolver(@PathVariable Long id,
                                  @Valid @RequestBody DevolucionRequest request) {
        return rentaService.devolver(id, request);
    }
}
