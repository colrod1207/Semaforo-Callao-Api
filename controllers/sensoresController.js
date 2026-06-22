const sensoresRepo = require('../repositories/sensoresRepository');

const sensoresController = {

    getTodos: (req, res) => {
        const { tipo } = req.query;
        const sensores = tipo ? sensoresRepo.getPorTipo(tipo) : sensoresRepo.getTodos();
        res.json({
            mensaje: tipo ? `Sensores de tipo ${tipo.toUpperCase()}` : 'Todos los dispositivos IoT de la intersección',
            total: sensores.length,
            sensores
        });
    },

    getTipos: (req, res) => {
        const tipos = sensoresRepo.getTiposDisponibles();
        res.json({
            mensaje: 'Resumen de dispositivos IoT por tipo',
            total_dispositivos: tipos.reduce((a, t) => a + t.cantidad, 0),
            tipos
        });
    },

    getById: (req, res) => {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'El ID debe ser un número entero' });
        }

        const sensor = sensoresRepo.getById(id);
        if (!sensor) {
            return res.status(404).json({ error: `Sensor con ID ${id} no encontrado` });
        }

        res.json({ mensaje: `Datos del sensor #${id}`, sensor });
    },

    registrarLectura: (req, res) => {
        const { id_sensor, datos } = req.body;

        if (!id_sensor || !datos) {
            return res.status(400).json({ error: 'Se requieren "id_sensor" y "datos"' });
        }

        const sensor = sensoresRepo.registrarLectura(id_sensor, datos);
        if (!sensor) {
            return res.status(404).json({ error: `Sensor con ID ${id_sensor} no encontrado` });
        }

        res.json({
            mensaje: `Lectura registrada para sensor #${id_sensor} (${sensor.tipo} — ${sensor.ubicacion})`,
            sensor_actualizado: sensor
        });
    }
};

module.exports = sensoresController;
