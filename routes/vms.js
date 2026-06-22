const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/vmsController');

router.get( '/estado',          controller.getEstado);
router.post('/mensaje',         controller.enviarMensaje);
router.post('/mensaje-global',  controller.enviarMensajeGlobal);

module.exports = router;
