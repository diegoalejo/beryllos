// Estado de la aplicación
let allJewelry = [];
let filteredJewelry = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Inicializar aplicación
document.addEventListener('DOMContentLoaded', () => {
  loadJewelry();
  updateCartCount();
});

// Cargar joyas desde la API
async function loadJewelry() {
  try {
    const response = await fetch(`${CONFIG.API_URL}${CONFIG.ENDPOINTS.JEWELRY_PUBLIC}`);

    if (!response.ok) {
      throw new Error('Error al cargar las joyas');
    }

    allJewelry = await response.json();
    filteredJewelry = allJewelry;
    renderJewelry();
  } catch (error) {
    console.error('Error:', error);
    document.getElementById('jewelryGrid').innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
        <p style="color: var(--color-danger); font-size: 1.25rem;">
          ❌ Error al cargar las joyas. Por favor, asegúrate de que el servidor esté ejecutándose.
        </p>
        <p style="color: var(--color-gray-dark); margin-top: 1rem;">
          Ejecuta: <code>cd backend && npm install && npm start</code>
        </p>
      </div>
    `;
  }
}

// Renderizar joyas en el grid
function renderJewelry() {
  const grid = document.getElementById('jewelryGrid');

  if (filteredJewelry.length === 0) {
    grid.innerHTML = `
      <div class="col-md-12" style="text-align: center; padding: 3rem;">
        <p style="color: #666; font-size: 1.25rem;">
          No se encontraron joyas en esta categoría
        </p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredJewelry.map(jewelry => `
    <div class="col-md-4">
      <div class="full product_blog margin_top_30">
        <div class="product-image-placeholder" style="background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%); height: 300px; display: flex; align-items: center; justify-content: center; font-size: 5rem; border-radius: 5px; margin-bottom: 15px;">
          ${CONFIG.JEWELRY_ICONS[jewelry.tipo] || '💎'}
        </div>
        <h3>
          <span style="color: #D4AF37 !important;">${utils.formatPrice(jewelry.precio_venta)}</span>
          ${jewelry.nombre}
        </h3>
        <p style="color: #666; margin: 10px 0;">
          ${jewelry.material}${jewelry.piedra ? ` - ${jewelry.piedra}` : ''}
        </p>
        <p style="color: ${jewelry.cantidad > 0 ? '#D4AF37' : '#ff4444'}; margin: 10px 0; font-weight: bold;">
          ${jewelry.cantidad > 0 ? `✓ ${jewelry.cantidad} disponible(s)` : '❌ Agotado'}
        </p>
        <button
          onclick="addToCart(${jewelry.id})"
          ${jewelry.cantidad === 0 ? 'disabled' : ''}
          style="background: ${jewelry.cantidad > 0 ? '#D4AF37' : '#ccc'}; color: white; border: none; padding: 12px 30px; border-radius: 5px; cursor: ${jewelry.cantidad > 0 ? 'pointer' : 'not-allowed'}; font-size: 16px; font-weight: bold; transition: all 0.3s;"
          onmouseover="if(${jewelry.cantidad > 0}) this.style.background='#C9A961'"
          onmouseout="if(${jewelry.cantidad > 0}) this.style.background='#D4AF37'"
        >
          ${jewelry.cantidad > 0 ? '🛒 Agregar al carrito' : 'Agotado'}
        </button>
      </div>
    </div>
  `).join('');
}

// Filtrar joyas por tipo
function filterJewelry(type) {
  // Actualizar botones activos
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');

  // Filtrar
  if (type === 'todos') {
    filteredJewelry = allJewelry;
  } else {
    filteredJewelry = allJewelry.filter(j => j.tipo === type);
  }

  renderJewelry();
}

// Agregar al carrito
function addToCart(jewelryId) {
  const jewelry = allJewelry.find(j => j.id === jewelryId);

  if (!jewelry || jewelry.cantidad === 0) {
    utils.showNotification('Esta joya no está disponible', 'error');
    return;
  }

  const cartItem = cart.find(item => item.id === jewelryId);

  if (cartItem) {
    if (cartItem.cantidad >= jewelry.cantidad) {
      utils.showNotification('No hay más stock disponible', 'warning');
      return;
    }
    cartItem.cantidad++;
  } else {
    cart.push({
      id: jewelry.id,
      nombre: jewelry.nombre,
      precio: jewelry.precio_venta,
      cantidad: 1,
      maxStock: jewelry.cantidad
    });
  }

  saveCart();
  updateCartCount();
  utils.showNotification('✓ Agregado al carrito', 'success');
}

// Guardar carrito en localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Actualizar contador del carrito
function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
  document.getElementById('cartCount').textContent = totalItems;
}

// Toggle del modal del carrito
function toggleCart() {
  const modal = document.getElementById('cartModal');
  const currentDisplay = modal.style.display;

  if (currentDisplay === 'none' || currentDisplay === '') {
    modal.style.display = 'block';
    renderCart();
  } else {
    modal.style.display = 'none';
  }
}

// Cerrar modal al hacer click fuera de él
window.onclick = function(event) {
  const modal = document.getElementById('cartModal');
  if (event.target === modal) {
    modal.style.display = 'none';
  }
}

// Renderizar carrito
function renderCart() {
  const container = document.getElementById('cartItems');

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <p style="font-size: 3rem; margin-bottom: 1rem;">🛒</p>
        <p style="font-size: 1.25rem; color: #666;">Tu carrito está vacío</p>
      </div>
    `;
    return;
  }

  const total = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  container.innerHTML = `
    ${cart.map((item, index) => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; border-bottom: 1px solid #eee; margin-bottom: 10px;">
        <div style="flex: 1;">
          <div style="font-weight: bold; margin-bottom: 5px;">${item.nombre}</div>
          <div style="color: #D4AF37; font-size: 14px;">${utils.formatPrice(item.precio)}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 10px;">
          <button onclick="updateQuantity(${index}, -1)" style="width: 30px; height: 30px; border: 1px solid #D4AF37; background: white; color: #D4AF37; border-radius: 3px; cursor: pointer; font-weight: bold;">-</button>
          <span style="min-width: 30px; text-align: center; font-weight: bold;">${item.cantidad}</span>
          <button onclick="updateQuantity(${index}, 1)" style="width: 30px; height: 30px; border: 1px solid #D4AF37; background: white; color: #D4AF37; border-radius: 3px; cursor: pointer; font-weight: bold;">+</button>
        </div>
        <button onclick="removeFromCart(${index})" style="margin-left: 15px; background: none; border: none; color: #ff4444; font-size: 20px; cursor: pointer; font-weight: bold;">✕</button>
      </div>
    `).join('')}

    <div style="padding: 20px; border-top: 2px solid #D4AF37; margin-top: 20px;">
      <div style="font-size: 1.5rem; font-weight: bold; text-align: right; margin-bottom: 20px;">
        Total: ${utils.formatPrice(total)}
      </div>
      <button onclick="checkout()" style="width: 100%; background: #D4AF37; color: white; border: none; padding: 15px; border-radius: 5px; cursor: pointer; font-size: 18px; font-weight: bold; transition: all 0.3s;" onmouseover="this.style.background='#C9A961'" onmouseout="this.style.background='#D4AF37'">
        Finalizar Compra
      </button>
    </div>
  `;
}

// Actualizar cantidad en el carrito
function updateQuantity(index, change) {
  const item = cart[index];
  const newQuantity = item.cantidad + change;

  if (newQuantity <= 0) {
    removeFromCart(index);
    return;
  }

  if (newQuantity > item.maxStock) {
    utils.showNotification('No hay más stock disponible', 'warning');
    return;
  }

  item.cantidad = newQuantity;
  saveCart();
  updateCartCount();
  renderCart();
}

// Eliminar del carrito
function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}

// Finalizar compra
async function checkout() {
  if (cart.length === 0) {
    utils.showNotification('El carrito está vacío', 'warning');
    return;
  }

  if (!utils.confirm('¿Confirmar compra?')) {
    return;
  }

  try {
    const items = cart.map(item => ({
      id: item.id,
      cantidad: item.cantidad
    }));

    const response = await fetch(`${CONFIG.API_URL}${CONFIG.ENDPOINTS.PURCHASE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ items })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al procesar la compra');
    }

    utils.showNotification('✓ ¡Compra realizada exitosamente!', 'success');

    // Limpiar carrito
    cart = [];
    saveCart();
    updateCartCount();
    toggleCart();

    // Recargar joyas para actualizar stock
    loadJewelry();

  } catch (error) {
    console.error('Error:', error);
    utils.showNotification(error.message, 'error');
  }
}

// Toggle menú móvil
function toggleMobileMenu() {
  const navMenu = document.getElementById('navMenu');
  navMenu.classList.toggle('active');
}

// Manejar formulario de contacto
function handleContact(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const data = Object.fromEntries(formData);

  // Aquí podrías enviar el mensaje a un servidor o servicio de email
  console.log('Formulario de contacto:', data);

  utils.showNotification('✓ Mensaje enviado. Nos pondremos en contacto pronto.', 'success');
  event.target.reset();
}

// Smooth scroll para links de navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
