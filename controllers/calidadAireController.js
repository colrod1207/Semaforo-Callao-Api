const calidadAireRepo = require('../repositories/calidadAireRepository');

const calidadAireController = {

    getLecturas: (req, res) => {
        const lecturas = calidadAireRepo.getLecturas();
        const promedio = calidadAireRepo.getPromedioGlobal();
        res.json({
            mensaje: 'Lecturas de calidad del aire — 4 puntos cardinales',
            promedio_global: promedio,
            total_sensores: lecturas.length,
            lecturas
        });
    },

    getLecturaPorUbicacion: (req, res) => {
        const { ubicacion } = req.params;
        const ubicacionesValidas = ['Norte', 'Sur', 'Este', 'Oeste'];

        if (!ubicacionesValidas.includes(ubicacion)) {
            return res.status(400).json({ error: 'Ubicación inválida', opciones: ubicacionesValidas });
        }

        const lectura = calidadAireRepo.getLecturaPorUbicacion(ubicacion);
        if (!lectura) {
            return res.status(404).json({ error: `No se encontró sensor de calidad de aire en ${ubicacion}` });
        }

        res.json({ mensaje: `Calidad del aire — Punto ${ubicacion}`, lectura });
    },

    registrarLectura: (req, res) => {
        const { ubicacion, co2_ppm, pm25_ugm3, no2_ugm3 } = req.body;
        const ubicacionesValidas = ['Norte', 'Sur', 'Este', 'Oeste'];

        if (!ubicacion || co2_ppm === undefined || pm25_ugm3 === undefined || no2_ugm3 === undefined) {
            return res.status(400).json({ error: 'Se requieren: ubicacion, co2_ppm, pm25_ugm3, no2_ugm3' });
        }
        if (!ubicacionesValidas.includes(ubicacion)) {
            return res.status(400).json({ error: 'Ubicación inválida', opciones: ubicacionesValidas });
        }

        const resultado = calidadAireRepo.registrarLectura(ubicacion, { co2_ppm, pm25_ugm3, no2_ugm3 });
        res.status(201).json({
            mensaje: `Lectura de calidad de aire registrada para el punto ${ubicacion}`,
            lectura: resultado
        });
    }
};

module.exports = calidadAireController;
