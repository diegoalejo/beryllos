const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
const authMiddleware = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Obtener todas las ventas
router.get('/', salesController.getAllSales);

// Obtener resumen de ventas
router.get('/summary', salesController.getSalesSummary);

// Exportar ventas a CSV
router.get('/export', salesController.exportSales);

// Obtener venta por ID
router.get('/:id', salesController.getSaleById);

// Obtener ventas de una joya específica
router.get('/jewelry/:jewelry_id', salesController.getSalesByJewelry);

module.exports = router;
