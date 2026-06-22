const estado = require('../data/estado');

/*
 * En producción: tablas estadisticas_trafico + lecturas_sensor @ 192.168.100.30
 */

const traficoRepository = {

    getFlujoActual: () => {
        // MySQL: SELECT SUM(vehiculos_detectados) AS total, AVG(velocidad_kmh) AS velocidad_promedio
        //        FROM lecturas_sensor WHERE registrado_en >= NOW() - INTERVAL 1 MINUTE

        const camaras    = estado.sensores.filter(s => s.tipo === 'CAMARA_IP');
        const inductivos = estado.sensores.filter(s => s.tipo === 'SENSOR_INDUCTIVO');

        const vehiculosPorCamara = camaras.map(c => ({
            punto:    c.ubicacion,
            total:    c.datos.vehiculos_detectados,
            motos:    c.datos.clasificacion.motos,
            autos:    c.datos.clasificacion.autos,
            camiones: c.datos.clasificacion.camiones
        }));

        const vehiculosActivos = inductivos.filter(s => s.datos.presencia_vehiculo).length;
        const velocidadPromedio = inductivos
            .filter(s => s.datos.presencia_vehiculo)
            .reduce((sum, s) => sum + s.datos.velocidad_kmh, 0) / (vehiculosActivos || 1);

        return {
            vehiculos_por_minuto:     estado.semaforo.vehiculos_por_minuto,
            carriles_con_vehiculo:    vehiculosActivos,
            velocidad_promedio_kmh:   Math.round(velocidadPromedio),
            nivel_congestion:         vehiculosActivos >= 5 ? 'ALTO' : vehiculosActivos >= 3 ? 'MEDIO' : 'BAJO',
            detalle_por_punto:        vehiculosPorCamara,
            timestamp:                new Date().toISOString()
        };
    },

    getEstadisticas: () => {
        // MySQL: SELECT * FROM estadisticas_trafico WHERE fecha = CURDATE()
        //        AND id_interseccion = 1
        return estado.estadisticasDelDia;
    },

    registrarVehiculo: ({ tipo_vehiculo, punto_entrada, velocidad_kmh, carril }) => {
        // MySQL: INSERT INTO lecturas_sensor(id_sensor, tipo_vehiculo, velocidad_kmh,
        //        carril, registrado_en) VALUES(?, ?, ?, ?, NOW())

        const registro = {
            id:             estado.historialVehiculos.length + 1,
            tipo_vehiculo:  tipo_vehiculo  || 'AUTO',
            punto_entrada:  punto_entrada  || 'Norte',
            velocidad_kmh:  velocidad_kmh  || 30,
            carril:         carril         || 1,
            registrado_en:  new Date().toISOString()
        };

        estado.historialVehiculos.push(registro);
        estado.estadisticasDelDia.vehiculos_total++;
        estado.semaforo.vehiculos_por_minuto = Math.min(
            estado.semaforo.vehiculos_por_minuto + 1, 200
        );

        return registro;
    },

    getHistorial: (limit = 20) => {
        // MySQL: SELECT * FROM lecturas_sensor ORDER BY registrado_en DESC LIMIT ?
        return estado.historialVehiculos.slice(-limit).reverse();
    }
};

module.exports = traficoRepository;
