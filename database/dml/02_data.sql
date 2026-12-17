-- =====================================================
-- PROYECTO: SISTEMA DE RENTA DE VEHICULOS
-- AXITY ACADEMIA JAVA Y PYTHON
-- ARCHIVO: 02_data.sql
-- DESCRIPCION: Datos iniciales y de prueba
-- Credenciales de prueba: admin01 / Empleado123
--                         empleado02 / Empleado123
-- =====================================================

-- Extension para cifrar contrasenas con bcrypt
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. CATEGORIAS
INSERT INTO categoria (nombre, descripcion) VALUES
    ('Economico', 'Vehiculos compactos de bajo consumo'),
    ('Sedan',     'Vehiculos de cuatro puertas para viajes comodos'),
    ('SUV',       'Vehiculos amplios para familia o carretera');

-- 2. EMPLEADOS
INSERT INTO empleado (numero_empleado, nombre_completo, fecha_nacimiento, telefono) VALUES
    ('EMP-001', 'Laura Mendoza Rios',  '1990-04-12', '4431000001'),
    ('EMP-002', 'Carlos Ramirez Soto', '1993-09-25', '4431000002');

-- 3. USUARIOS (contrasena cifrada con bcrypt: Empleado123)
INSERT INTO usuario (empleado_id, username, password_hash) VALUES
    ((SELECT id FROM empleado WHERE numero_empleado = 'EMP-001'),
     'admin01',
     crypt('Empleado123', gen_salt('bf', 10))),
    ((SELECT id FROM empleado WHERE numero_empleado = 'EMP-002'),
     'empleado02',
     crypt('Empleado123', gen_salt('bf', 10)));

-- 4. CLIENTES
INSERT INTO cliente (nombre_completo, direccion, fecha_nacimiento, telefono) VALUES
    ('Ana Lopez Garcia',       'Av. Madero 120, Morelia, Michoacan',  '1988-02-14', '4432000001'),
    ('Jorge Hernandez Perez',  'Calle Hidalgo 45, Tarimbaro, Mich.',  '1985-11-03', '4432000002'),
    ('Maria Torres Vega',      'Blvd. Garcia de Leon 300, Morelia',   '1995-07-21', '4432000003');

-- 5. VEHICULOS
INSERT INTO vehiculo (categoria_id, marca, modelo, anio, placas, tarifa_diaria, estado) VALUES
    ((SELECT id FROM categoria WHERE nombre = 'Economico'), 'Nissan',     'March',   2023, 'ABC-001', 450.00, 'AVAILABLE'),
    ((SELECT id FROM categoria WHERE nombre = 'Economico'), 'Chevrolet',  'Aveo',    2022, 'ABC-002', 420.00, 'RENTED'),
    ((SELECT id FROM categoria WHERE nombre = 'Sedan'),     'Toyota',     'Corolla', 2024, 'DEF-003', 700.00, 'AVAILABLE'),
    ((SELECT id FROM categoria WHERE nombre = 'Sedan'),     'Volkswagen', 'Jetta',   2021, 'DEF-004', 650.00, 'MAINTENANCE'),
    ((SELECT id FROM categoria WHERE nombre = 'SUV'),       'Honda',      'CR-V',    2024, 'GHI-005', 1100.00, 'AVAILABLE'),
    ((SELECT id FROM categoria WHERE nombre = 'SUV'),       'Mazda',      'CX-5',    2023, 'GHI-006', 1050.00, 'AVAILABLE');

-- 6. RENTAS
-- Renta COMPLETADA (ya devuelta)
INSERT INTO renta (cliente_id, vehiculo_id, empleado_id, fecha_inicio, fecha_fin, fecha_devolucion, tarifa_aplicada, estado) VALUES
    ((SELECT id FROM cliente  WHERE nombre_completo = 'Jorge Hernandez Perez'),
     (SELECT id FROM vehiculo WHERE placas = 'DEF-003'),
     (SELECT id FROM empleado WHERE numero_empleado = 'EMP-001'),
     '2026-12-10', '2026-12-12', '2026-12-12', 700.00, 'COMPLETED');

-- Renta ACTIVA (el vehiculo ABC-002 esta en estado RENTED)
INSERT INTO renta (cliente_id, vehiculo_id, empleado_id, fecha_inicio, fecha_fin, fecha_devolucion, tarifa_aplicada, estado) VALUES
    ((SELECT id FROM cliente  WHERE nombre_completo = 'Ana Lopez Garcia'),
     (SELECT id FROM vehiculo WHERE placas = 'ABC-002'),
     (SELECT id FROM empleado WHERE numero_empleado = 'EMP-002'),
     '2026-12-15', '2026-12-18', NULL, 420.00, 'ACTIVE');

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================