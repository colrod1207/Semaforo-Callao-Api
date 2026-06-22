const estado = require('../data/estado');

/*
 * En producción: tabla vms_mensajes @ semaforo_callao 192.168.100.30
 */

const vmsRepository = {

    getEstado: () => {
        // MySQL: SELECT s.ubicacion, s.ip, s.estado, v.mensaje_actual, v.brillo,
        //        v.actualizado_en FROM sensores s
        //        JOIN vms_mensajes v ON s.id_sensor = v.id_sensor
        //        WHERE s.tipo = 'PANEL_VMS'
        return estado.sensores
            .filter(s => s.tipo === 'PANEL_VMS')
            .map(s => ({
                id_sensor:      s.id_sensor,
                ubicacion:      s.ubicacion,
                ip:             s.ip,
                estado_panel:   s.estado,
                ultima_lectura: s.ultima_lectura,
                mensaje_actual: s.datos.mensaje_actual,
                brillo:         s.datos.brillo
            }));
    },

    getPorUbicacion: (ubicacion) => {
        // MySQL: SELECT * FROM sensores s JOIN vms_mensajes v ON s.id_sensor=v.id_sensor
        //        WHERE s.tipo='PANEL_VMS' AND s.ubicacion=?
        return estado.sensores.find(
            s => s.tipo === 'PANEL_VMS' &&
                 s.ubicacion.toLowerCase() === ubicacion.toLowerCase()
        ) || null;
    },

    actualizarMensaje: (id_sensor, mensaje) => {
        // MySQL: UPDATE vms_mensajes SET mensaje_actual=?, actualizado_en=NOW()
        //        WHERE id_sensor=?;
        //        INSERT INTO vms_log(id_sensor, mensaje, enviado_en) VALUES(?,?,NOW())
        const panel = estado.sensores.find(s => s.id_sensor === id_sensor && s.tipo === 'PANEL_VMS');
        if (!panel) return null;

        panel.datos.mensaje_actual = mensaje;
        panel.ultima_lectura       = new Date().toISOString();
        return panel;
    },

    enviarATodos: (mensaje) => {
        // MySQL: UPDATE vms_mensajes SET mensaje_actual=?, actualizado_en=NOW()
        //        WHERE id_sensor IN (SELECT id_sensor FROM sensores WHERE tipo='PANEL_VMS')
        const paneles = estado.sensores.filter(s => s.tipo === 'PANEL_VMS');
        paneles.forEach(p => {
            p.datos.mensaje_actual = mensaje;
            p.ultima_lectura       = new Date().toISOString();
        });
        return paneles;
    }
};

module.exports = vmsRepository;
