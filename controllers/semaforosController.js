const semaforosRepo = require('../repositories/semaforosRepository');

const semaforosController = {

    getEstado: (req, res) => {
        const datos = semaforosRepo.getEstado();
        res.json({
            mensaje: 'Estado actual de la intersección Faucett × Argentina',
            datos
        });
    },

    getFases: (req, res) => {
        const fases = semaforosRepo.getFases();
        res.json({
            mensaje: 'Ciclo completo de fases semafóricas',
            total: fases.length,
            fases
        });
    },

    alertaEmergencia: (req, res) => {
        const { unidad, tipo, hospital_destino, sensor_detector } = req.body;

        if (!unidad) {
            return res.status(400).json({ error: 'El campo "unidad" es obligatorio (ej: SAMU-07)' });
        }

        const emergencia = semaforosRepo.activarEmergencia({ unidad, tipo, hospital_destino, sensor_detector });

        console.log(`[ALERTA CRÍTICA] Sirena detectada — Unidad: ${unidad} | Destino: ${hospital_destino || 'Hospital San José'}`);
        console.log(`[SISTEMA] Cambiando todas las fases a ROJO TOTAL para despejar la vía...`);

        res.status(200).json({
            mensaje: 'Alerta de emergencia procesada. Intersección bloqueada para paso prioritario.',
            emergencia_registrada: emergencia,
            nuevo_estado_semaforo: semaforosRepo.getEstado()
        });
    },

    restablecer: (req, res) => {
        const emergenciaAnterior = semaforosRepo.restablecer();

        console.log(`[SISTEMA] Emergencia superada. Retomando ciclo semafórico normal.`);

        res.json({
            mensaje: 'Sistema restablecido al modo adaptativo normal.',
            emergencia_cerrada: emergenciaAnterior,
            estado_actual: semaforosRepo.getEstado()
        });
    },

    overrideFase: (req, res) => {
        const { codigo_fase } = req.body;
        const codigosFase = ['VERDE_FAUCETT','AMBAR_FAUCETT','VERDE_ARGENTINA','AMBAR_ARGENTINA','ROJO_TOTAL'];

        if (!codigo_fase) {
            return res.status(400).json({ error: 'El campo "codigo_fase" es obligatorio', opciones: codigosFase });
        }
        if (!codigosFase.includes(codigo_fase)) {
            return res.status(400).json({ error: 'Código de fase inválido', opciones: codigosFase });
        }

        const fase = semaforosRepo.overrideFase(codigo_fase);
        res.json({
            mensaje: `Override manual aplicado: fase cambiada a ${codigo_fase}`,
            fase_aplicada: fase,
            estado_actual: semaforosRepo.getEstado()
        });
    },

    ajustarCiclo: (req, res) => {
        const { verde_faucett, verde_argentina } = req.body;

        if (!verde_faucett && !verde_argentina) {
            return res.status(400).json({ error: 'Proporciona al menos "verde_faucett" o "verde_argentina" en segundos' });
        }
        if (verde_faucett   && (verde_faucett   < 10 || verde_faucett   > 120)) return res.status(400).json({ error: '"verde_faucett" debe estar entre 10 y 120 segundos' });
        if (verde_argentina && (verde_argentina < 10 || verde_argentina > 120)) return res.status(400).json({ error: '"verde_argentina" debe estar entre 10 y 120 segundos' });

        const { fFaucett, fArgentina } = semaforosRepo.ajustarCiclo({ verde_faucett, verde_argentina });
        res.json({
            mensaje: 'Ciclo semafórico recalibrado correctamente.',
            verde_faucett_seg:   fFaucett.duracion_segundos,
            verde_argentina_seg: fArgentina.duracion_segundos
        });
    }
};

module.exports = semaforosController;
