const express = require('express');
const cors    = require('cors');

const semaforosRoutes    = require('./routes/semaforos');
const sensoresRoutes     = require('./routes/sensores');
const traficoRoutes      = require('./routes/trafico');
const emergenciasRoutes  = require('./routes/emergencias');
const calidadAireRoutes  = require('./routes/calidadAire');
const vmsRoutes          = require('./routes/vms');
const interseccionRoutes = require('./routes/interseccion');
const sistemaRoutes      = require('./routes/sistema');

const app  = express();
const BASE = '/api/v1';

app.use(cors());
app.use(express.json());

app.use(`${BASE}/semaforos`,   semaforosRoutes);
app.use(`${BASE}/sensores`,    sensoresRoutes);
app.use(`${BASE}/trafico`,     traficoRoutes);
app.use(`${BASE}/emergencias`, emergenciasRoutes);
app.use(`${BASE}/calidad-aire`,calidadAireRoutes);
app.use(`${BASE}/vms`,         vmsRoutes);
app.use(`${BASE}/interseccion`,interseccionRoutes);
app.use(`${BASE}/sistema`,     sistemaRoutes);

app.get('/', (req, res) => {
    res.json({
        sistema:       'API REST - Sistema de Semáforo Inteligente',
        interseccion:  'Av. Elmer Faucett × Av. Argentina, Callao',
        version:       '1.0.0',
        servidor_app:  '192.168.100.50',
        base_datos:    'MySQL 8.4 @ 192.168.100.30',
        documentacion: 'GET /api/v1/sistema/salud'
    });
});

app.use((req, res) => {
    res.status(404).json({
        error:           'Endpoint no encontrado',
        ruta_solicitada: req.originalUrl,
        metodo:          req.method
    });
});

module.exports = app;
