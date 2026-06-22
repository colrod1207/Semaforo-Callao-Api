const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/interseccionController');

router.get('/info', controller.getInfo);

module.exports = router;
