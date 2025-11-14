const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const authMiddleware = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Obtener historial de auditoría
router.get('/', auditController.getAuditLog);

// Obtener historial de una joya específica
router.get('/jewelry/:id', auditController.getJewelryHistory);

// Obtener estadísticas de auditoría
router.get('/stats', auditController.getAuditStats);

module.exports = router;
