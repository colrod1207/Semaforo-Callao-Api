const vmsRepo = require('../repositories/vmsRepository');

const vmsController = {

    getEstado: (req, res) => {
        const paneles = vmsRepo.getEstado();
        res.json({
            mensaje: 'Estado de los 4 paneles de mensajería variable (VMS)',
            total: paneles.length,
            paneles
        });
    },

    enviarMensaje: (req, res) => {
        const { id_sensor, mensaje } = req.body;

        if (!id_sensor || !mensaje) {
            return res.status(400).json({ error: 'Se requieren "id_sensor" y "mensaje"' });
        }
        if (mensaje.length > 80) {
            return res.status(400).json({ error: 'El mensaje no puede superar 80 caracteres' });
        }

        const panel = vmsRepo.actualizarMensaje(id_sensor, mensaje.toUpperCase());
        if (!panel) {
            return res.status(404).json({ error: `Panel VMS con ID ${id_sensor} no encontrado` });
        }

        res.json({
            mensaje: `Mensaje enviado al panel VMS ${panel.ubicacion}`,
            panel_actualizado: {
                id_sensor:      panel.id_sensor,
                ubicacion:      panel.ubicacion,
                ip:             panel.ip,
                mensaje_actual: panel.datos.mensaje_actual
            }
        });
    },

    enviarMensajeGlobal: (req, res) => {
        const { mensaje } = req.body;

        if (!mensaje) {
            return res.status(400).json({ error: 'El campo "mensaje" es obligatorio' });
        }
        if (mensaje.length > 80) {
            return res.status(400).json({ error: 'El mensaje no puede superar 80 caracteres' });
        }

        const paneles = vmsRepo.enviarATodos(mensaje.toUpperCase());
        res.json({
            mensaje: `Mensaje difundido a los ${paneles.length} paneles VMS de la intersección`,
            mensaje_enviado: mensaje.toUpperCase(),
            paneles_actualizados: paneles.map(p => ({ id_sensor: p.id_sensor, ubicacion: p.ubicacion, ip: p.ip }))
        });
    }
};

module.exports = vmsController;
