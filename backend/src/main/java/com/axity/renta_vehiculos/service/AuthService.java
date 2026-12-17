package com.axity.renta_vehiculos.service;

import com.axity.renta_vehiculos.dto.LoginRequest;
import com.axity.renta_vehiculos.dto.LoginResponse;
import com.axity.renta_vehiculos.model.Usuario;
import com.axity.renta_vehiculos.repository.UsuarioRepository;
import com.axity.renta_vehiculos.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByUsername(request.username())
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Usuario o contrasena incorrectos"));

        String token = jwtService.generarToken(usuario.getEmpleadoId(), usuario.getUsername());
        return new LoginResponse(token, usuario.getUsername(), usuario.getEmpleadoId());
    }
}
