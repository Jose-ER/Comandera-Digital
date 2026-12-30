/* =====================================================================
   CONFIGURACIÓN INICIAL, ESTADO GLOBAL Y DATOS DE PRUEBA (SOLO admin.html)
   ===================================================================== */
const SESSION_KEY = 'comandera_admin_logueado';

let tableDetailModalInstance = null;
let productModalInstance = null;
let confirmDeleteModalInstance = null;
let confirmLogoutModalInstance = null;
let pendingDeleteAction = null;

let state = {
  activeTab: 'mesas',
  selectedDetailTable: null,
  menuFilterCat: 'todos',
  menuSearch: '',
  categories: [
    { id: 'marinos', name: 'Platos Marinos', emoji: '🐟' },
    { id: 'bebidas', name: 'Bebidas Heladas', emoji: '🧊' }
  ],
  products: [
    { id: 'm1', name: 'Ceviche Clásico', category: 'marinos', price: 28.00, desc: 'Pesca del día en leche de tigre clásica, camote y choclo.' },
    { id: 'm2', name: 'Ceviche Mixto', category: 'marinos', price: 34.00, desc: 'Pescado fresco, pulpo, calamar y langostinos al limón.' },
    { id: 'm3', name: 'Jalea Mixta', category: 'marinos', price: 38.00, desc: 'Chicharrón crocante de pescado y mariscos con sarsa criolla.' },
    { id: 'b1', name: 'Chicha Morada (Jarra 1L)', category: 'bebidas', price: 14.00, desc: 'Heladita con limón, manzana y canela.' },
    { id: 'b2', name: 'Cerveza Pilsen 630ml', category: 'bebidas', price: 12.00, desc: 'Al polo, bien helada.' }
  ],
  orders: []
};
// Abre el modal de confirmación antes de cerrar sesión
function cerrarSesion() {
  confirmLogoutModalInstance.show();
}

// Cierra la sesión actual y redirige a la pantalla de login
function confirmarCerrarSesion() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'login.html';
}

// Verifica sesión y muestra el panel principal
function inicializarPanelAdmin() {
  if (localStorage.getItem(SESSION_KEY) !== 'true') {
    window.location.href = 'login.html';
    return;
  }
  renderizarTodo();
}

/* =====================================================================
   FUNCIONES AUXILIARES (Formato de moneda, Toasts y Consultas)
   ===================================================================== */

// Da formato de moneda peruana (S/)
function formatearSoles(monto) {
  return `S/ ${Number(monto).toFixed(2)}`;
}

// Muestra una notificación flotante temporal usando Toast de Bootstrap
function mostrarToast(mensaje, tipo = 'success') {
  const container = document.getElementById('toast-container');
  const colorClase = tipo === 'success' ? 'text-bg-success' : tipo === 'warning' ? 'text-bg-warning' : 'bg-ocean text-white';

  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center ${colorClase} border-0 shadow`;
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
  const bsToast = new bootstrap.Toast(toastEl, { delay: 2500 });
  bsToast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

// Obtiene todos los pedidos activos (no pagados) de una mesa
function obtenerPedidosActivosPorMesa(mesa) {
  return state.orders.filter(o => o.table === mesa && o.status !== 'Pagado');
}

// Calcula el monto total acumulado de una mesa
function obtenerTotalMesa(mesa) {
  return obtenerPedidosActivosPorMesa(mesa).reduce((suma, o) => suma + o.total, 0);
}

/* =====================================================================
   NAVEGACIÓN ENTRE PESTAÑAS Y MÉTRICAS (KPIs)
   ===================================================================== */

// Cambia entre Mesas en Vivo, Platos y Precios, y Categorías
function cambiarPestana(tab) {
  state.activeTab = tab;
  ['mesas', 'menu', 'categorias'].forEach(nombre => {
    document.getElementById(`tab-${nombre}`).classList.toggle('d-none', nombre !== tab);
  });

  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.classList.toggle('active-tab', btn.dataset.tab === tab);
  });

  renderizarTodo();
}

// Actualiza los contadores y montos de las tarjetas superiores
function actualizarKPIs() {
  const mesas = ['Mesa 1','Mesa 2','Mesa 3','Mesa 4','Mesa 5','Mesa 6','Mesa 7','Mesa 8','Mesa 9','Mesa 10'];
  const ocupadas = mesas.filter(m => obtenerPedidosActivosPorMesa(m).length > 0).length;
  const totalActivo = state.orders.filter(o => o.status !== 'Pagado').reduce((s, o) => s + o.total, 0);
  const totalPagado = state.orders.filter(o => o.status === 'Pagado').reduce((s, o) => s + o.total, 0);

  document.getElementById('kpi-occupied').textContent = `${ocupadas} / 10`;
  document.getElementById('kpi-active-total').textContent = formatearSoles(totalActivo);
  document.getElementById('kpi-paid-total').textContent = formatearSoles(totalPagado);
  document.getElementById('kpi-products-count').textContent = state.products.length;
  document.getElementById('badge-mesas-ocupadas').textContent = ocupadas;
}

/* =====================================================================
   SECCIÓN: MESAS EN VIVO
   ===================================================================== */

// Dibuja la distribución escalonada de 3 columnas con 10 mesas + Para llevar
function renderizarPlanoMesas() {
  const grid = document.getElementById('admin-tables-grid');

  const crearBotonMesa = (nombreMesa) => {
    const ocupada = obtenerPedidosActivosPorMesa(nombreMesa).length > 0;
    const total = ocupada ? obtenerTotalMesa(nombreMesa) : 0;

    return `
      <button type="button" class="table-tile ${ocupada ? 'occupied' : 'free'}" onclick="abrirDetalleMesa('${nombreMesa}')">
        <div class="d-flex align-items-center gap-1">
          <span class="fw-bold small text-ocean">${nombreMesa}</span>
          <span class="dot ${ocupada ? 'bg-wine' : 'bg-success'}"></span>
        </div>
        <span class="small fw-bold mt-1 ${ocupada ? 'text-wine' : 'text-success'}">
          ${ocupada ? formatearSoles(total) : 'Libre'}
        </span>
      </button>
    `;
  };

  const llevarOcupado = obtenerPedidosActivosPorMesa('Para llevar').length > 0;

  grid.innerHTML = `
    <div class="row g-2 g-sm-3 align-items-center mb-3">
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

    <!-- Opción Para llevar debajo del plano -->
    <button type="button" class="btn w-100 d-flex justify-content-between align-items-center p-3 rounded-3 border-2 ${llevarOcupado ? 'bg-light border-danger' : 'bg-light'}" onclick="abrirDetalleMesa('Para llevar')">
      <span class="fw-bold text-ocean"><i class="fa-solid fa-bag-shopping text-wine me-2"></i>Para llevar</span>
      <span class="small fw-bold ${llevarOcupado ? 'text-wine' : 'text-success'}">
        ${llevarOcupado ? formatearSoles(obtenerTotalMesa('Para llevar')) : 'Sin pedidos'}
      </span>
    </button>
  `;
}

// Muestra las tarjetas de las mesas que tienen pedidos pendientes
function renderizarListaMesasActivas() {
  const container = document.getElementById('active-tables-list');
  const activos = state.orders.filter(o => o.status !== 'Pagado');

  if (activos.length === 0) {
    container.innerHTML = `<div class="col-12 text-center py-4 text-muted small fw-semibold">No hay mesas siendo atendidas en este momento.</div>`;
    return;
  }

  container.innerHTML = activos.map(o => `
    <div class="col-12 col-md-6">
      <div class="card order-card border-0 shadow-sm rounded-3 h-100" onclick="abrirDetalleMesa('${o.table}')">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <div class="d-flex align-items-center gap-2">
                <span class="fw-bold text-ocean">${o.table}</span>
                <span class="badge ${o.status === 'Listo' ? 'bg-success' : 'bg-warning text-dark'}">${o.status}</span>
                ${o.priority === 'Alta' ? '<span class="badge bg-wine">URGENTE</span>' : ''}
              </div>
              <small class="text-muted">${o.id} · ${o.timestamp} · ${o.customerName}</small>
            </div>
            <span class="fw-extrabold text-wine">${formatearSoles(o.total)}</span>
          </div>
          <div class="border-top pt-2 small text-secondary">
            ${o.items.map(i => `<div><strong>${i.qty}x</strong> ${i.name}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Abre el modal con el consumo detallado de una mesa
function abrirDetalleMesa(mesa) {
  state.selectedDetailTable = mesa;
  const pedidos = obtenerPedidosActivosPorMesa(mesa);
  document.getElementById('detail-table-title').textContent = mesa;

  const itemsBox = document.getElementById('detail-table-items');
  const payBtn = document.getElementById('detail-pay-btn');

  if (pedidos.length === 0) {
    document.getElementById('detail-table-subtitle').textContent = 'Mesa libre — Sin consumo activo';
    document.getElementById('detail-table-total').textContent = 'S/ 0.00';
    payBtn.disabled = true;
    itemsBox.innerHTML = `<div class="text-center py-4 text-muted small fw-semibold">Esta mesa está disponible y no tiene pedidos pendientes.</div>`;
  } else {
    document.getElementById('detail-table-subtitle').textContent = `${pedidos.length} comanda(s) activa(s)`;
    document.getElementById('detail-table-total').textContent = formatearSoles(obtenerTotalMesa(mesa));
    payBtn.disabled = false;
    itemsBox.innerHTML = pedidos.map(o => `
      <div class="bg-white rounded-3 p-3 border mb-2">
        <div class="d-flex justify-content-between small fw-bold text-muted mb-2">
          <span>${o.id} · ${o.customerName} (${o.timestamp})</span>
          <span class="${o.status === 'Listo' ? 'text-success' : 'text-warning'}">${o.status}</span>
        </div>
        ${o.items.map(i => `
          <div class="d-flex justify-content-between align-items-start small mb-1">
            <div>
              <strong class="text-ocean">${i.qty}x ${i.name}</strong>
              ${i.note ? `<div class="text-muted fst-italic" style="font-size: 0.75rem;">Nota: ${i.note}</div>` : ''}
            </div>
            <span class="fw-semibold">${formatearSoles(i.qty * i.price)}</span>
          </div>
        `).join('')}
      </div>
    `).join('');
  }

  tableDetailModalInstance.show();
}

// Marca los pedidos de la mesa como pagados y la libera
function cobrarYLiberarMesa() {
  if (!state.selectedDetailTable) return;
  state.orders.forEach(o => {
    if (o.table === state.selectedDetailTable && o.status !== 'Pagado') {
      o.status = 'Pagado';
    }
  });
  tableDetailModalInstance.hide();
  mostrarToast(`${state.selectedDetailTable} cobrada y liberada`, 'success');
  renderizarTodo();
}

/* =====================================================================
   SECCIÓN: PLATOS Y PRECIOS
   ===================================================================== */

// Filtra los platos por categoría seleccionada
function filtrarMenuPorCategoria(catId) {
  state.menuFilterCat = catId;
  renderizarPlatos();
}

// Dibuja los filtros de categoría y la lista de platos
function renderizarPlatos() {
  const filterBar = document.getElementById('admin-cat-filter');
  filterBar.innerHTML = [
    `<button class="btn btn-sm fw-bold flex-shrink-0 ${state.menuFilterCat === 'todos' ? 'btn-ocean' : 'btn-outline-secondary'}" onclick="filtrarMenuPorCategoria('todos')">Todos</button>`,
    ...state.categories.map(c => `
      <button class="btn btn-sm fw-bold flex-shrink-0 ${state.menuFilterCat === c.id ? 'btn-ocean' : 'btn-outline-secondary'}" onclick="filtrarMenuPorCategoria('${c.id}')">
        ${c.emoji} ${c.name}
      </button>
    `)
  ].join('');

  const list = document.getElementById('admin-products-list');
  const q = state.menuSearch.trim().toLowerCase();
  const filtrados = state.products.filter(p => {
    const matchCat = state.menuFilterCat === 'todos' || p.category === state.menuFilterCat;
    const matchQ = !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (filtrados.length === 0) {
    list.innerHTML = `<div class="col-12 text-center py-5 text-muted small fw-semibold">No se encontraron platos en esta categoría.</div>`;
    return;
  }

  list.innerHTML = filtrados.map(p => {
    const cat = state.categories.find(c => c.id === p.category);
    return `
      <div class="col-12 col-md-6">
        <div class="card border-0 shadow-sm rounded-4 h-100">
          <div class="card-body p-3 d-flex justify-content-between align-items-start gap-2">
            <div>
              <span class="badge cat-badge rounded-pill mb-1">
                ${cat ? `${cat.emoji} ${cat.name}` : 'Sin categoría'}
              </span>
              <h5 class="h6 fw-bold text-ocean mb-1">${p.name}</h5>
              <p class="small text-muted mb-2">${p.desc || 'Sin descripción'}</p>
              <div class="d-flex align-items-center gap-2">
                <span class="h6 fw-extrabold text-wine mb-0">${formatearSoles(p.price)}</span>
                <button class="btn btn-sm btn-light border fw-semibold" onclick="abrirModalProducto('${p.id}')">
                  <i class="fa-solid fa-pen-to-square me-1 text-ocean"></i>Editar / Precio
                </button>
              </div>
            </div>
            <button class="btn btn-sm btn-link text-danger p-1" onclick="eliminarProducto('${p.id}')" title="Eliminar">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Abre el modal para crear un nuevo plato o editar uno existente
function abrirModalProducto(productId = null) {
  const selectCat = document.getElementById('prod-category');
  selectCat.innerHTML = state.categories.map(c => `<option value="${c.id}">${c.emoji} ${c.name}</option>`).join('');

  if (productId) {
    const prod = state.products.find(x => x.id === productId);
    if (!prod) return;
    document.getElementById('product-modal-title').textContent = 'Editar Plato / Precio';
    document.getElementById('prod-id').value = prod.id;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-price').value = prod.price;
    document.getElementById('prod-category').value = prod.category;
    document.getElementById('prod-desc').value = prod.desc || '';
  } else {
    document.getElementById('product-modal-title').textContent = 'Nuevo Plato o Bebida';
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-name').value = '';
    document.getElementById('prod-price').value = '';
    document.getElementById('prod-desc').value = '';
  }

  productModalInstance.show();
}

// Guarda un plato nuevo o actualiza uno existente en memoria
function guardarProducto(evento) {
  evento.preventDefault();
  const id = document.getElementById('prod-id').value;
  const name = document.getElementById('prod-name').value.trim();
  const price = parseFloat(document.getElementById('prod-price').value);
  const category = document.getElementById('prod-category').value;
  const desc = document.getElementById('prod-desc').value.trim();

  if (id) {
    const idx = state.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      state.products[idx] = { ...state.products[idx], name, price, category, desc };
      mostrarToast('Plato y precio actualizados');
    }
  } else {
    state.products.unshift({
      id: 'p' + Date.now().toString().slice(-5),
      name,
      price,
      category,
      desc
    });
    mostrarToast('Nuevo plato añadido a la carta');
  }

  productModalInstance.hide();
  renderizarTodo();
}

// Elimina un plato de la carta previa confirmación en modal
function eliminarProducto(id) {
  const prod = state.products.find(p => p.id === id);
  const nombre = prod ? `"${prod.name}"` : 'este plato';

  document.getElementById('confirm-delete-message').textContent =
    `¿Estás seguro de que deseas eliminar el plato ${nombre}?`;
  pendingDeleteAction = () => {
    state.products = state.products.filter(p => p.id !== id);
    mostrarToast('Plato eliminado', 'warning');
    renderizarTodo();
  };
  confirmDeleteModalInstance.show();
}

/* =====================================================================
   SECCIÓN: CATEGORÍAS
   ===================================================================== */

// Dibuja la lista de categorías existentes y cuántos platos tiene cada una
function renderizarCategorias() {
  const container = document.getElementById('admin-categories-list');
  container.innerHTML = state.categories.map(c => {
    const cantidad = state.products.filter(p => p.category === c.id).length;
    return `
      <div class="col-12 col-sm-6 col-md-4">
        <div class="card border-0 shadow-sm rounded-4">
          <div class="card-body p-3 d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-3">
              <div class="rounded-3 bg-light d-flex align-items-center justify-content-center fs-4" style="width: 46px; height: 46px;">
                ${c.emoji || '🍽️'}
              </div>
              <div>
                <h5 class="h6 fw-bold text-ocean mb-0">${c.name}</h5>
                <small class="text-muted fw-semibold">${cantidad} plato(s)</small>
              </div>
            </div>
            <button class="btn btn-sm btn-link text-danger" onclick="eliminarCategoria('${c.id}')" title="Eliminar categoría">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Crea una nueva categoría y la añade al menú (sin emoji)
function agregarCategoria(evento) {
  evento.preventDefault();
  const inputNombre = document.getElementById('new-cat-name');
  const name = inputNombre.value.trim();

  if (!name) return;

  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-3);
  state.categories.push({ id, name, emoji: '' });
  inputNombre.value = '';
  mostrarToast(`Categoría "${name}" creada`);
  renderizarTodo();
}

// Elimina una categoría previa confirmación en modal (siempre debe quedar al menos una)
function eliminarCategoria(id) {
  if (state.categories.length <= 1) {
    mostrarToast('Debe existir al menos una categoría', 'warning');
    return;
  }
  const cat = state.categories.find(c => c.id === id);
  const nombre = cat ? `"${cat.name}"` : 'esta categoría';

  document.getElementById('confirm-delete-message').textContent =
    `¿Estás seguro de que deseas eliminar la categoría ${nombre}?`;
  pendingDeleteAction = () => {
    state.categories = state.categories.filter(c => c.id !== id);
    if (state.menuFilterCat === id) state.menuFilterCat = 'todos';
    mostrarToast('Categoría eliminada', 'warning');
    renderizarTodo();
  };
  confirmDeleteModalInstance.show();
}

/* =====================================================================
   RENDERIZADO GENERAL E INICIALIZACIÓN
   ===================================================================== */

// Actualiza todas las vistas del panel
function renderizarTodo() {
  actualizarKPIs();
  renderizarPlanoMesas();
  renderizarListaMesasActivas();
  renderizarPlatos();
  renderizarCategorias();
}

// Se ejecuta cuando el documento HTML termina de cargar
document.addEventListener('DOMContentLoaded', () => {
  // Inicializamos los modales de Bootstrap
  tableDetailModalInstance = new bootstrap.Modal(document.getElementById('tableDetailModal'));
  productModalInstance = new bootstrap.Modal(document.getElementById('productModal'));
  confirmDeleteModalInstance = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
  confirmLogoutModalInstance = new bootstrap.Modal(document.getElementById('confirmLogoutModal'));
  document.getElementById('confirm-delete-btn').addEventListener('click', () => {
    if (typeof pendingDeleteAction === 'function') {
      pendingDeleteAction();
      pendingDeleteAction = null;
    }
    confirmDeleteModalInstance.hide();
  });

  // Evento de búsqueda en tiempo real para el menú
  document.getElementById('admin-search-input').addEventListener('input', (e) => {
    state.menuSearch = e.target.value;
    renderizarPlatos();
  });

  // Protege el panel: si no hay sesión iniciada, redirige a login.html
  inicializarPanelAdmin();
});