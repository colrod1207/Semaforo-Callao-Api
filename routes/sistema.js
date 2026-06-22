const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/sistemaController');

router.get('/salud',   controller.getSalud);
router.get('/metricas',controller.getMetricas);

module.exports = router;
