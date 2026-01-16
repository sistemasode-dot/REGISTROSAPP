const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Obtener actividades de un registro
router.get('/registro/:registroId', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM actividades WHERE registro_id = ? ORDER BY fecha_hora DESC',
            [req.params.registroId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Crear nueva actividad
router.post('/', async (req, res) => {
    try {
        const { registro_id, fecha_hora, tipo, detalle, usuario } = req.body;

        const sql = `INSERT INTO actividades 
                     (registro_id, fecha_hora, tipo, detalle, usuario) 
                     VALUES (?, ?, ?, ?, ?)`;

        const [result] = await db.query(sql, [
            registro_id, fecha_hora, tipo, detalle, usuario
        ]);

        res.json({ 
            id: result.insertId, 
            message: 'Actividad agregada exitosamente' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;