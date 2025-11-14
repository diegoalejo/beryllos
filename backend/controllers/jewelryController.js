const db = require('../config/database');
const { Parser } = require('json2csv');
const { logInventoryChange } = require('./auditController');

// Obtener todas las joyas (público - solo disponibles)
exports.getAllJewelryPublic = (req, res) => {
  const { tipo, estado } = req.query;

  let query = 'SELECT * FROM jewelry WHERE estado = "disponible" AND cantidad > 0';
  const params = [];

  if (tipo) {
    query += ' AND tipo = ?';
    params.push(tipo);
  }

  query += ' ORDER BY fecha_ingreso DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener joyas' });
    }
    res.json(rows);
  });
};

// Obtener todas las joyas (admin - todas)
exports.getAllJewelry = (req, res) => {
  const { tipo, estado } = req.query;

  let query = 'SELECT * FROM jewelry WHERE 1=1';
  const params = [];

  if (tipo) {
    query += ' AND tipo = ?';
    params.push(tipo);
  }

  if (estado) {
    query += ' AND estado = ?';
    params.push(estado);
  }

  query += ' ORDER BY fecha_ingreso DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener joyas' });
    }
    res.json(rows);
  });
};

// Obtener una joya por ID
exports.getJewelryById = (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM jewelry WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener joya' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Joya no encontrada' });
    }
    res.json(row);
  });
};

// Crear nueva joya
exports.createJewelry = async (req, res) => {
  const {
    nombre, tipo, material, piedra, peso,
    costo_base, precio_venta, estado, cantidad, notas
  } = req.body;

  if (!nombre || !tipo || !material || !costo_base || !precio_venta) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  const query = `
    INSERT INTO jewelry (nombre, tipo, material, piedra, peso, costo_base, precio_venta, estado, cantidad, notas)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [nombre, tipo, material, piedra || '', peso || 0, costo_base, precio_venta, estado || 'disponible', cantidad || 1, notas || ''],
    async function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear joya' });
      }

      const jewelryId = this.lastID;

      // Registrar auditoría
      try {
        await logInventoryChange(
          jewelryId,
          req.user.id,
          req.user.username,
          'CREAR',
          {
            descripcion: `Joya "${nombre}" creada en el sistema`,
            valorNuevo: { nombre, tipo, material, cantidad, precio_venta }
          }
        );
      } catch (auditErr) {
        console.error('Error al registrar auditoría:', auditErr);
      }

      res.status(201).json({
        message: 'Joya creada exitosamente',
        id: jewelryId
      });
    }
  );
};

// Actualizar joya
exports.updateJewelry = async (req, res) => {
  const { id } = req.params;
  const {
    nombre, tipo, material, piedra, peso,
    costo_base, precio_venta, estado, cantidad, notas
  } = req.body;

  // Primero obtener valores anteriores
  db.get('SELECT * FROM jewelry WHERE id = ?', [id], async (err, oldJewelry) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener joya' });
    }
    if (!oldJewelry) {
      return res.status(404).json({ error: 'Joya no encontrada' });
    }

    const query = `
      UPDATE jewelry
      SET nombre = ?, tipo = ?, material = ?, piedra = ?, peso = ?,
          costo_base = ?, precio_venta = ?, estado = ?, cantidad = ?, notas = ?
      WHERE id = ?
    `;

    db.run(
      query,
      [nombre, tipo, material, piedra, peso, costo_base, precio_venta, estado, cantidad, notas, id],
      async function(err) {
        if (err) {
          return res.status(500).json({ error: 'Error al actualizar joya' });
        }

        // Detectar cambios y registrar auditoría
        const cambios = [];
        const campos = {
          nombre, tipo, material, piedra, peso,
          costo_base, precio_venta, estado, cantidad, notas
        };

        for (const [campo, valorNuevo] of Object.entries(campos)) {
          if (oldJewelry[campo] != valorNuevo) {
            cambios.push({
              campo,
              valorAnterior: oldJewelry[campo],
              valorNuevo
            });
          }
        }

        // Registrar cada cambio en auditoría
        try {
          for (const cambio of cambios) {
            await logInventoryChange(
              id,
              req.user.id,
              req.user.username,
              'ACTUALIZAR',
              {
                campo: cambio.campo,
                valorAnterior: cambio.valorAnterior,
                valorNuevo: cambio.valorNuevo,
                descripcion: `Campo "${cambio.campo}" actualizado de "${cambio.valorAnterior}" a "${cambio.valorNuevo}"`
              }
            );
          }
        } catch (auditErr) {
          console.error('Error al registrar auditoría:', auditErr);
        }

        res.json({ message: 'Joya actualizada exitosamente' });
      }
    );
  });
};

// Eliminar joya
exports.deleteJewelry = async (req, res) => {
  const { id } = req.params;

  // Obtener datos de la joya antes de eliminar
  db.get('SELECT * FROM jewelry WHERE id = ?', [id], async (err, jewelry) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener joya' });
    }
    if (!jewelry) {
      return res.status(404).json({ error: 'Joya no encontrada' });
    }

    db.run('DELETE FROM jewelry WHERE id = ?', [id], async function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al eliminar joya' });
      }

      // Registrar auditoría
      try {
        await logInventoryChange(
          id,
          req.user.id,
          req.user.username,
          'ELIMINAR',
          {
            descripcion: `Joya "${jewelry.nombre}" eliminada del sistema`,
            valorAnterior: { nombre: jewelry.nombre, tipo: jewelry.tipo, cantidad: jewelry.cantidad }
          }
        );
      } catch (auditErr) {
        console.error('Error al registrar auditoría:', auditErr);
      }

      res.json({ message: 'Joya eliminada exitosamente' });
    });
  });
};

// Obtener resumen del inventario
exports.getInventorySummary = (req, res) => {
  db.all('SELECT * FROM jewelry', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener resumen' });
    }

    const disponibles = rows.filter(j => j.estado === 'disponible');
    const totalPiezas = disponibles.reduce((sum, j) => sum + j.cantidad, 0);
    const valorInventario = disponibles.reduce((sum, j) => sum + (j.precio_venta * j.cantidad), 0);
    const costoTotal = disponibles.reduce((sum, j) => sum + (j.costo_base * j.cantidad), 0);
    const gananciaEstimada = valorInventario - costoTotal;

    const porTipo = {};
    rows.forEach(j => {
      if (!porTipo[j.tipo]) {
        porTipo[j.tipo] = { cantidad: 0, valor: 0 };
      }
      porTipo[j.tipo].cantidad += j.cantidad;
      porTipo[j.tipo].valor += j.precio_venta * j.cantidad;
    });

    res.json({
      totalPiezas,
      valorInventario,
      costoTotal,
      gananciaEstimada,
      disponibles: disponibles.length,
      vendidos: rows.filter(j => j.estado === 'vendido').length,
      reservados: rows.filter(j => j.estado === 'reservado').length,
      porTipo
    });
  });
};

// Exportar inventario a CSV
exports.exportInventory = (req, res) => {
  db.all('SELECT * FROM jewelry ORDER BY fecha_ingreso DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al exportar inventario' });
    }

    try {
      const fields = [
        'id', 'nombre', 'tipo', 'material', 'piedra', 'peso',
        'costo_base', 'precio_venta', 'estado', 'cantidad',
        'fecha_ingreso', 'notas'
      ];

      const parser = new Parser({ fields });
      const csv = parser.parse(rows);

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=inventario-berillos.csv');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ error: 'Error al generar CSV' });
    }
  });
};

// Procesar compra (actualizar inventario)
exports.processPurchase = async (req, res) => {
  const { items, cliente_info, metodo_pago, notas } = req.body; // items: [{ id, cantidad }]

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Datos de compra inválidos' });
  }

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    let hasError = false;
    let completed = 0;

    items.forEach(item => {
      db.get('SELECT * FROM jewelry WHERE id = ?', [item.id], async (err, jewelry) => {
        if (err || !jewelry) {
          hasError = true;
          db.run('ROLLBACK');
          return res.status(404).json({ error: `Joya con ID ${item.id} no encontrada` });
        }

        if (jewelry.cantidad < item.cantidad) {
          hasError = true;
          db.run('ROLLBACK');
          return res.status(400).json({
            error: `Stock insuficiente para ${jewelry.nombre}. Disponible: ${jewelry.cantidad}`
          });
        }

        const cantidadAnterior = jewelry.cantidad;
        const nuevaCantidad = jewelry.cantidad - item.cantidad;
        const nuevoEstado = nuevaCantidad === 0 ? 'vendido' : jewelry.estado;

        db.run(
          'UPDATE jewelry SET cantidad = ?, estado = ? WHERE id = ?',
          [nuevaCantidad, nuevoEstado, item.id],
          (err) => {
            if (err && !hasError) {
              hasError = true;
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'Error al actualizar inventario' });
            }

            // Registrar venta mejorada
            db.run(
              `INSERT INTO sales (jewelry_id, jewelry_nombre, cantidad, precio_unitario, precio_total, cliente_info, metodo_pago, notas)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                item.id,
                jewelry.nombre,
                item.cantidad,
                jewelry.precio_venta,
                jewelry.precio_venta * item.cantidad,
                cliente_info || null,
                metodo_pago || 'web',
                notas || null
              ],
              async (err) => {
                if (err) {
                  console.error('Error al registrar venta:', err);
                }

                // Registrar auditoría de venta
                try {
                  await logInventoryChange(
                    item.id,
                    0, // Sistema (venta pública)
                    'sistema',
                    'VENTA',
                    {
                      campo: 'cantidad',
                      valorAnterior: cantidadAnterior,
                      valorNuevo: nuevaCantidad,
                      descripcion: `Venta de ${item.cantidad} unidad(es) de "${jewelry.nombre}". Stock: ${cantidadAnterior} → ${nuevaCantidad}`
                    }
                  );
                } catch (auditErr) {
                  console.error('Error al registrar auditoría de venta:', auditErr);
                }

                completed++;

                if (completed === items.length && !hasError) {
                  db.run('COMMIT');
                  res.json({ message: 'Compra procesada exitosamente' });
                }
              }
            );
          }
        );
      });
    });
  });
};
