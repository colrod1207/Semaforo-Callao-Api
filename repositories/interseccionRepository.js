const estado = require('../data/estado');

/*
 * En producción: tabla intersecciones @ semaforo_callao 192.168.100.30
 */

const interseccionRepository = {

    getInfo: () => {
        // MySQL: SELECT i.*, COUNT(s.id_sensor) AS total_sensores,
        //        SUM(CASE WHEN s.estado='ACTIVO' THEN 1 ELSE 0 END) AS sensores_activos
        //        FROM intersecciones i
        //        LEFT JOIN sensores s ON i.id_interseccion = s.id_interseccion
        //        WHERE i.id_interseccion = 1 GROUP BY i.id_interseccion
        const totalSensores  = estado.sensores.length;
        const sensoresActivos = estado.sensores.filter(s => s.estado === 'ACTIVO').length;

        return {
            ...estado.interseccion,
            total_sensores:   totalSensores,
            sensores_activos: sensoresActivos,
            sensores_offline: totalSensores - sensoresActivos,
            hospitales_proximos: [
                { nombre: 'Hospital San José',           distancia_km: 2.1 },
                { nombre: 'Hospital Alberto Barton Thompson', distancia_km: 3.4 }
            ],
            flujo_diario_real: estado.estadisticasDelDia.vehiculos_total,
            arquitectura_red: {
                subred_iot:      '192.168.10.0/24',
                subred_monitoreo:'192.168.20.0/24',
                subred_datacenter:'192.168.100.0/24',
                protocolo_enrutamiento: 'RIPv2',
                topologia_wan: 'Hub-and-Spoke'
            }
        };
    }
};

module.exports = interseccionRepository;
