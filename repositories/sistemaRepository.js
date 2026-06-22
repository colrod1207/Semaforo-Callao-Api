const estado = require('../data/estado');

/*
 * Métricas operativas del Servidor APP (192.168.100.50)
 */

const sistemaRepository = {

    getSalud: () => {
        // Comprueba que todos los subsistemas respondan
        const sensoresActivos  = estado.sensores.filter(s => s.estado === 'ACTIVO').length;
        const totalSensores    = estado.sensores.length;
        const hayEmergencia    = estado.semaforo.modo_emergencia;

        return {
            estado_general:  sensoresActivos === totalSensores ? 'SALUDABLE' : 'DEGRADADO',
            servidor_app:    { ip: '192.168.100.50', estado: 'ACTIVO', puerto: 3000 },
            base_datos:      { ip: '192.168.100.30', motor: 'MySQL 8.4', estado: 'SIMULADO' },
            greengrass:      { ip: '192.168.100.40', estado: 'ACTIVO' },
            dns:             { ip: '192.168.100.10', estado: 'ACTIVO' },
            sensores_iot:    { activos: sensoresActivos, total: totalSensores, cobertura_pct: Math.round((sensoresActivos / totalSensores) * 100) },
            modo_emergencia: hayEmergencia,
            aws_iot_core:    { region: 'sa-east-1', estado: 'SIMULADO', latencia_ms: 95 },
            timestamp:       new Date().toISOString()
        };
    },

    getMetricas: () => {
        // Métricas operativas de esta sesión
        const inicio     = new Date(estado.inicioServidor);
        const ahora      = new Date();
        const uptimeSeg  = Math.round((ahora - inicio) / 1000);

        return {
            version:               '1.0.0',
            uptime_segundos:       uptimeSeg,
            uptime_formateado:     `${Math.floor(uptimeSeg / 3600)}h ${Math.floor((uptimeSeg % 3600) / 60)}m ${uptimeSeg % 60}s`,
            inicio_servidor:       estado.inicioServidor,
            mensajes_mqtt_sesion:  estado.mqttProcesados,
            mensajes_mqtt_hoy:     estado.estadisticasDelDia.mensajes_mqtt_enviados,
            emergencias_hoy:       estado.estadisticasDelDia.emergencias_procesadas,
            ajustes_fase_hoy:      estado.estadisticasDelDia.ajustes_de_fase,
            vehiculos_registrados: estado.historialVehiculos.length,
            fase_actual:           estado.semaforo.fase_actual,
            modo_emergencia:       estado.semaforo.modo_emergencia,
            frecuencia_recalculo:  '30 segundos',
            latencia_emergencia_ms: 380,
            umbral_latencia_ms:    500,
            timestamp:             ahora.toISOString()
        };
    }
};

module.exports = sistemaRepository;
