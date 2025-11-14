const db = require('../config/database');
const { Parser } = require('json2csv');

// Obtener todas las ventas
exports.getAllSales = (req, res) => {
  const { start_date, end_date, limit = 100 } = req.query;

  let query = 'SELECT * FROM sales WHERE 1=1';
  const params = [];

  if (start_date) {
    query += ' AND fecha_venta >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND fecha_venta <= ?';
    params.push(end_date);
  }

  query += ' ORDER BY fecha_venta DESC LIMIT ?';
  params.push(parseInt(limit));

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener ventas' });
    }
    res.json(rows);
  });
};

// Obtener resumen de ventas
exports.getSalesSummary = (req, res) => {
  const { start_date, end_date } = req.query;

  let dateFilter = '';
  const params = [];

  if (start_date) {
    dateFilter += ' AND fecha_venta >= ?';
    params.push(start_date);
  }

  if (end_date) {
    dateFilter += ' AND fecha_venta <= ?';
    params.push(end_date);
  }

  const queries = [
    // Total de ventas y monto
    `SELECT COUNT(*) as total_ventas, SUM(precio_total) as monto_total
     FROM sales WHERE 1=1 ${dateFilter}`,

    // Ventas por producto
    `SELECT jewelry_nombre, SUM(cantidad) as unidades_vendidas, SUM(precio_total) as total
     FROM sales WHERE 1=1 ${dateFilter}
     GROUP BY jewelry_id
     ORDER BY total DESC
     LIMIT 10`,

    // Ventas por día
    `SELECT DATE(fecha_venta) as fecha, COUNT(*) as ventas, SUM(precio_total) as monto
     FROM sales WHERE 1=1 ${dateFilter}
     GROUP BY DATE(fecha_venta)
     ORDER BY fecha DESC
     LIMIT 30`,

    // Ventas por método de pago
    `SELECT metodo_pago, COUNT(*) as cantidad, SUM(precio_total) as total
     FROM sales WHERE 1=1 ${dateFilter}
     GROUP BY metodo_pago`
  ];

  Promise.all(queries.map(query => {
    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }))
  .then(results => {
    res.json({
      resumen: results[0][0],
      productos_mas_vendidos: results[1],
      ventas_por_dia: results[2],
      por_metodo_pago: results[3]
    });
  })
  .catch(err => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Error al obtener resumen de ventas' });
  });
};

// Exportar ventas a CSV por rango de fechas
exports.exportSales = (req, res) => {
  const { start_date, end_date } = req.query;

  if (!start_date || !end_date) {
    return res.status(400).json({ error: 'Se requieren fechas de inicio y fin' });
  }

  const query = `
    SELECT
      s.id,
      s.jewelry_id,
      s.jewelry_nombre,
      s.cantidad,
      s.precio_unitario,
      s.precio_total,
      s.fecha_venta,
      s.cliente_info,
      s.metodo_pago,
      s.notas
    FROM sales s
    WHERE fecha_venta >= ? AND fecha_venta <= ?
    ORDER BY fecha_venta DESC
  `;

  db.all(query, [start_date, end_date], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al exportar ventas' });
    }

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No se encontraron ventas en el rango de fechas especificado' });
    }

    try {
      const fields = [
        { label: 'ID', value: 'id' },
        { label: 'Producto', value: 'jewelry_nombre' },
        { label: 'Cantidad', value: 'cantidad' },
        { label: 'Precio Unitario', value: 'precio_unitario' },
        { label: 'Precio Total', value: 'precio_total' },
        { label: 'Fecha Venta', value: 'fecha_venta' },
        { label: 'Cliente', value: 'cliente_info' },
        { label: 'Método Pago', value: 'metodo_pago' },
        { label: 'Notas', value: 'notas' }
      ];

      const parser = new Parser({ fields });
      const csv = parser.parse(rows);

      // Calcular totales
      const totalVentas = rows.length;
      const totalMonto = rows.reduce((sum, row) => sum + row.precio_total, 0);
      const totalUnidades = rows.reduce((sum, row) => sum + row.cantidad, 0);

      // Agregar resumen al final del CSV
      const resumen = `\n\nRESUMEN\nTotal de ventas:,${totalVentas}\nTotal de unidades:,${totalUnidades}\nMonto total:,${totalMonto}\nFecha inicio:,${start_date}\nFecha fin:,${end_date}`;

      const csvWithSummary = csv + resumen;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=ventas-${start_date}-a-${end_date}.csv`);
      res.send(csvWithSummary);
    } catch (error) {
      console.error('Error al generar CSV:', error);
      res.status(500).json({ error: 'Error al generar CSV' });
    }
  });
};

// Obtener venta por ID
exports.getSaleById = (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM sales WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener venta' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }
    res.json(row);
  });
};

// Obtener ventas de una joya específica
exports.getSalesByJewelry = (req, res) => {
  const { jewelry_id } = req.params;

  db.all(
    'SELECT * FROM sales WHERE jewelry_id = ? ORDER BY fecha_venta DESC',
    [jewelry_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener ventas' });
      }
      res.json(rows);
    }
  );
};
