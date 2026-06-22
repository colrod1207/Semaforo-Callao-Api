const estado = require('../data/estado');

/*
 * En producción: tabla calidad_aire @ semaforo_callao 192.168.100.30
 */

const calidadAireRepository = {

    getLecturas: () => {
        // MySQL: SELECT s.ubicacion, l.co2_ppm, l.pm25_ugm3, l.no2_ugm3, l.indice_aqi,
        //        l.registrado_en FROM sensores s
        //        JOIN lecturas_sensor l ON s.id_sensor = l.id_sensor
        //        WHERE s.tipo = 'SENSOR_CALIDAD_AIRE'
        //        ORDER BY l.registrado_en DESC
        return estado.sensores
            .filter(s => s.tipo === 'SENSOR_CALIDAD_AIRE')
            .map(s => ({
                ubicacion:     s.ubicacion,
                ip:            s.ip,
                estado_sensor: s.estado,
                ultima_lectura: s.ultima_lectura,
                ...s.datos
            }));
    },

    getLecturaPorUbicacion: (ubicacion) => {
        // MySQL: SELECT * FROM sensores s JOIN lecturas_sensor l ON s.id_sensor=l.id_sensor
        //        WHERE s.tipo='SENSOR_CALIDAD_AIRE' AND s.ubicacion=?
        const sensor = estado.sensores.find(
            s => s.tipo === 'SENSOR_CALIDAD_AIRE' &&
                 s.ubicacion.toLowerCase() === ubicacion.toLowerCase()
        );
        if (!sensor) return null;
        return { ubicacion: sensor.ubicacion, ip: sensor.ip, ultima_lectura: sensor.ultima_lectura, ...sensor.datos };
    },

    registrarLectura: (ubicacion, { co2_ppm, pm25_ugm3, no2_ugm3 }) => {
        // MySQL: INSERT INTO calidad_aire(id_sensor, co2_ppm, pm25_ugm3, no2_ugm3, indice_aqi, registrado_en)
        //        VALUES(?, ?, ?, ?, ?, NOW())
        const sensor = estado.sensores.find(
            s => s.tipo === 'SENSOR_CALIDAD_AIRE' &&
                 s.ubicacion.toLowerCase() === ubicacion.toLowerCase()
        );
        if (!sensor) return null;

        const indice_aqi = pm25_ugm3 <= 15 ? 'BUENO' : pm25_ugm3 <= 35 ? 'MODERADO' : 'MALO';

        sensor.datos          = { co2_ppm, pm25_ugm3, no2_ugm3, indice_aqi };
        sensor.ultima_lectura  = new Date().toISOString();
        estado.mqttProcesados++;

        return { ubicacion: sensor.ubicacion, ...sensor.datos, ultima_lectura: sensor.ultima_lectura };
    },

    getPromedioGlobal: () => {
        // MySQL: SELECT AVG(co2_ppm), AVG(pm25_ugm3), AVG(no2_ugm3) FROM calidad_aire
        //        WHERE registrado_en >= NOW() - INTERVAL 1 HOUR
        const sensores = estado.sensores.filter(s => s.tipo === 'SENSOR_CALIDAD_AIRE');
        const n = sensores.length;
        return {
            co2_ppm_promedio:   Math.round(sensores.reduce((a, s) => a + s.datos.co2_ppm,    0) / n),
            pm25_ugm3_promedio: parseFloat((sensores.reduce((a, s) => a + s.datos.pm25_ugm3, 0) / n).toFixed(1)),
            no2_ugm3_promedio:  Math.round(sensores.reduce((a, s) => a + s.datos.no2_ugm3,   0) / n)
        };
    }
};

module.exports = calidadAireRepository;
