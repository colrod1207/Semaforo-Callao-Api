const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/semaforosController');

router.get( '/estado',            controller.getEstado);
router.get( '/fases',             controller.getFases);
router.post('/alerta-emergencia', controller.alertaEmergencia);
router.post('/restablecer',       controller.restablecer);
router.post('/override-fase',     controller.overrideFase);
router.post('/ajustar-ciclo',     controller.ajustarCiclo);

module.exports = router;
