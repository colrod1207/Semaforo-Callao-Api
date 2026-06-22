const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/emergenciasController');

router.get( '/historial', controller.getHistorial);
router.get( '/activa',    controller.getActiva);
router.get( '/resumen',   controller.getResumen);
router.post('/cancelar',  controller.cancelar);

module.exports = router;
