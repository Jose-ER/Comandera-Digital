/* =====================================================================
   LÓGICA DEL LOGIN CON ROLES (Administrador y Mesero)
   Usar SOLO en login.html
   ===================================================================== */

const USUARIOS_DEMO = [
  { user: 'admin', pass: '1234', rol: 'ADMIN', nombre: 'Administrador', destino: 'admin.html' },
  { user: 'mesero', pass: '1234', rol: 'MESERO', nombre: 'Mesero', destino: 'comandera.html' }
];

const SESSION_KEY = 'comandera_admin_logueado';
const ROLE_KEY = 'mi_yessenia_usuario_rol';
const USER_NAME_KEY = 'mi_yessenia_usuario_nombre';

// Verifica si ya hay sesión válida solo cuando estamos realmente en login.html
function verificarSesionExistente() {
  const rolGuardado = localStorage.getItem(ROLE_KEY);
  const adminFlag = localStorage.getItem(SESSION_KEY);

  if (rolGuardado === 'ADMIN' && adminFlag === 'true') {
    window.location.replace('admin.html');
  } else if (rolGuardado === 'MESERO') {
    window.location.replace('comandera.html');
  }
}

// Se ejecuta al cargar login.html
verificarSesionExistente();

// Valida el formulario de login según el rol
function iniciarSesion(evento) {
  evento.preventDefault();
  const usuario = document.getElementById('login-user').value.trim().toLowerCase();
  const clave = document.getElementById('login-pass').value.trim();
  const errorBox = document.getElementById('login-error');

  const encontrado = USUARIOS_DEMO.find(u => u.user === usuario && u.pass === clave);

  if (encontrado) {
    errorBox.classList.add('d-none');
    localStorage.setItem(ROLE_KEY, encontrado.rol);
    localStorage.setItem(USER_NAME_KEY, encontrado.nombre);

    if (encontrado.rol === 'ADMIN') {
      localStorage.setItem(SESSION_KEY, 'true');
    } else {
      localStorage.removeItem(SESSION_KEY);
    }

    window.location.replace(encontrado.destino);
  } else {
    errorBox.classList.remove('d-none');
  }
}

// Alterna la visibilidad de la contraseña
function togglePassword() {
  const input = document.getElementById('login-pass');
  const icon = document.getElementById('eye-icon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.replace('fa-eye-slash', 'fa-eye');
  }
}