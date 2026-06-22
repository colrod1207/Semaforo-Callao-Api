const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/calidadAireController');

router.get( '/',              controller.getLecturas);
router.get( '/:ubicacion',    controller.getLecturaPorUbicacion);
router.post('/lectura',       controller.registrarLectura);

module.exports = router;
