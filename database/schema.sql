-- ============================================================
-- BASE DE DATOS: semaforo_callao
-- Motor: MySQL 8.4  |  Servidor BD: 192.168.100.30
-- Proyecto: Sistema de Semáforo Inteligente Faucett x Argentina
-- ============================================================

CREATE DATABASE IF NOT EXISTS semaforo_callao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE semaforo_callao;

-- ------------------------------------------------------------
-- Tabla 1: intersecciones
-- ------------------------------------------------------------
CREATE TABLE intersecciones (
    id_interseccion       INT           AUTO_INCREMENT PRIMARY KEY,
    nombre                VARCHAR(120)  NOT NULL,
    distrito              VARCHAR(60)   NOT NULL,
    provincia             VARCHAR(60)   NOT NULL,
    latitud               DECIMAL(9,6)  NOT NULL,
    longitud              DECIMAL(9,6)  NOT NULL,
    velocidad_maxima_kmh  INT           DEFAULT 40,
    flujo_diario_estimado INT           DEFAULT 0,
    estado                ENUM('OPERATIVO','MANTENIMIENTO','INACTIVO') DEFAULT 'OPERATIVO',
    creado_en             DATETIME      DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Tabla 2: fases_semaforo
-- ------------------------------------------------------------
CREATE TABLE fases_semaforo (
    id_fase              INT          AUTO_INCREMENT PRIMARY KEY,
    codigo               VARCHAR(30)  NOT NULL UNIQUE,
    descripcion          VARCHAR(120) NOT NULL,
    duracion_segundos    INT          NOT NULL,
    orden                INT          NOT NULL
);

-- ------------------------------------------------------------
-- Tabla 3: estado_semaforo
-- ------------------------------------------------------------
CREATE TABLE estado_semaforo (
    id_estado            INT         AUTO_INCREMENT PRIMARY KEY,
    id_interseccion      INT         NOT NULL,
    fase_actual          VARCHAR(30) NOT NULL DEFAULT 'VERDE_FAUCETT',
    modo_emergencia      TINYINT(1)  NOT NULL DEFAULT 0,
    tiempo_restante_fase INT         NOT NULL DEFAULT 45,
    vehiculos_por_minuto INT         NOT NULL DEFAULT 0,
    ciclo_activo         TINYINT(1)  NOT NULL DEFAULT 1,
    ultimo_ajuste        DATETIME    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_interseccion) REFERENCES intersecciones(id_interseccion)
);

-- ------------------------------------------------------------
-- Tabla 4: sensores
-- ------------------------------------------------------------
CREATE TABLE sensores (
    id_sensor        INT         AUTO_INCREMENT PRIMARY KEY,
    id_interseccion  INT         NOT NULL,
    tipo             ENUM('CAMARA_IP','SENSOR_INDUCTIVO','CONTROLADOR_SWARCO',
                          'SEMAFORO_PEATONAL','SENSOR_ACUSTICO',
                          'SENSOR_CALIDAD_AIRE','PANEL_VMS') NOT NULL,
    ubicacion        VARCHAR(40) NOT NULL,
    ip               VARCHAR(15) NOT NULL UNIQUE,
    estado           ENUM('ACTIVO','INACTIVO','FALLA') DEFAULT 'ACTIVO',
    instalado_en     DATETIME    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_interseccion) REFERENCES intersecciones(id_interseccion)
);

-- ------------------------------------------------------------
-- Tabla 5: lecturas_sensor
-- ------------------------------------------------------------
CREATE TABLE lecturas_sensor (
    id_lectura      BIGINT       AUTO_INCREMENT PRIMARY KEY,
    id_sensor       INT          NOT NULL,
    datos_json      JSON         NOT NULL,
    registrado_en   DATETIME(3)  DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_sensor_tiempo (id_sensor, registrado_en),
    FOREIGN KEY (id_sensor) REFERENCES sensores(id_sensor)
);

-- ------------------------------------------------------------
-- Tabla 6: emergencias
-- ------------------------------------------------------------
CREATE TABLE emergencias (
    id_emergencia     INT          AUTO_INCREMENT PRIMARY KEY,
    id_interseccion   INT          NOT NULL,
    unidad            VARCHAR(40)  NOT NULL,
    tipo              ENUM('AMBULANCIA','PATRULLA_PNP','BOMBEROS','OTRO') DEFAULT 'AMBULANCIA',
    hospital_destino  VARCHAR(80),
    distancia_km      DECIMAL(4,1),
    sensor_detector   VARCHAR(40),
    detectado_en      DATETIME(3)  DEFAULT CURRENT_TIMESTAMP(3),
    restablecido_en   DATETIME(3),
    duracion_segundos INT,
    FOREIGN KEY (id_interseccion) REFERENCES intersecciones(id_interseccion)
);

-- ------------------------------------------------------------
-- Tabla 7: estadisticas_trafico
-- ------------------------------------------------------------
CREATE TABLE estadisticas_trafico (
    id_estadistica             INT      AUTO_INCREMENT PRIMARY KEY,
    id_interseccion            INT      NOT NULL,
    fecha                      DATE     NOT NULL,
    vehiculos_total            INT      DEFAULT 0,
    vehiculos_hora_punta_manana INT     DEFAULT 0,
    vehiculos_hora_punta_tarde INT      DEFAULT 0,
    tiempo_espera_promedio_seg INT      DEFAULT 0,
    ajustes_de_fase            INT      DEFAULT 0,
    emergencias_procesadas     INT      DEFAULT 0,
    mensajes_mqtt_enviados     BIGINT   DEFAULT 0,
    UNIQUE KEY uq_interseccion_fecha (id_interseccion, fecha),
    FOREIGN KEY (id_interseccion) REFERENCES intersecciones(id_interseccion)
);

-- ------------------------------------------------------------
-- Tabla 8: calidad_aire
-- ------------------------------------------------------------
CREATE TABLE calidad_aire (
    id_lectura      BIGINT       AUTO_INCREMENT PRIMARY KEY,
    id_sensor       INT          NOT NULL,
    co2_ppm         DECIMAL(7,1) NOT NULL,
    pm25_ugm3       DECIMAL(6,1) NOT NULL,
    no2_ugm3        DECIMAL(6,1) NOT NULL,
    indice_aqi      ENUM('BUENO','MODERADO','MALO','MUY_MALO') DEFAULT 'BUENO',
    registrado_en   DATETIME(3)  DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_sensor_tiempo (id_sensor, registrado_en),
    FOREIGN KEY (id_sensor) REFERENCES sensores(id_sensor)
);

-- ------------------------------------------------------------
-- Tabla 9: vms_mensajes
-- ------------------------------------------------------------
CREATE TABLE vms_mensajes (
    id_mensaje      INT          AUTO_INCREMENT PRIMARY KEY,
    id_sensor       INT          NOT NULL,
    mensaje         VARCHAR(80)  NOT NULL,
    brillo          INT          DEFAULT 80,
    enviado_en      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_sensor) REFERENCES sensores(id_sensor)
);

-- ============================================================
-- DATOS SEMILLA (SEED)
-- ============================================================

INSERT INTO intersecciones (nombre, distrito, provincia, latitud, longitud, velocidad_maxima_kmh, flujo_diario_estimado)
VALUES ('Av. Elmer Faucett × Av. Argentina', 'Bellavista', 'Callao', -12.048700, -77.114700, 40, 58000);

INSERT INTO fases_semaforo (codigo, descripcion, duracion_segundos, orden) VALUES
('VERDE_FAUCETT',   'Verde Eje Faucett / Rojo Eje Argentina', 45, 1),
('AMBAR_FAUCETT',   'Ámbar Eje Faucett (transición)',          5,  2),
('VERDE_ARGENTINA', 'Rojo Eje Faucett / Verde Eje Argentina', 30, 3),
('AMBAR_ARGENTINA', 'Ámbar Eje Argentina (transición)',        5,  4),
('ROJO_TOTAL',      'ROJO TOTAL — Modo Emergencia',            0,  5);

INSERT INTO estado_semaforo (id_interseccion, fase_actual, modo_emergencia, tiempo_restante_fase, vehiculos_por_minuto)
VALUES (1, 'VERDE_FAUCETT', 0, 45, 140);

INSERT INTO sensores (id_interseccion, tipo, ubicacion, ip) VALUES
(1,'CAMARA_IP',           'Norte',          '192.168.10.11'),
(1,'CAMARA_IP',           'Sur',            '192.168.10.12'),
(1,'CAMARA_IP',           'Este',           '192.168.10.13'),
(1,'CAMARA_IP',           'Oeste',          '192.168.10.14'),
(1,'SENSOR_INDUCTIVO',    'Norte-Carril-1', '192.168.10.15'),
(1,'SENSOR_INDUCTIVO',    'Norte-Carril-2', '192.168.10.16'),
(1,'SENSOR_INDUCTIVO',    'Sur-Carril-1',   '192.168.10.17'),
(1,'SENSOR_INDUCTIVO',    'Sur-Carril-2',   '192.168.10.18'),
(1,'SENSOR_INDUCTIVO',    'Este-Carril-1',  '192.168.10.19'),
(1,'SENSOR_INDUCTIVO',    'Este-Carril-2',  '192.168.10.20'),
(1,'SENSOR_INDUCTIVO',    'Oeste-Carril-1', '192.168.10.21'),
(1,'SENSOR_INDUCTIVO',    'Oeste-Carril-2', '192.168.10.22'),
(1,'CONTROLADOR_SWARCO',  'Norte',          '192.168.10.23'),
(1,'CONTROLADOR_SWARCO',  'Sur',            '192.168.10.24'),
(1,'CONTROLADOR_SWARCO',  'Este',           '192.168.10.25'),
(1,'CONTROLADOR_SWARCO',  'Oeste',          '192.168.10.26'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Norte-1','192.168.10.27'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Norte-2','192.168.10.28'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Sur-1', '192.168.10.29'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Sur-2', '192.168.10.30'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Este-1','192.168.10.31'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Este-2','192.168.10.32'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Oeste-1','192.168.10.33'),
(1,'SEMAFORO_PEATONAL',   'Peatonal-Oeste-2','192.168.10.34'),
(1,'SENSOR_ACUSTICO',     'Norte',          '192.168.10.35'),
(1,'SENSOR_ACUSTICO',     'Sur',            '192.168.10.36'),
(1,'SENSOR_ACUSTICO',     'Este',           '192.168.10.37'),
(1,'SENSOR_ACUSTICO',     'Oeste',          '192.168.10.38'),
(1,'SENSOR_CALIDAD_AIRE', 'Norte',          '192.168.10.39'),
(1,'SENSOR_CALIDAD_AIRE', 'Sur',            '192.168.10.40'),
(1,'SENSOR_CALIDAD_AIRE', 'Este',           '192.168.10.41'),
(1,'SENSOR_CALIDAD_AIRE', 'Oeste',          '192.168.10.42'),
(1,'PANEL_VMS',           'Norte',          '192.168.10.43'),
(1,'PANEL_VMS',           'Sur',            '192.168.10.44'),
(1,'PANEL_VMS',           'Este',           '192.168.10.45'),
(1,'PANEL_VMS',           'Oeste',          '192.168.10.46');

INSERT INTO estadisticas_trafico (id_interseccion, fecha, vehiculos_total, vehiculos_hora_punta_manana, vehiculos_hora_punta_tarde, tiempo_espera_promedio_seg, ajustes_de_fase, emergencias_procesadas, mensajes_mqtt_enviados)
VALUES (1, CURDATE(), 24560, 8200, 9100, 45, 320, 2, 115200);

INSERT INTO emergencias (id_interseccion, unidad, tipo, hospital_destino, distancia_km, sensor_detector, detectado_en, restablecido_en, duracion_segundos) VALUES
(1, 'SAMU-07',       'AMBULANCIA',  'Hospital San José',              2.1, 'SENSOR_ACUSTICO-Norte', '2026-06-22 07:30:00', '2026-06-22 07:31:45', 105),
(1, 'PNP-FAUCETT-03','PATRULLA_PNP', NULL,                            NULL,'SENSOR_ACUSTICO-Sur',   '2026-06-22 11:15:00', '2026-06-22 11:16:30', 90);
