const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/traficoController');

router.get( '/flujo',        controller.getFlujo);
router.get( '/estadisticas', controller.getEstadisticas);
router.get( '/historial',    controller.getHistorial);
router.post('/vehiculo',     controller.registrarVehiculo);

module.exports = router;
