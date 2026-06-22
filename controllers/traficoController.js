const traficoRepo = require('../repositories/traficoRepository');

const traficoController = {

    getFlujo: (req, res) => {
        const flujo = traficoRepo.getFlujoActual();
        res.json({
            mensaje: 'Flujo vehicular en tiempo real — Faucett × Argentina',
            flujo
        });
    },

    getEstadisticas: (req, res) => {
        const stats = traficoRepo.getEstadisticas();
        res.json({
            mensaje: 'Estadísticas del día — Intersección Faucett × Argentina',
            estadisticas: stats
        });
    },

    registrarVehiculo: (req, res) => {
        const { tipo_vehiculo, punto_entrada, velocidad_kmh, carril } = req.body;
        const tiposValidos  = ['MOTO', 'AUTO', 'CAMION', 'BUS'];
        const puntosValidos = ['Norte', 'Sur', 'Este', 'Oeste'];

        if (tipo_vehiculo && !tiposValidos.includes(tipo_vehiculo.toUpperCase())) {
            return res.status(400).json({ error: 'tipo_vehiculo inválido', opciones: tiposValidos });
        }
        if (punto_entrada && !puntosValidos.includes(punto_entrada)) {
            return res.status(400).json({ error: 'punto_entrada inválido', opciones: puntosValidos });
        }

        const registro = traficoRepo.registrarVehiculo({
            tipo_vehiculo: tipo_vehiculo ? tipo_vehiculo.toUpperCase() : 'AUTO',
            punto_entrada,
            velocidad_kmh,
            carril
        });

        res.status(201).json({
            mensaje: 'Paso vehicular registrado correctamente.',
            registro
        });
    },

    getHistorial: (req, res) => {
        const limit = parseInt(req.query.limit) || 20;
        const historial = traficoRepo.getHistorial(limit);
        res.json({
            mensaje: `Últimos ${limit} vehículos registrados`,
            total: historial.length,
            historial
        });
    }
};

module.exports = traficoController;
