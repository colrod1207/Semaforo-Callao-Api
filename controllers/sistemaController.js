const sistemaRepo = require('../repositories/sistemaRepository');

const sistemaController = {

    getSalud: (req, res) => {
        const salud = sistemaRepo.getSalud();
        const httpStatus = salud.estado_general === 'SALUDABLE' ? 200 : 207;
        res.status(httpStatus).json({
            mensaje: 'Health check del sistema — Servidor APP 192.168.100.50',
            salud
        });
    },

    getMetricas: (req, res) => {
        const metricas = sistemaRepo.getMetricas();
        res.json({
            mensaje: 'Métricas operativas del sistema en tiempo real',
            metricas
        });
    }
};

module.exports = sistemaController;
