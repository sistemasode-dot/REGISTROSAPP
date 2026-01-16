const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Obtener todos los registros
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM registros ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener un registro por ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM registros WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Registro no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Crear nuevo registro
router.post('/', async (req, res) => {
    try {
        const {
            kardex, solicitud, titulo, estado, fecha_presentacion,
            cliente, abogado, oficina_registral, tipo_registro,
            telefono, correo, observaciones
        } = req.body;

        const sql = `INSERT INTO registros 
                     (kardex, solicitud, titulo, estado, fecha_presentacion, 
                      cliente, abogado, oficina_registral, tipo_registro, 
                      telefono, correo, observaciones, fecha_estado) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const [result] = await db.query(sql, [
            kardex, solicitud, titulo, estado, fecha_presentacion,
            cliente, abogado, oficina_registral, tipo_registro,
            telefono, correo, observaciones, fecha_presentacion
        ]);

        res.json({ 
            id: result.insertId, 
            message: 'Registro creado exitosamente' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Actualizar registro
router.put('/:id', async (req, res) => {
    try {
        const {
            kardex, solicitud, titulo, estado, fecha_presentacion,
            fecha_reingreso, fecha_estado, cliente, abogado,
            oficina_registral, tipo_registro, telefono, correo,
            hora, observaciones
        } = req.body;

        const sql = `UPDATE registros SET 
                     kardex = ?, solicitud = ?, titulo = ?, estado = ?, 
                     fecha_presentacion = ?, fecha_reingreso = ?, fecha_estado = ?,
                     cliente = ?, abogado = ?, oficina_registral = ?, 
                     tipo_registro = ?, telefono = ?, correo = ?, hora = ?, 
                     observaciones = ?
                     WHERE id = ?`;

        await db.query(sql, [
            kardex, solicitud, titulo, estado, fecha_presentacion,
            fecha_reingreso, fecha_estado, cliente, abogado,
            oficina_registral, tipo_registro, telefono, correo,
            hora, observaciones, req.params.id
        ]);

        res.json({ message: 'Registro actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Eliminar registro
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM registros WHERE id = ?', [req.params.id]);
        res.json({ message: 'Registro eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener estadísticas
router.get('/stats/all', async (req, res) => {
    try {
        const [total] = await db.query('SELECT COUNT(*) as count FROM registros');
        const [enCalificacion] = await db.query('SELECT COUNT(*) as count FROM registros WHERE estado = "EN CALIFICACION"');
        const [inscritos] = await db.query('SELECT COUNT(*) as count FROM registros WHERE estado = "INSCRITO"');
        const [observados] = await db.query('SELECT COUNT(*) as count FROM registros WHERE estado = "OBSERVADO"');
        const [liquidados] = await db.query('SELECT COUNT(*) as count FROM registros WHERE estado = "LIQUIDADO"');
        const [tachados] = await db.query('SELECT COUNT(*) as count FROM registros WHERE estado = "TACHADO"');

        res.json({
            total: total[0].count,
            en_calificacion: enCalificacion[0].count,
            inscritos: inscritos[0].count,
            observados: observados[0].count,
            liquidados: liquidados[0].count,
            tachados: tachados[0].count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;