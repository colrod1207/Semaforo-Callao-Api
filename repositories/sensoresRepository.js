const estado = require('../data/estado');

/*
 * En producción: tablas sensores + lecturas_sensor @ semaforo_callao 192.168.100.30
 */

const sensoresRepository = {

    getTodos: () => {
        // MySQL: SELECT * FROM sensores WHERE id_interseccion = 1 ORDER BY id_sensor
        return estado.sensores;
    },

    getById: (id) => {
        // MySQL: SELECT * FROM sensores WHERE id_sensor = ?
        return estado.sensores.find(s => s.id_sensor === id) || null;
    },

    getPorTipo: (tipo) => {
        // MySQL: SELECT * FROM sensores WHERE tipo = ? AND id_interseccion = 1
        return estado.sensores.filter(s => s.tipo === tipo.toUpperCase());
    },

    getTiposDisponibles: () => {
        // MySQL: SELECT DISTINCT tipo, COUNT(*) as cantidad FROM sensores GROUP BY tipo
        const grupos = {};
        estado.sensores.forEach(s => {
            if (!grupos[s.tipo]) grupos[s.tipo] = { tipo: s.tipo, cantidad: 0, activos: 0 };
            grupos[s.tipo].cantidad++;
            if (s.estado === 'ACTIVO') grupos[s.tipo].activos++;
        });
        return Object.values(grupos);
    },

    registrarLectura: (id, nuevosDatos) => {
        // MySQL: UPDATE sensores SET ultima_lectura=NOW() WHERE id_sensor=?;
        //        INSERT INTO lecturas_sensor(id_sensor, datos_json, registrado_en)
        //        VALUES(?, ?, NOW());
        const sensor = estado.sensores.find(s => s.id_sensor === id);
        if (!sensor) return null;

        sensor.datos         = { ...sensor.datos, ...nuevosDatos };
        sensor.ultima_lectura = new Date().toISOString();

        estado.mqttProcesados++;
        estado.estadisticasDelDia.mensajes_mqtt_enviados++;

        return sensor;
    },

    actualizarEstado: (id, nuevoEstado) => {
        // MySQL: UPDATE sensores SET estado=? WHERE id_sensor=?
        const sensor = estado.sensores.find(s => s.id_sensor === id);
        if (!sensor) return null;

        sensor.estado = nuevoEstado.toUpperCase();
        return sensor;
    }
};

module.exports = sensoresRepository;
