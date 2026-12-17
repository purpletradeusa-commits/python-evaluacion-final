
-- =====================================================
-- PROYECTO: SISTEMA DE RENTA DE VEHICULOS
-- AXITY ACADEMIA JAVA Y PYTHON
-- ARCHIVO: 01_schema.sql
-- DESCRIPCION: Creacion de la estructura de la BD
-- =====================================================

-- 1. TABLA CLIENTE
CREATE TABLE cliente (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    direccion VARCHAR(250) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    telefono VARCHAR(20) NOT NULL
);

-- 2. TABLA CATEGORIA
CREATE TABLE categoria (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(200)
);

-- 3. TABLA EMPLEADO
CREATE TABLE empleado (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    numero_empleado VARCHAR(20) NOT NULL UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    telefono VARCHAR(20) NOT NULL
);

-- 4. TABLA USUARIO
CREATE TABLE usuario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empleado_id BIGINT NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    CONSTRAINT fk_usuario_empleado
        FOREIGN KEY (empleado_id)
        REFERENCES empleado(id)
        ON DELETE RESTRICT
);

-- 5. TABLA VEHICULO
CREATE TABLE vehiculo (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoria_id BIGINT NOT NULL,
    marca VARCHAR(60) NOT NULL,
    modelo VARCHAR(60) NOT NULL,
    anio SMALLINT NOT NULL,
    placas VARCHAR(15) NOT NULL UNIQUE,
    tarifa_diaria NUMERIC(10,2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',

    CONSTRAINT fk_vehiculo_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categoria(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_vehiculo_anio
        CHECK (anio BETWEEN 1900 AND 2100),

    CONSTRAINT chk_vehiculo_tarifa
        CHECK (tarifa_diaria > 0),

    CONSTRAINT chk_vehiculo_estado
        CHECK (estado IN ('AVAILABLE', 'RENTED', 'MAINTENANCE'))
);

-- 6. TABLA RENTA
CREATE TABLE renta (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id BIGINT NOT NULL,
    vehiculo_id BIGINT NOT NULL,
    empleado_id BIGINT NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    fecha_devolucion DATE,
    tarifa_aplicada NUMERIC(10,2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT fk_renta_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES cliente(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_renta_vehiculo
        FOREIGN KEY (vehiculo_id)
        REFERENCES vehiculo(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_renta_empleado
        FOREIGN KEY (empleado_id)
        REFERENCES empleado(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_renta_fechas
        CHECK (fecha_fin >= fecha_inicio),

    CONSTRAINT chk_renta_devolucion
        CHECK (
            fecha_devolucion IS NULL
            OR fecha_devolucion >= fecha_inicio
        ),

    CONSTRAINT chk_renta_tarifa
        CHECK (tarifa_aplicada > 0),

    CONSTRAINT chk_renta_estado
        CHECK (estado IN ('ACTIVE', 'COMPLETED', 'CANCELLED'))
);
-- 6.1 REGLA DE NEGOCIO: un vehiculo solo puede tener UNA renta activa a la vez
CREATE UNIQUE INDEX ux_renta_activa_vehiculo
    ON renta(vehiculo_id)
    WHERE estado = 'ACTIVE';
    
-- 7. INDICES PARA CONSULTAS FRECUENTES
CREATE INDEX idx_renta_cliente ON renta(cliente_id);
CREATE INDEX idx_renta_vehiculo ON renta(vehiculo_id);
CREATE INDEX idx_renta_empleado ON renta(empleado_id);
CREATE INDEX idx_renta_estado ON renta(estado);
CREATE INDEX idx_vehiculo_categoria ON vehiculo(categoria_id);

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
