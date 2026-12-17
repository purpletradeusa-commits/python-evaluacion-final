# Sistema de Renta de Vehiculos

Evaluacion final - AXITY Academia Java y Python

**Autor:** J. Guadalupe Gonzalez Hernandez

Sistema web para gestionar clientes, vehiculos y operaciones de renta de una empresa de renta de vehiculos: disponibilidad, renta, devolucion y reportes basicos, con autenticacion mediante JWT.

> **Estado de la entrega: base de datos, backend y frontend en Angular funcionales y probados manualmente. Se ejecutaron 2 pruebas unitarias automatizadas con Maven (`RentaVehiculosApplicationTests` y `JwtServiceTest`).** (ver la seccion *Pendientes y limitaciones*).

---

## 1. Herramientas utilizadas

| Componente | Version |
|---|---|
| Java | 21 (Temurin) |
| Maven | Maven Wrapper incluido (`mvnw`) |
| Spring Boot | 4.2.0 |
| Spring Data JPA / Hibernate | Hibernate ORM 7.4 |
| Spring Security | Incluido en Spring Boot 4.2.0 |
| JWT | JJWT 0.12.6 |
| Servidor embebido | Tomcat 11 |
| Base de datos | PostgreSQL 17 |
| Contenedores | Docker / Docker Compose (solo para la base de datos) |
| Lombok | Gestionado por Spring Boot |
| Frontend | Angular 22.3.2 (standalone components) |
| Node.js / npm | Node 26.13.0 / npm 11.20.0 |
| Control de versiones | Git / GitHub |

## 2. Estructura del repositorio

```
## 2. Estructura del repositorio

```text
.
|-- compose.yaml                    # PostgreSQL 17 en Docker
|-- database/
|   |-- ddl/01_schema.sql           # Estructura de la base de datos
|   `-- dml/02_data.sql             # Datos iniciales y de prueba
|-- backend/                        # Proyecto Java / Maven
|   `-- src/main/java/com/axity/renta_vehiculos/
|       |-- controller/             # Endpoints REST
|       |-- service/                # Reglas de negocio
|       |-- repository/             # Acceso a datos (Spring Data JPA)
|       |-- model/                  # Entidades JPA y enums
|       |-- dto/                    # Objetos de entrada y salida de la API
|       |-- security/               # JWT y configuracion de seguridad
|       `-- exception/              # Manejo centralizado de errores
|-- frontend/                       # Proyecto Angular 22
|   `-- src/app/                    # Componentes, servicios, guard e interceptor
`-- docs/
    `-- documentacion_tecnica.md    # Requerimientos, reglas y pseudocodigo
```
```

## 3. Configuracion

### 3.1 Requisitos previos
- Java 21
- Docker Desktop (en ejecucion)
- Git

### 3.2 Base de datos
Los datos de conexion estan en `compose.yaml` y en `backend/src/main/resources/application.properties`:

| Dato | Valor |
|---|---|
| Host / puerto | `localhost:5432` |
| Base de datos | `postgres` |
| Usuario | `postgres` |
| Contrasena | `admin123` |

### 3.3 Configuracion del backend
`backend/src/main/resources/application.properties` incluye:

- `server.port=8081` (el puerto 8080 estaba ocupado en el equipo de desarrollo).
- `spring.jpa.hibernate.ddl-auto=validate`: Hibernate solo **valida** que las entidades coincidan con las tablas; el esquema se controla con el archivo DDL.
- `app.jwt.secret` y `app.jwt.expiration-minutes`: clave de firma y vigencia (120 min) del token. La clave es solo de prueba.

## 4. Forma de ejecucion

### 4.1 Levantar la base de datos
Desde la raiz del repositorio:

```bash
docker compose up -d
docker compose ps
```

El contenedor `java-python-final-project` debe aparecer como `healthy`.

### 4.2 Crear las tablas y cargar los datos
En **PowerShell (Windows)**:

```powershell
Get-Content database\ddl\01_schema.sql | docker exec -i java-python-final-project psql -U postgres -d postgres
Get-Content database\dml\02_data.sql | docker exec -i java-python-final-project psql -U postgres -d postgres
```

En **Linux / macOS**:

```bash
docker exec -i java-python-final-project psql -U postgres -d postgres < database/ddl/01_schema.sql
docker exec -i java-python-final-project psql -U postgres -d postgres < database/dml/02_data.sql
```

El DDL debe ejecutarse **antes** que el DML. El DML crea la extension `pgcrypto` para cifrar las contrasenas con bcrypt.

### 4.3 Ejecutar el backend
```bash
cd backend
./mvnw spring-boot:run        # Windows: .\mvnw spring-boot:run
```

La API queda disponible en `http://localhost:8081`.

### 4.4 Usuarios de prueba

| Usuario | Contrasena | Rol |
|---|---|---|
| `admin01` | `Empleado123` | EMPLOYEE |
| `empleado02` | `Empleado123` | EMPLOYEE |

## 5. Explicacion general del sistema

Un cliente solicita un vehiculo de forma presencial. El empleado inicia sesion, consulta la disponibilidad, registra la renta con un periodo y, al finalizar, registra la devolucion indicando en que estado regresa el vehiculo.

```
Cliente -> Seleccion de vehiculo -> Disponibilidad -> Renta -> Devolucion -> Liberacion del vehiculo
```

### 5.1 Reglas de negocio implementadas
1. Solo se puede rentar un vehiculo en estado `AVAILABLE`.
2. Un vehiculo en `MAINTENANCE` (fallas mecanicas) no se puede rentar.
3. Un vehiculo con una renta `ACTIVE` no puede asignarse a otra renta. Se valida en el servicio **y** en la base de datos con un indice unico parcial (`ux_renta_activa_vehiculo`).
4. La fecha de fin no puede ser anterior a la de inicio.
5. Al crear la renta, el vehiculo pasa a `RENTED` y se guarda la tarifa vigente (`tarifa_aplicada`).
6. Al devolver, la renta pasa a `COMPLETED` y el empleado indica si el vehiculo queda `AVAILABLE` o `MAINTENANCE`. No puede quedar `RENTED`.
7. La fecha de devolucion no puede ser anterior al inicio; si no se envia, se usa la fecha actual.
8. El empleado que registra la renta se toma del **token JWT**, no se envia en la peticion.

### 5.2 Decisiones de diseno
- **El total no se guarda en la base de datos:** se calcula como `dias x tarifa_aplicada`, con minimo de 1 dia. Si la renta ya fue devuelta cuenta hasta la fecha de devolucion; si sigue activa, hasta la fecha fin prevista.
- **`tarifa_aplicada` en la renta:** si la tarifa del vehiculo cambia despues, las rentas anteriores conservan su precio.
- **`usuario` separado de `empleado`:** los datos de la persona quedan aparte de las credenciales de acceso.
- **Defensa en dos capas:** las reglas importantes se validan en el servicio (mensajes claros) y en la base de datos (restricciones `CHECK`, llaves foraneas e indice unico parcial).
- **Rol unico `EMPLOYEE`:** todos los endpoints, salvo el login, exigen ese rol.

## 6. Modelo de datos

```mermaid
erDiagram
    EMPLEADO ||--|| USUARIO : "tiene credenciales"
    EMPLEADO ||--o{ RENTA : "registra"
    CLIENTE ||--o{ RENTA : "realiza"
    VEHICULO ||--o{ RENTA : "se renta en"
    CATEGORIA ||--o{ VEHICULO : "clasifica"

    EMPLEADO {
        bigint id PK
        varchar numero_empleado UK
        varchar nombre_completo
        date fecha_nacimiento
        varchar telefono
    }
    USUARIO {
        bigint id PK
        bigint empleado_id FK
        varchar username UK
        varchar password_hash
    }
    CLIENTE {
        bigint id PK
        varchar nombre_completo
        varchar direccion
        date fecha_nacimiento
        varchar telefono
    }
    CATEGORIA {
        bigint id PK
        varchar nombre UK
        varchar descripcion
    }
    VEHICULO {
        bigint id PK
        bigint categoria_id FK
        varchar marca
        varchar modelo
        smallint anio
        varchar placas UK
        numeric tarifa_diaria
        varchar estado
    }
    RENTA {
        bigint id PK
        bigint cliente_id FK
        bigint vehiculo_id FK
        bigint empleado_id FK
        date fecha_inicio
        date fecha_fin
        date fecha_devolucion
        numeric tarifa_aplicada
        varchar estado
    }
```

### Estados del vehiculo

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE : alta del vehiculo
    AVAILABLE --> RENTED : registrar renta
    RENTED --> AVAILABLE : devolucion sin danos
    RENTED --> MAINTENANCE : devolucion con fallas
```

## 7. Arquitectura y patrones de diseno

```mermaid
flowchart LR
    A[Cliente HTTP] --> B[JwtAuthFilter]
    B --> C[Controller]
    C --> D[Service]
    D --> E[Repository]
    E --> F[(PostgreSQL)]
```

| Patron / practica | Donde se aplica | Para que sirve |
|---|---|---|
| **Arquitectura en capas** | `controller` -> `service` -> `repository` | Cada capa tiene una sola responsabilidad: HTTP, reglas de negocio y acceso a datos. |
| **DTO** | paquete `dto` (records de Java) | La API no expone las entidades directamente y permite validar la entrada. |
| **Repository** | Interfaces de Spring Data JPA | Abstrae el acceso a la base de datos; Spring genera la implementacion. |
| **Inyeccion de dependencias** | Constructores con `@RequiredArgsConstructor` | Reduce el acoplamiento y facilita las pruebas. |
| **Cadena de filtros (Chain of Responsibility)** | `JwtAuthFilter` en Spring Security | Cada peticion pasa por el filtro que valida el token antes de llegar al controlador. |
| **Manejo centralizado de errores** | `GlobalExceptionHandler` (`@RestControllerAdvice`) | Respuestas de error consistentes en JSON con mensaje claro. |
| **Enums para estados** | `EstadoVehiculo`, `EstadoRenta` | Solo se permiten los estados definidos (coinciden con los `CHECK` de la base). |

Principios SOLID aplicados: responsabilidad unica (una clase por capa y por funcion) e inversion de dependencias (los servicios dependen de interfaces de repositorio).

## 8. Seguridad (JWT)

1. `POST /api/auth/login` recibe usuario y contrasena, los compara con el hash bcrypt de la tabla `usuario` y devuelve un token JWT firmado (HS256).
2. El cliente envia el token en cada peticion: `Authorization: Bearer <token>`.
3. `JwtAuthFilter` valida el token y asigna el rol `EMPLOYEE`.
4. Sin token valido, la API responde **401**.

## 9. Endpoints

| Metodo | Ruta | Descripcion | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Iniciar sesion y obtener el token | No |
| GET | `/api/clientes` | Listar clientes | Si |
| POST | `/api/clientes` | Registrar cliente | Si |
| GET | `/api/vehiculos` | Listar vehiculos | Si |
| GET | `/api/vehiculos/disponibles` | Disponibilidad: vehiculos `AVAILABLE` | Si |
| POST | `/api/vehiculos` | Registrar vehiculo | Si |
| GET | `/api/rentas` | Reporte: rentas realizadas | Si |
| GET | `/api/rentas/activas` | Reporte: rentas activas | Si |
| POST | `/api/rentas` | Registrar renta | Si |
| PUT | `/api/rentas/{id}/devolucion` | Registrar devolucion | Si |

Los reportes del enunciado se cubren asi: **rentas realizadas** (`/api/rentas`), **rentas activas** (`/api/rentas/activas`) y **disponibilidad de vehiculos** (`/api/vehiculos/disponibles`).

## 10. Como probar la aplicacion (PowerShell)

**1. Iniciar sesion y guardar el token**
```powershell
$t = (Invoke-RestMethod -Method Post -Uri http://localhost:8081/api/auth/login -ContentType "application/json" -Body '{"username":"admin01","password":"Empleado123"}').token
$h = @{ Authorization = "Bearer $t" }
```

**2. Consultar clientes y disponibilidad**
```powershell
Invoke-RestMethod -Uri http://localhost:8081/api/clientes -Headers $h
Invoke-RestMethod -Uri http://localhost:8081/api/vehiculos/disponibles -Headers $h
```

**3. Registrar una renta** (cliente 2, vehiculo 1)
```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8081/api/rentas -Headers $h -ContentType "application/json" -Body '{"clienteId":2,"vehiculoId":1,"fechaInicio":"2026-12-16","fechaFin":"2026-12-19"}'
```

**4. Registrar la devolucion** (cambiar `4` por el `id` que devuelva el paso anterior)
```powershell
Invoke-RestMethod -Method Put -Uri http://localhost:8081/api/rentas/4/devolucion -Headers $h -ContentType "application/json" -Body '{"fechaDevolucion":"2026-12-18","estadoVehiculo":"AVAILABLE"}'
```

**5. Casos que deben ser rechazados**
- Rentar el vehiculo 2 (`ABC-002`, ya rentado) -> `409 Conflict`.
- Rentar el vehiculo 4 (`DEF-004`, en mantenimiento) -> `409 Conflict`.
- Cualquier endpoint sin token -> `401`.

### Datos iniciales (DML)
- 3 categorias: Economico, Sedan, SUV.
- 6 vehiculos: 4 disponibles, 1 rentado (`ABC-002`) y 1 en mantenimiento (`DEF-004`).
- 3 clientes, 2 empleados con usuario, 1 renta activa y 1 renta completada.

## 11. Pendientes y limitaciones

Lo que **no esta terminado o no funciona** en esta entrega:

- **- Frontend Angular implementado con login JWT, clientes, vehiculos, rentas, devoluciones y reportes. Se usa ChangeDetectorRef para refrescar tablas en Angular 22..
- **Pruebas unitarias:** no se implementaron pruebas automatizadas. Las reglas de negocio se validaron manualmente.
- **Clientes y vehiculos:** solo se pueden listar y crear; no hay edicion ni eliminacion.
- **- Categorias: el frontend usa las 3 categorias iniciales (1=Economico, 2=Sedan, 3=SUV) porque no hay endpoint GET /api/categorias.
- **Estado `CANCELLED`:** existe en la base de datos, pero ningun endpoint lo utiliza.
- **Empleado:** no existe una entidad `Empleado` en Java; el empleado se identifica por su id numerico tomado del token.
- **Version de Node:** en el equipo de desarrollo hay Node 26 y el examen recomienda Node 24 LTS.

## 12. Requerimientos cubiertos

- Gestion de clientes (alta y consulta).
- Gestion de vehiculos (alta, consulta y estado).
- Registro de rentas y devoluciones con actualizacion del estado del vehiculo.
- Consulta de disponibilidad.
- Reportes: rentas realizadas, rentas activas y disponibilidad.
- Autenticacion con JWT y rol `EMPLOYEE`.
- Validacion de datos de entrada y manejo centralizado de errores.
- Base de datos relacional con archivos DDL y DML.
- Control de versiones con Git y base de datos en Docker.

## 13. Ejecucion del frontend (Angular 22)

```powershell
cd frontend
npx ng serve --port 4200
