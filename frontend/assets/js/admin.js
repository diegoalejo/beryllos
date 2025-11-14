// Verificar autenticación
if (!utils.isAuthenticated()) {
  window.location.href = 'login.html';
}

// Estado de la aplicación admin
let allInventory = [];
let filteredInventory = [];
let editingJewelry = null;

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  loadDashboardStats();
  loadInventory();
});

// Cargar estadísticas del dashboard
async function loadDashboardStats() {
  try {
    const response = await fetch(`${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY_SUMMARY}`, {
      headers: utils.getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        logout();
        return;
      }
      throw new Error('Error al cargar estadísticas');
    }

    const stats = await response.json();
    renderDashboardStats(stats);

  } catch (error) {
    console.error('Error:', error);
  }
}

// Renderizar estadísticas
function renderDashboardStats(stats) {
  const container = document.getElementById('dashboardStats');

  container.innerHTML = `
    <div class="stat-card">
      <div class="stat-icon">💎</div>
      <div class="stat-info">
        <h3>${stats.totalPiezas}</h3>
        <p>Piezas Disponibles</p>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon">💰</div>
      <div class="stat-info">
        <h3>${utils.formatPrice(stats.valorInventario)}</h3>
        <p>Valor Inventario</p>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon">📈</div>
      <div class="stat-info">
        <h3>${utils.formatPrice(stats.gananciaEstimada)}</h3>
        <p>Ganancia Estimada</p>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon">✅</div>
      <div class="stat-info">
        <h3>${stats.vendidos}</h3>
        <p>Piezas Vendidas</p>
      </div>
    </div>
  `;
}

// Cargar inventario
async function loadInventory() {
  try {
    const response = await fetch(`${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY}`, {
      headers: utils.getAuthHeaders()
    });

    if (!response.ok) {
      if (response.status === 401) {
        logout();
        return;
      }
      throw new Error('Error al cargar inventario');
    }

    allInventory = await response.json();
    filteredInventory = allInventory;
    renderInventory();

  } catch (error) {
    console.error('Error:', error);
    utils.showNotification('Error al cargar inventario', 'error');
  }
}

// Filtrar inventario
function filterInventory() {
  const statusFilter = document.getElementById('statusFilter').value;
  const typeFilter = document.getElementById('typeFilter').value;

  filteredInventory = allInventory.filter(item => {
    const matchStatus = !statusFilter || item.estado === statusFilter;
    const matchType = !typeFilter || item.tipo === typeFilter;
    return matchStatus && matchType;
  });

  renderInventory();
}

// Renderizar tabla de inventario
function renderInventory() {
  const tbody = document.getElementById('inventoryTableBody');

  if (filteredInventory.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="12" style="text-align: center; padding: 3rem; color: var(--color-gray-dark);">
          No se encontraron joyas con estos filtros
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filteredInventory.map(item => `
    <tr>
      <td>${item.id}</td>
      <td><strong>${item.nombre}</strong></td>
      <td>${CONFIG.JEWELRY_TYPES[item.tipo] || item.tipo}</td>
      <td>${item.material}</td>
      <td>${item.piedra || '-'}</td>
      <td>${item.peso || '-'}</td>
      <td>${utils.formatPrice(item.costo_base)}</td>
      <td>${utils.formatPrice(item.precio_venta)}</td>
      <td>
        <span class="status-badge status-${item.estado}">
          ${CONFIG.JEWELRY_STATUS[item.estado]}
        </span>
      </td>
      <td>${item.cantidad}</td>
      <td>${utils.formatDate(item.fecha_ingreso)}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-edit" onclick="editJewelry(${item.id})">Editar</button>
          <button class="btn-delete" onclick="deleteJewelry(${item.id})">Eliminar</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Abrir modal para agregar
function openAddModal() {
  editingJewelry = null;
  document.getElementById('modalTitle').textContent = 'Agregar Joya';
  document.getElementById('jewelryForm').reset();
  document.getElementById('jewelryId').value = '';
  document.getElementById('jewelryModal').classList.add('active');
}

// Editar joya
function editJewelry(id) {
  const jewelry = allInventory.find(j => j.id === id);
  if (!jewelry) return;

  editingJewelry = jewelry;
  document.getElementById('modalTitle').textContent = 'Editar Joya';

  // Llenar formulario
  document.getElementById('jewelryId').value = jewelry.id;
  document.getElementById('nombre').value = jewelry.nombre;
  document.getElementById('tipo').value = jewelry.tipo;
  document.getElementById('material').value = jewelry.material;
  document.getElementById('piedra').value = jewelry.piedra || '';
  document.getElementById('peso').value = jewelry.peso || '';
  document.getElementById('costo_base').value = jewelry.costo_base;
  document.getElementById('precio_venta').value = jewelry.precio_venta;
  document.getElementById('estado').value = jewelry.estado;
  document.getElementById('cantidad').value = jewelry.cantidad;
  document.getElementById('notas').value = jewelry.notas || '';

  document.getElementById('jewelryModal').classList.add('active');
}

// Guardar joya (crear o actualizar)
async function handleSaveJewelry(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const data = {
    nombre: formData.get('nombre'),
    tipo: formData.get('tipo'),
    material: formData.get('material'),
    piedra: formData.get('piedra') || '',
    peso: parseFloat(formData.get('peso')) || 0,
    costo_base: parseFloat(formData.get('costo_base')),
    precio_venta: parseFloat(formData.get('precio_venta')),
    estado: formData.get('estado'),
    cantidad: parseInt(formData.get('cantidad')),
    notas: formData.get('notas') || ''
  };

  const id = document.getElementById('jewelryId').value;
  const isEditing = !!id;

  try {
    const url = isEditing
      ? `${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY}/${id}`
      : `${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY}`;

    const response = await fetch(url, {
      method: isEditing ? 'PUT' : 'POST',
      headers: utils.getAuthHeaders(),
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al guardar joya');
    }

    utils.showNotification(
      isEditing ? '✓ Joya actualizada exitosamente' : '✓ Joya creada exitosamente',
      'success'
    );

    closeModal();
    loadInventory();
    loadDashboardStats();

  } catch (error) {
    console.error('Error:', error);
    utils.showNotification(error.message, 'error');
  }
}

// Eliminar joya
async function deleteJewelry(id) {
  if (!utils.confirm('¿Estás seguro de eliminar esta joya?')) {
    return;
  }

  try {
    const response = await fetch(`${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY}/${id}`, {
      method: 'DELETE',
      headers: utils.getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al eliminar joya');
    }

    utils.showNotification('✓ Joya eliminada exitosamente', 'success');
    loadInventory();
    loadDashboardStats();

  } catch (error) {
    console.error('Error:', error);
    utils.showNotification(error.message, 'error');
  }
}

// Exportar inventario
async function exportInventory() {
  try {
    const response = await fetch(`${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY_EXPORT}`, {
      headers: utils.getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Error al exportar inventario');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventario-berillos-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();

    utils.showNotification('✓ Inventario exportado exitosamente', 'success');

  } catch (error) {
    console.error('Error:', error);
    utils.showNotification(error.message, 'error');
  }
}

// Cerrar modal
function closeModal() {
  document.getElementById('jewelryModal').classList.remove('active');
  editingJewelry = null;
}

// Cerrar sesión
function logout() {
  utils.removeToken();
  window.location.href = 'login.html';
}

// Fix: obtener referencia al formulario por clase
const jewelryForm = document.querySelector('.modal-form');
if (jewelryForm) {
  jewelryForm.id = 'jewelryForm';
}
