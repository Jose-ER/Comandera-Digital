/* =====================================================================
   CATÁLOGO DE PRODUCTOS Y MODIFICADORES RÁPIDOS
   ===================================================================== */
const PRODUCTOS = [
  // Platos Marinos
  { id: 'm1', name: 'Ceviche Clásico', category: 'marinos', price: 28.00, desc: 'Pesca del día en leche de tigre clásica, camote glaseado y choclo.', icon: 'fa-fish' },
  { id: 'm2', name: 'Ceviche Mixto', category: 'marinos', price: 34.00, desc: 'Pescado fresco, pulpo, calamar y langostinos al limón.', icon: 'fa-shrimp' },
  { id: 'm3', name: 'Leche de Tigre', category: 'marinos', price: 20.00, desc: 'Concentrado cítrico con trozos de pescado, chicharrón y cancha.', icon: 'fa-martini-glass-citrus' },
  { id: 'm4', name: 'Jalea Mixta', category: 'marinos', price: 38.00, desc: 'Chicharrón crocante de pescado y mariscos con sarsa criolla.', icon: 'fa-plate-wheat' },
  { id: 'm5', name: 'Arroz con Mariscos', category: 'marinos', price: 32.00, desc: 'Arroz cremoso salteado con mariscos, queso parmesano y culantro.', icon: 'fa-bowl-food' },
  { id: 'm6', name: 'Chaufa de Mariscos', category: 'marinos', price: 32.00, desc: 'Al wok con salsa de soya, tortilla de huevo y mariscos frescos.', icon: 'fa-fire-burner' },
  { id: 'm7', name: 'Tiradito de Pescado', category: 'marinos', price: 30.00, desc: 'Láminas de pescado en crema de ají amarillo y chalaquita.', icon: 'fa-fish-fins' },
  { id: 'm8', name: 'Sudado de Pescado', category: 'marinos', price: 33.00, desc: 'Filete cocido lentamente en chicha de jora, tomate y yuca.', icon: 'fa-pot-food' },
  // Bebidas Heladas
  { id: 'b1', name: 'Chicha Morada (Jarra 1L)', category: 'bebidas', price: 14.00, desc: 'Heladita con limón, manzana y un toque de canela.', icon: 'fa-wine-bottle' },
  { id: 'b2', name: 'Maracuyá Frozen (Jarra 1L)', category: 'bebidas', price: 15.00, desc: 'Refrescante jugo de maracuyá bien helado.', icon: 'fa-glass-water' },
  { id: 'b3', name: 'Limonada Frozen', category: 'bebidas', price: 12.00, desc: 'Limón recién exprimido granizado con hielo.', icon: 'fa-lemon' },
  { id: 'b4', name: 'Inca Kola 500ml', category: 'bebidas', price: 6.00, desc: 'Personal helada.', icon: 'fa-bottle-water' },
  { id: 'b5', name: 'Coca-Cola 500ml', category: 'bebidas', price: 6.00, desc: 'Personal helada.', icon: 'fa-bottle-water' },
  { id: 'b6', name: 'Cerveza Pilsen 630ml', category: 'bebidas', price: 12.00, desc: 'Al polo, bien helada.', icon: 'fa-beer-mug-empty' },
  { id: 'b7', name: 'Cerveza Cusqueña Trigo', category: 'bebidas', price: 13.00, desc: 'Botella personal bien fría.', icon: 'fa-beer-mug-empty' },
  { id: 'b8', name: 'Agua San Luis 625ml', category: 'bebidas', price: 4.50, desc: 'Sin gas, helada o al tiempo.', icon: 'fa-droplet' }
];

const MODIFICADORES_RAPIDOS = {
  marinos: ['Sin picante', 'Poco picante', 'Bien picante', 'Sin cebolla', 'Sin culantro', 'Ají aparte', 'Para llevar'],
  bebidas: ['Bien helada', 'Sin hielo', 'Poco hielo', 'Con vaso', 'Al tiempo', 'Para llevar']
};

// Clave para guardar las comandas en el almacenamiento local del navegador
const STORAGE_KEY = 'comandera_digital_orders_v1';
const ROLE_KEY = 'mi_yessenia_usuario_rol';
const USER_NAME_KEY = 'mi_yessenia_usuario_nombre';

// Estado global e instancias de modales de Bootstrap
let tableModalInstance = null;
let orderModalInstance = null;
let noteModalInstance = null;
let confirmClearHistoryModalInstance = null;
let confirmLogoutModalInstance = null;
const state = {
  selectedTable: 'Mesa 1',
  customerName: '',
  category: 'todos',
  search: '',
  cart: [],
  priority: 'Normal',
  generalNote: '',
  editingNoteProductId: null,
  historyFilter: 'Todas',
  orders: []
};

// Da formato de moneda peruana (S/)
function formatearSoles(monto) {
  return `S/ ${Number(monto).toFixed(2)}`;
}

// Verifica que exista una sesión activa (persistente hasta que el mesero cierre sesión)
function verificarSesionMesero() {
  const rol = localStorage.getItem(ROLE_KEY);
  if (!rol) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Abre el modal de confirmación antes de cerrar sesión
function cerrarSesionMesero() {
  const modalEl = document.getElementById('confirmLogoutModal');
  if (!modalEl) {
    console.error('No se encontró el modal #confirmLogoutModal en el HTML');
    return;
  }
  confirmLogoutModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
  confirmLogoutModalInstance.show();
}

// Cierra la sesión del mesero y regresa al login
function confirmarCerrarSesionMesero() {
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(USER_NAME_KEY);
  localStorage.removeItem('comandera_admin_logueado');
  window.location.href = 'login.html';
}

// Carga las comandas guardadas desde localStorage
function cargarComandas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state.orders = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.orders = [];
  }
}

// Guarda las comandas actuales en localStorage
function guardarComandas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.orders));
  } catch (e) {
    console.error('Error al guardar comandas:', e);
  }
}

// Muestra una notificación flotante temporal (Toast de Bootstrap)
function mostrarToast(mensaje, tipo = 'success') {
  const container = document.getElementById('toast-container');
  const claseColor =
    tipo === 'success' ? 'text-bg-success' :
    tipo === 'warning' ? 'text-bg-warning' : 'bg-ocean text-white';

  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center ${claseColor} border-0 shadow w-100`;
  toastEl.setAttribute('role', 'alert');
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body fw-semibold small">
        <i class="fa-solid fa-circle-info me-2"></i>${mensaje}
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;

  container.appendChild(toastEl);
  const bsToast = new bootstrap.Toast(toastEl, { delay: 2400 });
  bsToast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

// Verifica si una mesa tiene al menos una comanda sin pagar
function mesaOcupada(mesa) {
  return state.orders.some(o => o.table === mesa && o.status !== 'Pagado');
}

/* =====================================================================
   NAVEGACIÓN ENTRE VISTAS (Menú / Comandas)
   ===================================================================== */

function cambiarVista(vista) {
  const menuView = document.getElementById('view-menu');
  const historyView = document.getElementById('view-history');
  const navMenuBtn = document.getElementById('nav-menu-btn');
  const navHistoryBtn = document.getElementById('nav-history-btn');
  const customerBar = document.getElementById('customer-bar');
  const floatingBar = document.getElementById('floating-order-bar');

  if (vista === 'menu') {
    menuView.classList.remove('d-none');
    historyView.classList.add('d-none');
    customerBar.classList.remove('d-none');
    floatingBar.classList.remove('d-none');

    navMenuBtn.classList.add('active-nav-btn');
    navMenuBtn.classList.remove('text-white-50');
    navHistoryBtn.classList.remove('active-nav-btn');
    navHistoryBtn.classList.add('text-white-50');
    renderizarMenu();
  } else {
    menuView.classList.add('d-none');
    historyView.classList.remove('d-none');
    customerBar.classList.add('d-none');
    floatingBar.classList.add('d-none');

    navHistoryBtn.classList.add('active-nav-btn');
    navHistoryBtn.classList.remove('text-white-50');
    navMenuBtn.classList.remove('active-nav-btn');
    navMenuBtn.classList.add('text-white-50');
    renderizarHistorial();
  }
}

/* =====================================================================
   SELECTOR DE MESAS (Plano escalonado de 3 columnas / 10 mesas)
   ===================================================================== */

function abrirModalMesas() {
  renderizarPlanoMesas();
  tableModalInstance.show();
}

function seleccionarMesa(mesa) {
  state.selectedTable = mesa;
  actualizarCabeceraMesa();
  tableModalInstance.hide();
  mostrarToast(`Seleccionado: ${mesa}`, 'info');
}

function actualizarCabeceraMesa() {
  document.getElementById('selected-table-label').textContent = state.selectedTable;
  document.getElementById('bar-table-label').textContent = state.selectedTable;
  document.getElementById('modal-table-chip').textContent = state.selectedTable;

  const dot = document.getElementById('table-status-dot');
  if (mesaOcupada(state.selectedTable)) {
    dot.className = 'status-dot bg-wine';
  } else {
    dot.className = 'status-dot bg-success';
  }
}

function renderizarPlanoMesas() {
  const grid = document.getElementById('tables-grid');

  const crearBotonMesa = (mesa) => {
    const ocupada = mesaOcupada(mesa);
    const seleccionada = state.selectedTable === mesa;
    const clases = [
      'table-tile',
      seleccionada ? 'selected' : '',
      ocupada ? 'occupied' : ''
    ].join(' ');

    return `
      <button type="button" onclick="seleccionarMesa('${mesa}')" class="${clases}">
        <div class="d-flex align-items-center gap-1">
          <span class="fw-bold small text-ocean">${mesa}</span>
          <span class="status-dot ${ocupada ? 'bg-wine' : 'bg-success'}"></span>
        </div>
        <span class="small fw-semibold ${ocupada ? 'text-wine' : 'text-success'}" style="font-size: 0.7rem;">
          ${ocupada ? 'Ocupada' : 'Libre'}
        </span>
      </button>
    `;
  };

  const llevarOcupado = mesaOcupada('Para llevar');
  const llevarSeleccionado = state.selectedTable === 'Para llevar';

  grid.innerHTML = `
    <!-- Distribución escalonada de 3 columnas (10 mesas) -->
    <div class="row g-2 align-items-center mb-3">
      <!-- Columna izquierda: Mesa 2 y Mesa 1 -->
      <div class="col-4 d-flex flex-column justify-content-center gap-4">
        ${crearBotonMesa('Mesa 2')}
        ${crearBotonMesa('Mesa 1')}
      </div>
      <!-- Columna central: Mesa 5, Mesa 4 y Mesa 3 -->
      <div class="col-4 d-flex flex-column justify-content-center gap-3">
        ${crearBotonMesa('Mesa 5')}
        ${crearBotonMesa('Mesa 4')}
        ${crearBotonMesa('Mesa 3')}
      </div>
      <!-- Columna derecha: Mesa 6 a Mesa 10 -->
      <div class="col-4 d-flex flex-column justify-content-between gap-2">
        ${crearBotonMesa('Mesa 6')}
        ${crearBotonMesa('Mesa 7')}
        ${crearBotonMesa('Mesa 8')}
        ${crearBotonMesa('Mesa 9')}
        ${crearBotonMesa('Mesa 10')}
      </div>
    </div>

    <!-- Opción Para llevar debajo de las mesas -->
    <button
      type="button"
      onclick="seleccionarMesa('Para llevar')"
      class="btn w-100 d-flex justify-content-between align-items-center p-3 rounded-3 border-2 ${llevarSeleccionado ? 'bg-light border-dark' : 'bg-white border'}"
    >
      <span class="fw-bold text-ocean">
        <i class="fa-solid fa-bag-shopping text-wine me-2"></i>Para llevar
      </span>
      <span class="d-flex align-items-center gap-2 small fw-semibold ${llevarOcupado ? 'text-wine' : 'text-success'}">
        ${llevarOcupado ? 'Ocupada' : 'Libre'}
        <span class="status-dot ${llevarOcupado ? 'bg-wine' : 'bg-success'}"></span>
      </span>
    </button>
  `;
}

/* =====================================================================
   MENÚ, FILTROS Y BÚSQUEDA
   ===================================================================== */

function seleccionarCategoria(cat) {
  state.category = cat;
  document.querySelectorAll('.cat-tab').forEach(btn => {
    if (btn.dataset.cat === cat) {
      btn.classList.add('btn-ocean');
      btn.classList.remove('btn-outline-ocean');
    } else {
      btn.classList.remove('btn-ocean');
      btn.classList.add('btn-outline-ocean');
    }
  });
  renderizarMenu();
}

function limpiarBusqueda() {
  document.getElementById('search-input').value = '';
  state.search = '';
  document.getElementById('clear-search-btn').classList.add('d-none');
  renderizarMenu();
}

function obtenerItemCarrito(productId) {
  return state.cart.find(item => item.id === productId);
}

function renderizarMenu() {
  const list = document.getElementById('menu-list');
  const empty = document.getElementById('empty-search');
  const query = state.search.trim().toLowerCase();

  const filtrados = PRODUCTOS.filter(p => {
    const matchCat = state.category === 'todos' || p.category === state.category;
    const matchQ = !query || p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query);
    return matchCat && matchQ;
  });

  if (filtrados.length === 0) {
    list.innerHTML = '';
    empty.classList.remove('d-none');
    return;
  }

  empty.classList.add('d-none');

  list.innerHTML = filtrados.map(p => {
    const enCarrito = obtenerItemCarrito(p.id);
    const qty = enCarrito ? enCarrito.qty : 0;
    const esBebida = p.category === 'bebidas';

    return `
      <div class="card product-card bg-white shadow-sm ${qty > 0 ? 'in-cart' : ''}">
        <div class="card-body p-2 p-sm-3 d-flex align-items-center gap-3">
          <div class="product-icon-box ${esBebida ? 'drink' : 'food'} d-flex align-items-center justify-content-center">
            <i class="fa-solid ${p.icon} fs-5"></i>
          </div>

          <div class="flex-grow-1 min-w-0">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <h3 class="small fw-bold text-ocean mb-0 text-truncate">${p.name}</h3>
              <span class="small fw-extrabold text-wine flex-shrink-0">${formatearSoles(p.price)}</span>
            </div>
            <p class="text-muted mb-0 mt-1" style="font-size: 0.72rem; line-height: 1.25;">${p.desc}</p>
            ${enCarrito && enCarrito.note ? `
              <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle mt-1" style="font-size: 0.65rem;">
                <i class="fa-regular fa-note-sticky me-1"></i>${enCarrito.note}
              </span>
            ` : ''}
          </div>

          <div class="d-flex flex-column align-items-center gap-1 flex-shrink-0">
            <button type="button" onclick="agregarAlCarrito('${p.id}')" class="btn btn-ocean add-btn d-flex align-items-center justify-content-center p-0" aria-label="Agregar ${p.name}">
              <i class="fa-solid fa-plus small"></i>
              ${qty > 0 ? `<span class="badge bg-wine rounded-pill qty-badge d-flex align-items-center justify-content-center">${qty}</span>` : ''}
            </button>
            ${qty > 0 ? `
              <button type="button" onclick="abrirModalNota('${p.id}')" class="btn btn-sm btn-light border py-0 px-2 fw-bold text-ocean" style="font-size: 0.65rem;">
                Nota
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* =====================================================================
   CARRITO Y BARRA FLOTANTE INFERIOR
   ===================================================================== */

function agregarAlCarrito(productId) {
  const producto = PRODUCTOS.find(p => p.id === productId);
  if (!producto) return;

  const existente = obtenerItemCarrito(productId);
  if (existente) {
    existente.qty += 1;
  } else {
    state.cart.push({ ...producto, qty: 1, note: '' });
  }
  actualizarBarraFlotante(true);
  renderizarMenu();
}

function cambiarCantidad(productId, delta) {
  const idx = state.cart.findIndex(i => i.id === productId);
  if (idx === -1) return;

  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  actualizarBarraFlotante(false);
  renderizarMenu();
  renderizarItemsPedido();
}

function eliminarDelCarrito(productId) {
  state.cart = state.cart.filter(i => i.id !== productId);
  actualizarBarraFlotante(false);
  renderizarMenu();
  renderizarItemsPedido();
}

function obtenerTotalesCarrito() {
  const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = state.cart.reduce((s, i) => s + (i.price * i.qty), 0);
  return { totalItems, totalPrice };
}

function actualizarBarraFlotante(animar = false) {
  const { totalItems, totalPrice } = obtenerTotalesCarrito();
  document.getElementById('cart-total-items').textContent = totalItems;
  document.getElementById('cart-total-price').textContent = formatearSoles(totalPrice);

  if (animar) {
    const badge = document.getElementById('cart-badge-container');
    badge.classList.remove('animate-pop');
    void badge.offsetWidth;
    badge.classList.add('animate-pop');
  }
}

/* =====================================================================
   MODAL DEL PEDIDO ACTUAL Y ENVÍO A COCINA / BAR
   ===================================================================== */

function abrirModalPedido() {
  state.customerName = document.getElementById('customer-name-input').value.trim();
  document.getElementById('modal-table-chip').textContent = state.selectedTable;
  document.getElementById('modal-customer-label').textContent = state.customerName
    ? `Cliente: ${state.customerName}`
    : 'Sin nombre de cliente';
  document.getElementById('general-note-input').value = state.generalNote;

  renderizarItemsPedido();
  orderModalInstance.show();
}

function setPrioridad(prio) {
  state.priority = prio;
  const btnNormal = document.getElementById('prio-normal');
  const btnAlta = document.getElementById('prio-alta');

  if (prio === 'Normal') {
    btnNormal.className = 'btn btn-sm flex-grow-1 fw-bold btn-ocean';
    btnAlta.className = 'btn btn-sm flex-grow-1 fw-bold btn-outline-secondary';
  } else {
    btnAlta.className = 'btn btn-sm flex-grow-1 fw-bold btn-wine';
    btnNormal.className = 'btn btn-sm flex-grow-1 fw-bold btn-outline-secondary';
  }
}

function renderizarItemsPedido() {
  const container = document.getElementById('order-items-container');
  const { totalPrice } = obtenerTotalesCarrito();
  document.getElementById('modal-total-price').textContent = formatearSoles(totalPrice);
  const sendBtn = document.getElementById('send-order-btn');

  if (state.cart.length === 0) {
    sendBtn.disabled = true;
    container.innerHTML = `
      <div class="text-center py-4 px-3">
        <i class="fa-solid fa-basket-shopping fs-2 text-muted mb-2"></i>
        <p class="fw-bold text-ocean small mb-1">El pedido está vacío</p>
        <p class="text-muted small mb-0">Agrega platos marinos o bebidas heladas desde el menú.</p>
      </div>
    `;
    return;
  }

  sendBtn.disabled = false;

  container.innerHTML = state.cart.map(item => `
    <div class="bg-white rounded-3 p-3 border shadow-sm">
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div>
          <h4 class="small fw-bold text-ocean mb-0">${item.name}</h4>
          <small class="text-muted fw-semibold">${formatearSoles(item.price)} c/u · Subtotal: ${formatearSoles(item.price * item.qty)}</small>
        </div>
        <button type="button" onclick="eliminarDelCarrito('${item.id}')" class="btn btn-sm btn-link text-danger p-0">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>

      <div class="d-flex justify-content-between align-items-center gap-2">
        <button type="button" onclick="abrirModalNota('${item.id}')" class="btn btn-sm ${item.note ? 'btn-warning-subtle border-warning text-warning-emphasis' : 'btn-light border text-muted'} text-truncate" style="max-width: 58%; font-size: 0.72rem;">
          <i class="fa-regular fa-note-sticky me-1"></i>${item.note || 'Agregar nota'}
        </button>

        <div class="d-flex align-items-center gap-2 bg-light rounded-3 p-1 border">
          <button type="button" onclick="cambiarCantidad('${item.id}', -1)" class="btn btn-sm btn-white border py-0 px-2 fw-bold">-</button>
          <span class="small fw-extrabold text-ocean px-1">${item.qty}</span>
          <button type="button" onclick="cambiarCantidad('${item.id}', 1)" class="btn btn-sm btn-ocean py-0 px-2 fw-bold">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

function enviarComanda() {
  if (state.cart.length === 0) return;

  const { totalPrice } = obtenerTotalesCarrito();
  const notaGeneral = document.getElementById('general-note-input').value.trim();

  const nuevaComanda = {
    id: 'CMD-' + Date.now().toString().slice(-5),
    table: state.selectedTable,
    customerName: state.customerName || 'Cliente',
    items: state.cart.map(i => ({ ...i })),
    priority: state.priority,
    generalNote: notaGeneral,
    total: totalPrice,
    status: 'En preparación',
    timestamp: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
  };

  state.orders.unshift(nuevaComanda);
  guardarComandas();

  // Limpia el carrito para el siguiente pedido
  state.cart = [];
  state.generalNote = '';
  state.priority = 'Normal';
  document.getElementById('general-note-input').value = '';
  setPrioridad('Normal');

  orderModalInstance.hide();
  actualizarBarraFlotante(false);
  actualizarCabeceraMesa();
  actualizarBadgeHistorial();
  renderizarMenu();
  mostrarToast(`Comanda ${nuevaComanda.id} enviada a cocina y bar`, 'success');
}

/* =====================================================================
   MODAL DE NOTAS Y MODIFICADORES POR PRODUCTO
   ===================================================================== */

function abrirModalNota(productId) {
  const item = obtenerItemCarrito(productId);
  if (!item) return;

  state.editingNoteProductId = productId;
  document.getElementById('note-modal-item-name').textContent = item.name;
  document.getElementById('note-modal-textarea').value = item.note || '';

  const mods = MODIFICADORES_RAPIDOS[item.category] || [];
  document.getElementById('quick-modifiers-container').innerHTML = mods.map(m => `
    <button type="button" onclick="agregarModificadorRapido('${m}')" class="btn btn-sm btn-outline-ocean rounded-pill fw-semibold">
      + ${m}
    </button>
  `).join('');

  noteModalInstance.show();
}

function agregarModificadorRapido(mod) {
  const ta = document.getElementById('note-modal-textarea');
  const actual = ta.value.trim();
  if (!actual) {
    ta.value = mod;
  } else if (!actual.toLowerCase().includes(mod.toLowerCase())) {
    ta.value = `${actual}, ${mod}`;
  }
}

function limpiarNotaActual() {
  document.getElementById('note-modal-textarea').value = '';
}

function guardarNotaProducto() {
  if (!state.editingNoteProductId) return;
  const item = obtenerItemCarrito(state.editingNoteProductId);
  if (item) {
    item.note = document.getElementById('note-modal-textarea').value.trim();
  }
  noteModalInstance.hide();
  renderizarMenu();
  renderizarItemsPedido();
}

/* =====================================================================
   HISTORIAL DE COMANDAS ENVIADAS
   ===================================================================== */

function actualizarBadgeHistorial() {
  const activas = state.orders.filter(o => o.status !== 'Pagado').length;
  const badge = document.getElementById('history-count-badge');
  if (activas > 0) {
    badge.textContent = activas;
    badge.classList.remove('d-none');
  } else {
    badge.classList.add('d-none');
  }
}

function filtrarHistorial(mesa) {
  state.historyFilter = mesa;
  renderizarHistorial();
}

function cambiarEstadoComanda(orderId, nuevoEstado) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  order.status = nuevoEstado;
  guardarComandas();
  actualizarBadgeHistorial();
  actualizarCabeceraMesa();
  renderizarHistorial();
  mostrarToast(`Comanda ${orderId}: ${nuevoEstado}`, 'info');
}
// Abre el modal de confirmación antes de eliminar las comandas
function limpiarHistorial() {
  if (state.orders.length === 0) return;
  confirmClearHistoryModalInstance.show();
}

// Ejecuta el borrado del historial tras confirmar en el modal
function confirmarLimpiarHistorial() {
  state.orders = [];
  guardarComandas();
  actualizarBadgeHistorial();
  actualizarCabeceraMesa();
  renderizarHistorial();
  confirmClearHistoryModalInstance.hide();
  mostrarToast('Historial de comandas limpiado', 'warning');
}

function renderizarHistorial() {
  const list = document.getElementById('history-list');
  const empty = document.getElementById('empty-history');
  const filterBar = document.getElementById('history-filter-bar');

  const mesasUsadas = ['Todas', ...new Set(state.orders.map(o => o.table))];
  filterBar.innerHTML = mesasUsadas.map(m => `
    <button type="button" onclick="filtrarHistorial('${m}')" class="btn btn-sm rounded-pill fw-bold flex-shrink-0 ${state.historyFilter === m ? 'btn-ocean' : 'btn-outline-ocean'}">
      ${m}
    </button>
  `).join('');

  const filtradas = state.historyFilter === 'Todas'
    ? state.orders
    : state.orders.filter(o => o.table === state.historyFilter);

  if (filtradas.length === 0) {
    list.innerHTML = '';
    empty.classList.remove('d-none');
    return;
  }

  empty.classList.add('d-none');

  list.innerHTML = filtradas.map(order => {
    const badgeEstado =
      order.status === 'Pagado' ? 'bg-secondary' :
      order.status === 'Listo' ? 'bg-success' : 'bg-warning text-dark';

    return `
      <div class="card history-card border-0 shadow-sm bg-white">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <div class="d-flex align-items-center gap-2">
                <span class="fw-bold text-ocean">${order.table}</span>
                <span class="badge ${badgeEstado} rounded-pill">${order.status}</span>
                ${order.priority === 'Alta' ? '<span class="badge bg-wine rounded-pill">URGENTE</span>' : ''}
              </div>
              <small class="text-muted">${order.id} · ${order.timestamp} · ${order.customerName}</small>
            </div>
            <span class="fw-extrabold text-wine">${formatearSoles(order.total)}</span>
          </div>

          <div class="border-top border-bottom py-2 mb-2 small">
            ${order.items.map(i => `
              <div class="d-flex justify-content-between align-items-start mb-1">
                <div>
                  <strong class="text-ocean">${i.qty}x</strong> ${i.name}
                  ${i.note ? `<div class="text-muted fst-italic" style="font-size: 0.72rem;">Nota: ${i.note}</div>` : ''}
                </div>
                <span class="fw-semibold text-secondary">${formatearSoles(i.price * i.qty)}</span>
              </div>
            `).join('')}
            ${order.generalNote ? `<div class="mt-2 bg-light p-2 rounded-2 border"><strong>Nota mesa:</strong> ${order.generalNote}</div>` : ''}
          </div>

          <div class="d-flex align-items-center gap-2">
            ${order.status === 'En preparación' ? `
              <button type="button" onclick="cambiarEstadoComanda('${order.id}', 'Listo')" class="btn btn-sm btn-success fw-bold flex-grow-1">
                Marcar Listo
              </button>
            ` : ''}
            ${order.status !== 'Pagado' ? `
              <button type="button" onclick="agregarMasAMesa('${order.table}')" class="btn btn-sm btn-outline-ocean fw-bold">
                + Agregar
              </button>
              <button type="button" onclick="cambiarEstadoComanda('${order.id}', 'Pagado')" class="btn btn-sm btn-ocean fw-bold flex-grow-1">
                Pagado / Liberar
              </button>
            ` : `
              <small class="text-muted fw-semibold"><i class="fa-solid fa-check-double me-1"></i>Cuenta cerrada</small>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* =====================================================================
   INICIALIZACIÓN DE LA APLICACIÓN
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Verifica sesión persistente antes de iniciar la comandera
  if (!verificarSesionMesero()) return;

  // Inicializa los modales de Bootstrap
  tableModalInstance = new bootstrap.Modal(document.getElementById('tableModal'));
  orderModalInstance = new bootstrap.Modal(document.getElementById('orderModal'));
  noteModalInstance = new bootstrap.Modal(document.getElementById('noteModal'));
  confirmClearHistoryModalInstance = new bootstrap.Modal(document.getElementById('confirmClearHistoryModal'));
  confirmLogoutModalInstance = new bootstrap.Modal(document.getElementById('confirmLogoutModal'));
  cargarComandas();
  actualizarCabeceraMesa();
  actualizarBadgeHistorial();
  actualizarBarraFlotante(false);
  renderizarMenu();

  // Eventos de cabecera y buscador
  document.getElementById('open-table-modal-btn').addEventListener('click', abrirModalMesas);

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    document.getElementById('clear-search-btn').classList.toggle('d-none', !state.search);
    renderizarMenu();
  });

  document.getElementById('customer-name-input').addEventListener('input', (e) => {
    state.customerName = e.target.value.trim();
  });
});