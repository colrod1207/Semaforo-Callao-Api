const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/sensoresController');

router.get( '/',          controller.getTodos);
router.get( '/tipos',     controller.getTipos);
router.get( '/:id',       controller.getById);
router.post('/lectura',   controller.registrarLectura);

module.exports = router;
