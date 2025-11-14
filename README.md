# Berillos Joyería

Página web moderna para joyería especializada en piezas de oro y esmeraldas.

## Características

- 🏪 **Tienda pública** con catálogo de joyas, filtros y carrito de compras
- 👨‍💼 **Panel de administración** con sistema de inventario completo
- 💎 **Gestión de inventario** con CRUD completo
- 📊 **Reportes y exportación** a CSV/Excel
- 🛒 **Sistema de ventas** con carrito de compras
- 📱 **Diseño responsive** compatible con móviles y tablets
- 🎨 **Diseño elegante** con paleta: blanco, dorado suave y verde esmeralda

## Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js + Express
- **Base de datos**: SQLite (fácil de configurar, sin instalación adicional)
- **Autenticación**: JWT (JSON Web Tokens)

## Estructura del proyecto

```
berillos-joyeria/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   └── server.js
├── frontend/
│   ├── assets/
│   │   ├── css/
│   │   ├── js/
│   │   └── images/
│   ├── admin/
│   └── index.html
└── README.md
```

## Instalación

1. Clonar el repositorio
2. Instalar dependencias del backend:
   ```bash
   cd backend
   npm install
   ```
3. Configurar variables de entorno (copiar `.env.example` a `.env`)
4. Iniciar el servidor:
   ```bash
   npm start
   ```
5. Abrir `frontend/index.html` en el navegador o usar un servidor local

## Credenciales por defecto

- **Usuario admin**: admin
- **Contraseña**: admin123

⚠️ **Importante**: Cambiar estas credenciales en producción

## Funcionalidades del inventario

- Listado completo de joyas
- Agregar, editar y eliminar piezas
- Filtros por estado (Disponible, Vendido, Reservado)
- Resumen automático: total de piezas, valor total y ganancia estimada
- Exportación a CSV/Excel
- Control de stock en tiempo real

## Funcionalidades de la tienda

- Catálogo público con imágenes
- Filtros por tipo (anillos, collares, aretes, manillas, dijes)
- Carrito de compras
- Actualización automática de inventario al comprar
- Formulario de contacto

## Licencia

Proyecto privado - Berillos Joyería © 2025
