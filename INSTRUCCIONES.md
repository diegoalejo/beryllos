# 📖 Instrucciones de Instalación y Uso - Berillos Joyería

## 🚀 Instalación

### Requisitos Previos

- Node.js (versión 14 o superior)
- npm (viene con Node.js)

### Paso 1: Configurar el Backend

1. Navegar a la carpeta del backend:
   ```bash
   cd backend
   ```

2. Instalar las dependencias:
   ```bash
   npm install
   ```

3. Crear el archivo de configuración `.env`:
   ```bash
   cp .env.example .env
   ```

4. (Opcional) Editar el archivo `.env` para cambiar las credenciales por defecto:
   ```
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=admin123
   JWT_SECRET=tu_clave_secreta_super_segura
   ```

5. Iniciar el servidor:
   ```bash
   npm start
   ```

   Para desarrollo con auto-recarga:
   ```bash
   npm run dev
   ```

   El servidor se iniciará en: `http://localhost:3000`

### Paso 2: Configurar el Frontend

El frontend es estático y no requiere instalación. Puedes abrirlo de dos formas:

#### Opción A: Abrir directamente en el navegador
```bash
# Desde la raíz del proyecto
open frontend/index.html
```

#### Opción B: Usar un servidor local (recomendado)

Usando Python:
```bash
cd frontend
python3 -m http.server 8080
```

Usando Node.js (http-server):
```bash
npm install -g http-server
cd frontend
http-server -p 8080
```

Luego abrir en el navegador: `http://localhost:8080`

## 🎯 Uso de la Aplicación

### 1️⃣ Tienda Pública (Clientes)

**URL**: `http://localhost:8080/index.html` (o simplemente abre `index.html`)

**Funcionalidades:**

- ✨ **Navegar por las colecciones** de joyas disponibles
- 🔍 **Filtrar por tipo**: Anillos, Collares, Aretes, Manillas, Dijes
- 🛒 **Agregar al carrito** las joyas que desees
- 📝 **Revisar el carrito** y ajustar cantidades
- ✅ **Finalizar compra** (actualiza el inventario automáticamente)
- 📧 **Contacto** vía formulario, WhatsApp o correo
- ℹ️ **Conocer más** sobre Berillos Jewelry

### 2️⃣ Panel de Administración

**URL**: `http://localhost:8080/admin/login.html`

**Credenciales por defecto:**
- Usuario: `admin`
- Contraseña: `admin123`

⚠️ **IMPORTANTE**: Cambiar estas credenciales en producción

**Funcionalidades del Admin:**

#### Dashboard Principal
- 📊 Visualizar estadísticas en tiempo real:
  - Total de piezas disponibles
  - Valor total del inventario
  - Ganancia estimada
  - Piezas vendidas

#### Gestión de Inventario
- ➕ **Agregar nuevas joyas** con todos los detalles
- ✏️ **Editar joyas existentes**
- 🗑️ **Eliminar joyas** del inventario
- 🔍 **Filtrar por estado**: Disponible, Vendido, Reservado
- 🔍 **Filtrar por tipo**: Anillos, Collares, Aretes, etc.

#### Campos del Inventario
- ID (automático)
- Nombre de la joya
- Tipo (anillo, collar, aretes, manilla, dije)
- Material (ej: Oro 18k, Plata 925)
- Piedra (ej: Esmeralda)
- Peso en gramos
- Costo base
- Precio de venta
- Estado (disponible, vendido, reservado)
- Cantidad en stock
- Fecha de ingreso (automática)
- Notas adicionales

#### Exportación de Datos
- 📥 **Exportar inventario a CSV** con un solo clic
- El archivo incluye todos los campos del inventario
- Formato compatible con Excel y Google Sheets

## 📊 Estructura de la Base de Datos

La base de datos SQLite se crea automáticamente en `backend/database/berillos.db`

### Tablas:

1. **users** - Usuarios administradores
2. **jewelry** - Inventario de joyas
3. **sales** - Registro de ventas

## 🎨 Paleta de Colores

- **Primario**: Verde esmeralda (#0f766e, #14b8a6)
- **Secundario**: Dorado (#d4af37, #f4e4b1)
- **Fondo**: Blanco (#ffffff, #f8f9fa)
- **Textos**: Negro (#1a1a1a), Gris (#495057)

## 🔧 API Endpoints

### Públicos (sin autenticación)

```
GET  /api/jewelry/public        - Obtener joyas disponibles
GET  /api/jewelry/public/:id    - Obtener joya por ID
POST /api/jewelry/purchase      - Procesar compra
```

### Autenticación

```
POST /api/auth/login            - Iniciar sesión
POST /api/auth/change-password  - Cambiar contraseña
```

### Protegidos (requieren token JWT)

```
GET    /api/jewelry             - Obtener todo el inventario
GET    /api/jewelry/summary     - Obtener resumen/estadísticas
GET    /api/jewelry/export      - Exportar inventario a CSV
POST   /api/jewelry             - Crear nueva joya
PUT    /api/jewelry/:id         - Actualizar joya
DELETE /api/jewelry/:id         - Eliminar joya
```

## 🛠️ Solución de Problemas

### El servidor no inicia

1. Verificar que Node.js esté instalado:
   ```bash
   node --version
   ```

2. Verificar que las dependencias estén instaladas:
   ```bash
   cd backend
   npm install
   ```

3. Verificar que el puerto 3000 no esté en uso:
   ```bash
   lsof -ti:3000
   ```

### La tienda no muestra joyas

1. Verificar que el servidor backend esté corriendo
2. Abrir la consola del navegador (F12) y revisar errores
3. Verificar que la URL del API en `frontend/assets/js/config.js` sea correcta:
   ```javascript
   API_URL: 'http://localhost:3000/api'
   ```

### Error de CORS

Si aparece un error de CORS, asegurarse de que el archivo `.env` tenga:
```
CORS_ORIGIN=*
```

O especificar el origen del frontend:
```
CORS_ORIGIN=http://localhost:8080
```

### No puedo iniciar sesión en el admin

1. Verificar las credenciales en el archivo `.env`
2. Verificar que el servidor esté corriendo
3. Revisar la consola del navegador por errores

## 📱 Responsive Design

La aplicación está optimizada para:

- 💻 **Desktop** (1200px+)
- 📱 **Tablet** (768px - 1199px)
- 📱 **Móvil** (menos de 768px)

## 🔐 Seguridad

- Las contraseñas se almacenan encriptadas con bcrypt
- Autenticación mediante JWT (JSON Web Tokens)
- Tokens expiran en 24 horas
- Validación de datos en backend

⚠️ **Para producción:**
1. Cambiar `JWT_SECRET` en `.env`
2. Cambiar credenciales de admin
3. Configurar `CORS_ORIGIN` específico
4. Usar HTTPS
5. Configurar variables de entorno en el servidor

## 📞 Soporte

Para reportar problemas o sugerencias:
- Revisar los logs del servidor backend
- Revisar la consola del navegador
- Verificar que todos los archivos estén en su lugar

## 🎉 ¡Listo!

Tu aplicación de Berillos Joyería está configurada y lista para usar.

- Tienda pública: Abre `frontend/index.html`
- Panel admin: Abre `frontend/admin/login.html`

¡Disfruta gestionando tu joyería! 💎✨
