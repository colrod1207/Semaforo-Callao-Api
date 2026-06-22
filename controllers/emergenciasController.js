const emergenciasRepo = require('../repositories/emergenciasRepository');
const semaforosRepo   = require('../repositories/semaforosRepository');

const emergenciasController = {

    getHistorial: (req, res) => {
        const historial = emergenciasRepo.getHistorial();
        res.json({
            mensaje: 'Historial de emergencias — Intersección Faucett × Argentina',
            total: historial.length,
            historial
        });
    },

    getActiva: (req, res) => {
        const activa = emergenciasRepo.getActiva();
        if (!activa) {
            return res.json({
                mensaje: 'No hay emergencia activa en este momento.',
                emergencia_activa: null,
                modo_emergencia: false
            });
        }
        res.json({
            mensaje: '¡Emergencia activa! Intersección en modo ROJO TOTAL.',
            emergencia_activa: activa,
            modo_emergencia: true
        });
    },

    cancelar: (req, res) => {
        const activa = emergenciasRepo.getActiva();
        if (!activa) {
            return res.status(400).json({ error: 'No hay emergencia activa que cancelar.' });
        }

        const cerrada = semaforosRepo.restablecer();
        res.json({
            mensaje: 'Emergencia cancelada manualmente. Sistema restablecido.',
            emergencia_cerrada: cerrada,
            estado_actual: semaforosRepo.getEstado()
        });
    },

    getResumen: (req, res) => {
        const resumen = emergenciasRepo.getResumen();
        res.json({
            mensaje: 'Resumen de emergencias por tipo',
            resumen
        });
    }
};

module.exports = emergenciasController;
