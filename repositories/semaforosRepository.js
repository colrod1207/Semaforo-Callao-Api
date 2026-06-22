const estado = require('../data/estado');

/*
 * En producción conectar con mysql2/promise a semaforo_callao @ 192.168.100.30
 * Tablas utilizadas: estado_semaforo, fases_semaforo, emergencias
 */

const semaforosRepository = {

    getEstado: () => {
        // MySQL: SELECT s.fase_actual, s.modo_emergencia, s.tiempo_restante_fase,
        //        s.vehiculos_por_minuto, f.descripcion
        //        FROM estado_semaforo s
        //        JOIN fases_semaforo f ON s.fase_actual = f.codigo
        //        WHERE s.id_interseccion = 1
        return {
            interseccion:          estado.interseccion.nombre,
            fase_actual:           estado.semaforo.fase_actual,
            modo_emergencia:       estado.semaforo.modo_emergencia,
            tiempo_restante_fase:  estado.semaforo.tiempo_restante_fase,
            vehiculos_por_minuto:  estado.semaforo.vehiculos_por_minuto,
            ciclo_activo:          estado.semaforo.ciclo_activo,
            ultimo_ajuste:         estado.semaforo.ultimo_ajuste
        };
    },

    getFases: () => {
        // MySQL: SELECT * FROM fases_semaforo ORDER BY orden ASC
        return estado.fases;
    },

    activarEmergencia: ({ unidad, tipo, hospital_destino, sensor_detector }) => {
        // MySQL: UPDATE estado_semaforo SET fase_actual='ROJO_TOTAL', modo_emergencia=1,
        //        tiempo_restante_fase=0, ultimo_ajuste=NOW() WHERE id_interseccion=1;
        //        INSERT INTO emergencias(unidad,tipo,hospital_destino,sensor_detector,detectado_en)
        //        VALUES(?,?,?,?,NOW());

        estado.semaforo.fase_actual          = 'ROJO_TOTAL';
        estado.semaforo.modo_emergencia      = true;
        estado.semaforo.tiempo_restante_fase = 0;
        estado.semaforo.ultimo_ajuste        = new Date().toISOString();

        const nuevaEmergencia = {
            id_emergencia:    estado.historialEmergencias.length + 1,
            unidad:           unidad           || 'UNIDAD_DESCONOCIDA',
            tipo:             tipo             || 'AMBULANCIA',
            hospital_destino: hospital_destino || 'Hospital San José',
            distancia_km:     hospital_destino === 'Hospital Alberto Barton' ? 3.4 : 2.1,
            detectado_en:     new Date().toISOString(),
            restablecido_en:  null,
            duracion_segundos: null,
            sensor_detector:  sensor_detector  || 'SENSOR_ACUSTICO-Norte'
        };

        estado.emergenciaActiva = nuevaEmergencia;

        // Activar alerta en todos los paneles VMS
        estado.sensores
            .filter(s => s.tipo === 'PANEL_VMS')
            .forEach(panel => { panel.datos.mensaje_actual = 'EMERGENCIA — CEDA EL PASO AL VEHÍCULO DE EMERGENCIA'; });

        // Marcar sensores acústicos como activos
        estado.sensores
            .filter(s => s.tipo === 'SENSOR_ACUSTICO')
            .forEach(s => { s.datos.sirena_detectada = true; });

        return nuevaEmergencia;
    },

    restablecer: () => {
        // MySQL: UPDATE estado_semaforo SET fase_actual='VERDE_FAUCETT', modo_emergencia=0,
        //        tiempo_restante_fase=45, ultimo_ajuste=NOW() WHERE id_interseccion=1;
        //        UPDATE emergencias SET restablecido_en=NOW() WHERE id_emergencia=?;

        const emergenciaAnterior = estado.emergenciaActiva;

        if (emergenciaAnterior) {
            emergenciaAnterior.restablecido_en  = new Date().toISOString();
            const ms = new Date() - new Date(emergenciaAnterior.detectado_en);
            emergenciaAnterior.duracion_segundos = Math.round(ms / 1000);
            estado.historialEmergencias.push(emergenciaAnterior);
            estado.estadisticasDelDia.emergencias_procesadas++;
        }

        estado.semaforo.fase_actual          = 'VERDE_FAUCETT';
        estado.semaforo.modo_emergencia      = false;
        estado.semaforo.tiempo_restante_fase = 45;
        estado.semaforo.ultimo_ajuste        = new Date().toISOString();
        estado.emergenciaActiva              = null;

        // Restaurar paneles VMS
        estado.sensores
            .filter(s => s.tipo === 'PANEL_VMS')
            .forEach(panel => { panel.datos.mensaje_actual = 'FLUJO NORMAL - VEL MAX 40 KM/H'; });

        // Desactivar alarma acústica
        estado.sensores
            .filter(s => s.tipo === 'SENSOR_ACUSTICO')
            .forEach(s => { s.datos.sirena_detectada = false; });

        return emergenciaAnterior;
    },

    overrideFase: (codigoFase) => {
        // MySQL: UPDATE estado_semaforo SET fase_actual=?, tiempo_restante_fase=?,
        //        ultimo_ajuste=NOW() WHERE id_interseccion=1
        const fase = estado.fases.find(f => f.codigo === codigoFase);
        if (!fase) return null;

        estado.semaforo.fase_actual          = codigoFase;
        estado.semaforo.tiempo_restante_fase = fase.duracion_segundos;
        estado.semaforo.ultimo_ajuste        = new Date().toISOString();

        return fase;
    },

    ajustarCiclo: ({ verde_faucett, verde_argentina }) => {
        // MySQL: UPDATE fases_semaforo SET duracion_segundos=? WHERE codigo='VERDE_FAUCETT';
        //        UPDATE fases_semaforo SET duracion_segundos=? WHERE codigo='VERDE_ARGENTINA';
        const fFaucett   = estado.fases.find(f => f.codigo === 'VERDE_FAUCETT');
        const fArgentina = estado.fases.find(f => f.codigo === 'VERDE_ARGENTINA');

        if (verde_faucett   !== undefined) fFaucett.duracion_segundos   = verde_faucett;
        if (verde_argentina !== undefined) fArgentina.duracion_segundos = verde_argentina;

        estado.semaforo.ultimo_ajuste = new Date().toISOString();

        return { fFaucett, fArgentina };
    }
};

module.exports = semaforosRepository;
