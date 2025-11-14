const db = require('../config/database');

// Registrar auditoría de cambio en inventario
exports.logInventoryChange = (jewelryId, userId, username, accion, detalles = {}) => {
  return new Promise((resolve, reject) => {
    const { campo, valorAnterior, valorNuevo, descripcion } = detalles;

    const query = `
      INSERT INTO inventory_audit
      (jewelry_id, user_id, username, accion, campo_modificado, valor_anterior, valor_nuevo, detalles)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      query,
      [
        jewelryId,
        userId,
        username,
        accion,
        campo || null,
        valorAnterior ? JSON.stringify(valorAnterior) : null,
        valorNuevo ? JSON.stringify(valorNuevo) : null,
        descripcion || null
      ],
      function(err) {
        if (err) {
          console.error('Error al registrar auditoría:', err);
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
};

// Obtener historial de auditoría
exports.getAuditLog = (req, res) => {
  const { jewelry_id, user_id, start_date, end_date, limit = 100 } = req.query;

  let query = `
    SELECT a.*, j.nombre as jewelry_nombre
    FROM inventory_audit a
    LEFT JOIN jewelry j ON a.jewelry_id = j.id
    WHERE 1=1
  `;
  const params = [];

  if (jewelry_id) {
    query += ' AND a.jewelry_id = ?';
    params.push(jewelry_id);
  }

  if (user_id) {
    query += ' AND a.user_id = ?';
    params.push(user_id);
  }

  if (start_date) {
    query += ' AND a.fecha >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND a.fecha <= ?';
    params.push(end_date);
  }

  query += ' ORDER BY a.fecha DESC LIMIT ?';
  params.push(parseInt(limit));

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener historial de auditoría' });
    }

    // Parsear valores JSON
    const formattedRows = rows.map(row => ({
      ...row,
      valor_anterior: row.valor_anterior ? JSON.parse(row.valor_anterior) : null,
      valor_nuevo: row.valor_nuevo ? JSON.parse(row.valor_nuevo) : null
    }));

    res.json(formattedRows);
  });
};

// Obtener historial de una joya específica
exports.getJewelryHistory = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT a.*, j.nombre as jewelry_nombre
    FROM inventory_audit a
    LEFT JOIN jewelry j ON a.jewelry_id = j.id
    WHERE a.jewelry_id = ?
    ORDER BY a.fecha DESC
  `;

  db.all(query, [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener historial de la joya' });
    }

    const formattedRows = rows.map(row => ({
      ...row,
      valor_anterior: row.valor_anterior ? JSON.parse(row.valor_anterior) : null,
      valor_nuevo: row.valor_nuevo ? JSON.parse(row.valor_nuevo) : null
    }));

    res.json(formattedRows);
  });
};

// Obtener estadísticas de auditoría
exports.getAuditStats = (req, res) => {
  const queries = [
    // Total de cambios
    'SELECT COUNT(*) as total_cambios FROM inventory_audit',

    // Cambios por usuario
    `SELECT username, COUNT(*) as cantidad
     FROM inventory_audit
     GROUP BY username
     ORDER BY cantidad DESC`,

    // Cambios por acción
    `SELECT accion, COUNT(*) as cantidad
     FROM inventory_audit
     GROUP BY accion
     ORDER BY cantidad DESC`,

    // Cambios recientes (últimos 7 días)
    `SELECT COUNT(*) as cambios_semana
     FROM inventory_audit
     WHERE fecha >= datetime('now', '-7 days')`
  ];

  Promise.all(queries.map(query => {
    return new Promise((resolve, reject) => {
      db.all(query, [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }))
  .then(results => {
    res.json({
      total_cambios: results[0][0].total_cambios,
      por_usuario: results[1],
      por_accion: results[2],
      cambios_semana: results[3][0].cambios_semana
    });
  })
  .catch(err => {
    res.status(500).json({ error: 'Error al obtener estadísticas de auditoría' });
  });
};
