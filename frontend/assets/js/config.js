// Configuración de la aplicación
const CONFIG = {
  API_URL: 'http://localhost:3000/api',

  // Endpoints
  ENDPOINTS: {
    // Auth
    LOGIN: '/auth/login',
    CHANGE_PASSWORD: '/auth/change-password',

    // Jewelry (público)
    JEWELRY_PUBLIC: '/jewelry/public',
    PURCHASE: '/jewelry/purchase',

    // Jewelry (admin)
    JEWELRY: '/jewelry',
    JEWELRY_SUMMARY: '/jewelry/summary',
    JEWELRY_EXPORT: '/jewelry/export',

    // Audit (admin)
    AUDIT: '/audit',
    AUDIT_STATS: '/audit/stats',
    AUDIT_JEWELRY: '/audit/jewelry',

    // Sales (admin)
    SALES: '/sales',
    SALES_SUMMARY: '/sales/summary',
    SALES_EXPORT: '/sales/export',
  },

  // Tipos de joyas
  JEWELRY_TYPES: {
    anillo: 'Anillo',
    collar: 'Collar',
    aretes: 'Aretes',
    manilla: 'Manilla',
    dije: 'Dije'
  },

  // Estados
  JEWELRY_STATUS: {
    disponible: 'Disponible',
    vendido: 'Vendido',
    reservado: 'Reservado'
  },

  // Emojis para tipos de joyas
  JEWELRY_ICONS: {
    anillo: '💍',
    collar: '📿',
    aretes: '💎',
    manilla: '⌚',
    dije: '🔖'
  }
};

// Utilidades
const utils = {
  // Formatear precio en pesos colombianos
  formatPrice(price) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  },

  // Formatear fecha
  formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  },

  // Formatear fecha y hora
  formatDateTime(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  },

  // Obtener token de localStorage
  getToken() {
    return localStorage.getItem('admin_token');
  },

  // Guardar token
  setToken(token) {
    localStorage.setItem('admin_token', token);
  },

  // Eliminar token
  removeToken() {
    localStorage.removeItem('admin_token');
  },

  // Verificar si está autenticado
  isAuthenticated() {
    return !!this.getToken();
  },

  // Headers para requests autenticados
  getAuthHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.getToken()}`
    };
  },

  // Mostrar notificación
  showNotification(message, type = 'success') {
    // Implementación simple - puedes mejorarla con una librería de notificaciones
    alert(message);
  },

  // Confirmar acción
  confirm(message) {
    return window.confirm(message);
  }
};
