require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (imágenes)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Inicializar base de datos
require('./config/database');

// Rutas
const authRoutes = require('./routes/auth');
const jewelryRoutes = require('./routes/jewelry');
const auditRoutes = require('./routes/audit');
const salesRoutes = require('./routes/sales');

app.use('/api/auth', authRoutes);
app.use('/api/jewelry', jewelryRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/sales', salesRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════');
  console.log('  🏪 Berillos Joyería - Servidor Backend');
  console.log('═══════════════════════════════════════════');
  console.log(`  ✓ Servidor iniciado en puerto ${PORT}`);
  console.log(`  ✓ URL: http://localhost:${PORT}`);
  console.log(`  ✓ API Health: http://localhost:${PORT}/api/health`);
  console.log('═══════════════════════════════════════════');
});

module.exports = app;
