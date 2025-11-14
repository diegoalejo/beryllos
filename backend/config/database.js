const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../database/berillos.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con la base de datos:', err.message);
  } else {
    console.log('✓ Conectado a la base de datos SQLite');
    initializeDatabase();
  }
});

function initializeDatabase() {
  // Tabla de usuarios (administradores)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      nombre_completo TEXT,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de joyas (inventario)
  db.run(`
    CREATE TABLE IF NOT EXISTS jewelry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      tipo TEXT NOT NULL,
      material TEXT NOT NULL,
      piedra TEXT,
      peso REAL,
      costo_base REAL NOT NULL,
      precio_venta REAL NOT NULL,
      estado TEXT DEFAULT 'disponible',
      fecha_ingreso DATETIME DEFAULT CURRENT_TIMESTAMP,
      cantidad INTEGER DEFAULT 1,
      notas TEXT,
      imagen TEXT
    )
  `, (err) => {
    if (!err) {
      createDefaultAdmins();
      insertSampleData();
    }
  });

  // Tabla de ventas (mejorada con más detalles)
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      jewelry_id INTEGER NOT NULL,
      jewelry_nombre TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      precio_unitario REAL NOT NULL,
      precio_total REAL NOT NULL,
      fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP,
      cliente_info TEXT,
      metodo_pago TEXT,
      notas TEXT,
      FOREIGN KEY (jewelry_id) REFERENCES jewelry(id)
    )
  `);

  // Tabla de auditoría de cambios en inventario
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      jewelry_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      username TEXT NOT NULL,
      accion TEXT NOT NULL,
      campo_modificado TEXT,
      valor_anterior TEXT,
      valor_nuevo TEXT,
      detalles TEXT,
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (jewelry_id) REFERENCES jewelry(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);
}

function createDefaultAdmins() {
  const admins = [
    {
      username: process.env.ADMIN_USERNAME || 'admin',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      nombre_completo: 'Administrador Principal',
      email: 'admin@berillosjewelry.com'
    },
    {
      username: 'admin2',
      password: 'admin2123',
      nombre_completo: 'Administrador Secundario',
      email: 'admin2@berillosjewelry.com'
    }
  ];

  admins.forEach(admin => {
    db.get('SELECT id FROM users WHERE username = ?', [admin.username], (err, row) => {
      if (!row) {
        const hashedPassword = bcrypt.hashSync(admin.password, 10);
        db.run(
          'INSERT INTO users (username, password, role, nombre_completo, email) VALUES (?, ?, ?, ?, ?)',
          [admin.username, hashedPassword, 'admin', admin.nombre_completo, admin.email],
          (err) => {
            if (!err) {
              console.log(`✓ Usuario ${admin.username} creado`);
              console.log(`  Nombre: ${admin.nombre_completo}`);
              console.log(`  Password: ${admin.password}`);
            }
          }
        );
      }
    });
  });
}

function insertSampleData() {
  db.get('SELECT COUNT(*) as count FROM jewelry', (err, row) => {
    if (!err && row.count === 0) {
      const sampleJewelry = [
        {
          nombre: 'Anillo Esmeralda Imperial',
          tipo: 'anillo',
          material: 'Oro 18k',
          piedra: 'Esmeralda',
          peso: 5.2,
          costo_base: 2500000,
          precio_venta: 3500000,
          estado: 'disponible',
          cantidad: 3,
          notas: 'Esmeralda colombiana de 1.5 quilates'
        },
        {
          nombre: 'Collar Luxury Verde',
          tipo: 'collar',
          material: 'Oro 18k',
          piedra: 'Esmeraldas',
          peso: 8.5,
          costo_base: 4500000,
          precio_venta: 6200000,
          estado: 'disponible',
          cantidad: 2,
          notas: 'Collar con 7 esmeraldas engastadas'
        },
        {
          nombre: 'Aretes Clásicos',
          tipo: 'aretes',
          material: 'Oro 18k',
          piedra: 'Esmeralda',
          peso: 3.8,
          costo_base: 1800000,
          precio_venta: 2500000,
          estado: 'disponible',
          cantidad: 5,
          notas: 'Par de aretes con esmeraldas redondas'
        },
        {
          nombre: 'Manilla Elegante',
          tipo: 'manilla',
          material: 'Oro 18k',
          piedra: 'Sin piedra',
          peso: 12.0,
          costo_base: 3200000,
          precio_venta: 4300000,
          estado: 'disponible',
          cantidad: 4,
          notas: 'Brazalete de oro puro'
        },
        {
          nombre: 'Dije Corazón Esmeralda',
          tipo: 'dije',
          material: 'Oro 18k',
          piedra: 'Esmeralda',
          peso: 2.5,
          costo_base: 980000,
          precio_venta: 1450000,
          estado: 'disponible',
          cantidad: 8,
          notas: 'Dije en forma de corazón'
        },
        {
          nombre: 'Anillo Compromiso Premium',
          tipo: 'anillo',
          material: 'Oro blanco 18k',
          piedra: 'Esmeralda',
          peso: 4.8,
          costo_base: 5500000,
          precio_venta: 7500000,
          estado: 'reservado',
          cantidad: 1,
          notas: 'Anillo de compromiso con esmeralda de 2 quilates'
        }
      ];

      const stmt = db.prepare(`
        INSERT INTO jewelry (nombre, tipo, material, piedra, peso, costo_base, precio_venta, estado, cantidad, notas)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      sampleJewelry.forEach(item => {
        stmt.run(
          item.nombre, item.tipo, item.material, item.piedra, item.peso,
          item.costo_base, item.precio_venta, item.estado, item.cantidad, item.notas
        );
      });

      stmt.finalize(() => {
        console.log('✓ Datos de ejemplo insertados en el inventario');
      });
    }
  });
}

module.exports = db;
