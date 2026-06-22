const interseccionRepo = require('../repositories/interseccionRepository');

const interseccionController = {

    getInfo: (req, res) => {
        const info = interseccionRepo.getInfo();
        res.json({
            mensaje: 'Información general de la intersección Faucett × Argentina',
            interseccion: info
        });
    }
};

module.exports = interseccionController;
