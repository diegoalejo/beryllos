const express = require('express');
const router = express.Router();
const jewelryController = require('../controllers/jewelryController');
const authMiddleware = require('../middleware/auth');

// Rutas públicas
router.get('/public', jewelryController.getAllJewelryPublic);
router.get('/public/:id', jewelryController.getJewelryById);
router.post('/purchase', jewelryController.processPurchase);

// Rutas protegidas (requieren autenticación)
router.get('/', authMiddleware, jewelryController.getAllJewelry);
router.get('/summary', authMiddleware, jewelryController.getInventorySummary);
router.get('/export', authMiddleware, jewelryController.exportInventory);
router.post('/', authMiddleware, jewelryController.createJewelry);
router.put('/:id', authMiddleware, jewelryController.updateJewelry);
router.delete('/:id', authMiddleware, jewelryController.deleteJewelry);

module.exports = router;
