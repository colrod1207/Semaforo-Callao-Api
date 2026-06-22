const estado = require('../data/estado');

/*
 * En producción: tabla emergencias @ semaforo_callao 192.168.100.30
 */

const emergenciasRepository = {

    getHistorial: () => {
        // MySQL: SELECT * FROM emergencias WHERE id_interseccion = 1
        //        ORDER BY detectado_en DESC
        return estado.historialEmergencias;
    },

    getActiva: () => {
        // MySQL: SELECT * FROM emergencias WHERE id_interseccion = 1
        //        AND restablecido_en IS NULL LIMIT 1
        return estado.emergenciaActiva;
    },

    getById: (id) => {
        // MySQL: SELECT * FROM emergencias WHERE id_emergencia = ?
        return estado.historialEmergencias.find(e => e.id_emergencia === id) || null;
    },

    getResumen: () => {
        // MySQL: SELECT tipo, COUNT(*) as total, AVG(duracion_segundos) as promedio_seg
        //        FROM emergencias GROUP BY tipo
        const grupos = {};
        estado.historialEmergencias.forEach(e => {
            if (!grupos[e.tipo]) grupos[e.tipo] = { tipo: e.tipo, total: 0, duracion_promedio_seg: 0, suma: 0 };
            grupos[e.tipo].total++;
            if (e.duracion_segundos) {
                grupos[e.tipo].suma += e.duracion_segundos;
                grupos[e.tipo].duracion_promedio_seg = Math.round(grupos[e.tipo].suma / grupos[e.tipo].total);
            }
        });
        return Object.values(grupos);
    }
};

module.exports = emergenciasRepository;
