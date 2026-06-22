// Capa de datos en memoria — simula MySQL 8.4 @ 192.168.100.30
// En producción: reemplazar cada acceso por consultas con mysql2/promise
// Base de datos: semaforo_callao

const estado = {

    // Tabla: intersecciones
    interseccion: {
        id_interseccion:         1,
        nombre:                  'Av. Elmer Faucett × Av. Argentina',
        distrito:                'Bellavista',
        provincia:               'Callao',
        latitud:                 -12.0487,
        longitud:                -77.1147,
        velocidad_maxima_kmh:    40,
        flujo_diario_estimado:   58000,
        estado:                  'OPERATIVO',
        creado_en:               '2026-01-15T08:00:00.000Z'
    },

    // Tabla: estado_semaforo
    semaforo: {
        id_interseccion:       1,
        fase_actual:           'VERDE_FAUCETT',
        modo_emergencia:       false,
        tiempo_restante_fase:  25,
        vehiculos_por_minuto:  140,
        ciclo_activo:          true,
        ultimo_ajuste:         new Date().toISOString()
    },

    // Tabla: fases_semaforo
    fases: [
        { id_fase: 1, codigo: 'VERDE_FAUCETT',    descripcion: 'Verde Eje Faucett / Rojo Eje Argentina', duracion_segundos: 45, orden: 1 },
        { id_fase: 2, codigo: 'AMBAR_FAUCETT',    descripcion: 'Ámbar Eje Faucett (transición)',          duracion_segundos: 5,  orden: 2 },
        { id_fase: 3, codigo: 'VERDE_ARGENTINA',  descripcion: 'Rojo Eje Faucett / Verde Eje Argentina', duracion_segundos: 30, orden: 3 },
        { id_fase: 4, codigo: 'AMBAR_ARGENTINA',  descripcion: 'Ámbar Eje Argentina (transición)',        duracion_segundos: 5,  orden: 4 },
        { id_fase: 5, codigo: 'ROJO_TOTAL',       descripcion: 'ROJO TOTAL — Modo Emergencia',            duracion_segundos: 0,  orden: 5 }
    ],

    // Tabla: sensores (36 dispositivos IoT de campo — 192.168.10.0/24)
    sensores: [
        // Cámaras IP con visión computacional (4)
        { id_sensor: 1,  tipo: 'CAMARA_IP',           ubicacion: 'Norte', ip: '192.168.10.11', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { vehiculos_detectados: 38, clasificacion: { motos: 8, autos: 22, camiones: 8 } } },
        { id_sensor: 2,  tipo: 'CAMARA_IP',           ubicacion: 'Sur',   ip: '192.168.10.12', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { vehiculos_detectados: 32, clasificacion: { motos: 6, autos: 20, camiones: 6 } } },
        { id_sensor: 3,  tipo: 'CAMARA_IP',           ubicacion: 'Este',  ip: '192.168.10.13', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { vehiculos_detectados: 44, clasificacion: { motos: 10, autos: 28, camiones: 6 } } },
        { id_sensor: 4,  tipo: 'CAMARA_IP',           ubicacion: 'Oeste', ip: '192.168.10.14', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { vehiculos_detectados: 26, clasificacion: { motos: 5, autos: 17, camiones: 4 } } },
        // Sensores inductivos vehiculares (8)
        { id_sensor: 5,  tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Norte-Carril-1', ip: '192.168.10.15', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: false, velocidad_kmh: 0 } },
        { id_sensor: 6,  tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Norte-Carril-2', ip: '192.168.10.16', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: true,  velocidad_kmh: 35 } },
        { id_sensor: 7,  tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Sur-Carril-1',   ip: '192.168.10.17', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: true,  velocidad_kmh: 28 } },
        { id_sensor: 8,  tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Sur-Carril-2',   ip: '192.168.10.18', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: false, velocidad_kmh: 0 } },
        { id_sensor: 9,  tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Este-Carril-1',  ip: '192.168.10.19', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: true,  velocidad_kmh: 40 } },
        { id_sensor: 10, tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Este-Carril-2',  ip: '192.168.10.20', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: false, velocidad_kmh: 0 } },
        { id_sensor: 11, tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Oeste-Carril-1', ip: '192.168.10.21', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: false, velocidad_kmh: 0 } },
        { id_sensor: 12, tipo: 'SENSOR_INDUCTIVO',    ubicacion: 'Oeste-Carril-2', ip: '192.168.10.22', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { presencia_vehiculo: true,  velocidad_kmh: 22 } },
        // Controladores semafóricos Swarco NTCIP-1202 (4)
        { id_sensor: 13, tipo: 'CONTROLADOR_SWARCO',  ubicacion: 'Norte', ip: '192.168.10.23', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase_local: 'VERDE', segundos_restantes: 25 } },
        { id_sensor: 14, tipo: 'CONTROLADOR_SWARCO',  ubicacion: 'Sur',   ip: '192.168.10.24', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase_local: 'VERDE', segundos_restantes: 25 } },
        { id_sensor: 15, tipo: 'CONTROLADOR_SWARCO',  ubicacion: 'Este',  ip: '192.168.10.25', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase_local: 'ROJO',  segundos_restantes: 25 } },
        { id_sensor: 16, tipo: 'CONTROLADOR_SWARCO',  ubicacion: 'Oeste', ip: '192.168.10.26', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase_local: 'ROJO',  segundos_restantes: 25 } },
        // Semáforos peatonales (8)
        { id_sensor: 17, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Norte-1', ip: '192.168.10.27', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'ROJO_PEATONAL' } },
        { id_sensor: 18, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Norte-2', ip: '192.168.10.28', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'ROJO_PEATONAL' } },
        { id_sensor: 19, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Sur-1',   ip: '192.168.10.29', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'ROJO_PEATONAL' } },
        { id_sensor: 20, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Sur-2',   ip: '192.168.10.30', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'ROJO_PEATONAL' } },
        { id_sensor: 21, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Este-1',  ip: '192.168.10.31', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'VERDE_PEATONAL' } },
        { id_sensor: 22, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Este-2',  ip: '192.168.10.32', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'VERDE_PEATONAL' } },
        { id_sensor: 23, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Oeste-1', ip: '192.168.10.33', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'VERDE_PEATONAL' } },
        { id_sensor: 24, tipo: 'SEMAFORO_PEATONAL',   ubicacion: 'Peatonal-Oeste-2', ip: '192.168.10.34', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { fase: 'VERDE_PEATONAL' } },
        // Sensores acústicos de sirenas (4) — umbral detección: >= 100 dB
        { id_sensor: 25, tipo: 'SENSOR_ACUSTICO',     ubicacion: 'Norte', ip: '192.168.10.35', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { nivel_db: 45, sirena_detectada: false } },
        { id_sensor: 26, tipo: 'SENSOR_ACUSTICO',     ubicacion: 'Sur',   ip: '192.168.10.36', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { nivel_db: 48, sirena_detectada: false } },
        { id_sensor: 27, tipo: 'SENSOR_ACUSTICO',     ubicacion: 'Este',  ip: '192.168.10.37', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { nivel_db: 52, sirena_detectada: false } },
        { id_sensor: 28, tipo: 'SENSOR_ACUSTICO',     ubicacion: 'Oeste', ip: '192.168.10.38', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { nivel_db: 43, sirena_detectada: false } },
        // Sensores de calidad de aire CO2/PM2.5/NO2 (4)
        { id_sensor: 29, tipo: 'SENSOR_CALIDAD_AIRE', ubicacion: 'Norte', ip: '192.168.10.39', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { co2_ppm: 420, pm25_ugm3: 18.5, no2_ugm3: 42, indice_aqi: 'BUENO' } },
        { id_sensor: 30, tipo: 'SENSOR_CALIDAD_AIRE', ubicacion: 'Sur',   ip: '192.168.10.40', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { co2_ppm: 435, pm25_ugm3: 22.1, no2_ugm3: 48, indice_aqi: 'MODERADO' } },
        { id_sensor: 31, tipo: 'SENSOR_CALIDAD_AIRE', ubicacion: 'Este',  ip: '192.168.10.41', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { co2_ppm: 415, pm25_ugm3: 16.8, no2_ugm3: 38, indice_aqi: 'BUENO' } },
        { id_sensor: 32, tipo: 'SENSOR_CALIDAD_AIRE', ubicacion: 'Oeste', ip: '192.168.10.42', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { co2_ppm: 428, pm25_ugm3: 20.3, no2_ugm3: 45, indice_aqi: 'BUENO' } },
        // Controladores de paneles de mensajería VMS (4)
        { id_sensor: 33, tipo: 'PANEL_VMS',           ubicacion: 'Norte', ip: '192.168.10.43', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { mensaje_actual: 'FLUJO NORMAL - VEL MAX 40 KM/H', brillo: 80 } },
        { id_sensor: 34, tipo: 'PANEL_VMS',           ubicacion: 'Sur',   ip: '192.168.10.44', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { mensaje_actual: 'FLUJO NORMAL - VEL MAX 40 KM/H', brillo: 80 } },
        { id_sensor: 35, tipo: 'PANEL_VMS',           ubicacion: 'Este',  ip: '192.168.10.45', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { mensaje_actual: 'FLUJO NORMAL - VEL MAX 40 KM/H', brillo: 80 } },
        { id_sensor: 36, tipo: 'PANEL_VMS',           ubicacion: 'Oeste', ip: '192.168.10.46', estado: 'ACTIVO', ultima_lectura: new Date().toISOString(), datos: { mensaje_actual: 'FLUJO NORMAL - VEL MAX 40 KM/H', brillo: 80 } }
    ],

    // Tabla: emergencias — historial pre-cargado
    historialEmergencias: [
        {
            id_emergencia:    1,
            unidad:           'SAMU-07',
            tipo:             'AMBULANCIA',
            hospital_destino: 'Hospital San José',
            distancia_km:     2.1,
            detectado_en:     '2026-06-22T07:30:00.000Z',
            restablecido_en:  '2026-06-22T07:31:45.000Z',
            duracion_segundos: 105,
            sensor_detector:  'SENSOR_ACUSTICO-Norte'
        },
        {
            id_emergencia:    2,
            unidad:           'PNP-FAUCETT-03',
            tipo:             'PATRULLA_PNP',
            hospital_destino: null,
            distancia_km:     null,
            detectado_en:     '2026-06-22T11:15:00.000Z',
            restablecido_en:  '2026-06-22T11:16:30.000Z',
            duracion_segundos: 90,
            sensor_detector:  'SENSOR_ACUSTICO-Sur'
        }
    ],

    // Emergencia actualmente activa (null = sin emergencia)
    emergenciaActiva: null,

    // Tabla: estadisticas_trafico
    estadisticasDelDia: {
        fecha:                        new Date().toISOString().split('T')[0],
        vehiculos_total:              24560,
        vehiculos_hora_punta_manana:  8200,
        vehiculos_hora_punta_tarde:   9100,
        tiempo_espera_promedio_seg:   45,
        ajustes_de_fase:              320,
        emergencias_procesadas:       2,
        mensajes_mqtt_enviados:       115200
    },

    // Historial de vehículos registrados en esta sesión
    historialVehiculos: [],

    // Contador de mensajes MQTT procesados en esta sesión
    mqttProcesados: 0,

    // Timestamp de inicio del servidor
    inicioServidor: new Date().toISOString()
};

module.exports = estado;
