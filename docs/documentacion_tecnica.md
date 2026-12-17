# Documentacion tecnica previa y requerimientos

Proyecto: Sistema de Renta de Vehiculos - AXITY Academia Java y Python
Autor: J. Guadalupe Gonzalez Hernandez

## 1. Requerimientos funcionales

1. Autenticacion de empleados mediante JWT (rol EMPLOYEE).
2. Gestion de clientes: listar y registrar clientes (nombre completo, direccion, fecha de nacimiento, telefono).
3. Gestion de vehiculos: listar, consultar disponibles y registrar vehiculos (categoria, marca, modelo, anio, placas, tarifa diaria, estado).
4. Consulta de disponibilidad: vehiculos en estado AVAILABLE.
5. Registro de rentas: relacionar cliente, vehiculo, empleado (desde JWT) y periodo (fecha inicio, fecha fin).
6. Registro de devoluciones: cerrar renta activa, asignar fecha de devolucion y actualizar estado del vehiculo (AVAILABLE o MAINTENANCE).
7. Reportes basicos: rentas realizadas, rentas activas y disponibilidad de vehiculos.
8. Manejo centralizado de errores y validacion de datos de entrada.

## 2. Requerimientos no funcionales

- Backend en Java 21 con Maven y Spring Boot 4.2.0.
- Base de datos relacional PostgreSQL 17 ejecutada localmente con Docker Compose.
- Frontend en Angular 22 (componentes standalone).
- Separacion de responsabilidades por capas (controller, service, repository).
- Uso de DTOs, principios SOLID y manejo centralizado de errores.
- Control de versiones con Git.

## 3. Casos de uso principales

1. Iniciar sesion: el empleado envia usuario y contrasena y recibe un token JWT.
2. Registrar cliente: el empleado captura los datos del cliente.
3. Registrar vehiculo: el empleado asigna categoria, placas, tarifa y estado inicial AVAILABLE.
4. Consultar disponibilidad: el empleado visualiza los vehiculos AVAILABLE.
5. Registrar renta: el empleado selecciona cliente, vehiculo disponible y fechas.
6. Registrar devolucion: el empleado indica fecha de devolucion y estado final del vehiculo.
7. Consultar reportes: el empleado revisa rentas realizadas, rentas activas y vehiculos disponibles.

## 4. Modelo de datos (resumen)

Entidades principales:
- EMPLEADO (id, numero_empleado, nombre_completo, fecha_nacimiento, telefono)
- USUARIO (id, empleado_id, username, password_hash)
- CLIENTE (id, nombre_completo, direccion, fecha_nacimiento, telefono)
- CATEGORIA (id, nombre, descripcion)
- VEHICULO (id, categoria_id, marca, modelo, anio, placas, tarifa_diaria, estado)
- RENTA (id, cliente_id, vehiculo_id, empleado_id, fecha_inicio, fecha_fin, fecha_devolucion, tarifa_aplicada, estado)

Relaciones:
- USUARIO 1:1 EMPLEADO
- RENTA N:1 CLIENTE
- RENTA N:1 VEHICULO
- RENTA N:1 EMPLEADO
- VEHICULO N:1 CATEGORIA

Restricciones clave en BD:
- CHECK en estados de vehiculo (AVAILABLE, RENTED, MAINTENANCE) y renta (ACTIVE, COMPLETED, CANCELLED).
- CHECK en fechas (fecha_fin >= fecha_inicio; fecha_devolucion >= fecha_inicio si existe).
- CHECK tarifa > 0 y anio entre 1900 y 2100.
- Indice unico parcial ux_renta_activa_vehiculo para impedir dos rentas ACTIVE del mismo vehiculo.

## 5. Reglas de negocio y algoritmos

### 5.1 Registrar renta

Pseudocodigo:
INICIO
  SI fechaFin < fechaInicio -> responder 400 Bad Request
  BUSCAR cliente por clienteId; SI no existe -> 404 Not Found
  BUSCAR vehiculo por vehiculoId; SI no existe -> 404 Not Found
  SI vehiculo.estado == MAINTENANCE -> 409 Conflict
  SI vehiculo.estado != AVAILABLE O existe renta ACTIVE para vehiculo -> 409 Conflict
  CREAR renta con estado ACTIVE, tarifaAplicada = vehiculo.tarifaDiaria, empleadoId = token JWT
  CAMBIAR vehiculo.estado = RENTED
  GUARDAR vehiculo y renta
  CALCULAR total = max(1, dias entre fechaInicio y fechaFin) * tarifaAplicada
  RESPONDER renta creada
FIN

### 5.2 Registrar devolucion

Pseudocodigo:
INICIO
  BUSCAR renta por id; SI no existe -> 404 Not Found
  SI renta.estado != ACTIVE -> 409 Conflict
  SI estadoVehiculo solicitado == RENTED -> 400 Bad Request
  fechaDevolucion = request.fechaDevolucion O fecha actual
  SI fechaDevolucion < renta.fechaInicio -> 400 Bad Request
  ACTUALIZAR renta.fechaDevolucion = fechaDevolucion
  ACTUALIZAR renta.estado = COMPLETED
  ACTUALIZAR vehiculo.estado = estadoVehiculo (AVAILABLE o MAINTENANCE)
  GUARDAR vehiculo y renta
  RESPONDER renta actualizada
FIN

### 5.3 Calculo del total

Pseudocodigo:
INICIO
  fin = fechaDevolucion si no es nula; si no, fechaFin
  dias = max(1, dias entre fechaInicio y fin)
  total = dias * tarifaAplicada
  RESPONDER total
FIN

## 6. Seguridad

- Autenticacion stateless con JWT firmado con HS256.
- Login en POST /api/auth/login valida contrasena con BCrypt.
- JwtAuthFilter extrae Authorization: Bearer <token>, valida firma y asigna ROLE_EMPLOYEE.
- Endpoints protegidos responden 401 sin token valido.
- En Angular, auth.interceptor.ts adjunta el token y auth.guard.ts impide el acceso sin sesion.

## 7. Arquitectura y patrones

- Backend en capas: controller -> service -> repository -> PostgreSQL.
- DTOs (records) para desacoplar API de entidades.
- Repository (Spring Data JPA) para acceso a datos.
- Inyeccion de dependencias por constructor.
- Manejo centralizado de errores con @RestControllerAdvice.
- Frontend Angular standalone: servicios inyectables, interceptor funcional y guard funcional.

## 8. Estrategia de pruebas

- Pruebas unitarias de JwtService (generacion y validacion de token).
- Prueba de carga de contexto de Spring Boot (RentaVehiculosApplicationTests).
- Pruebas manuales documentadas en README.md (flujo completo en Angular y casos de error 401/409).

## 9. Evidencias y limitaciones conocidas

Ver seccion 11 del README.md (Pendientes y limitaciones).
