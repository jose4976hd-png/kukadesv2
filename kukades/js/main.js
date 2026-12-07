// js/main.js
// ============================================================
// INICIALIZACIÓN Y NAVEGACIÓN GLOBAL
// ============================================================

let currentLang = localStorage.getItem('lang') || 'es';
let currentFilter = 'all';
let currentMatFilter = 'all';
let warnDays = 60;
let rationLevel = 100;
let notificationPermission = false;
let notificationInterval = null;

// ------------------------------------------------------------
// Traducción
// ------------------------------------------------------------
function t(key) {
  return (translations[currentLang] && translations[currentLang][key])
      || (translations.es && translations.es[key])
      || key;
}

// ------------------------------------------------------------
// Navegación
// ------------------------------------------------------------
function showScreen(name, btn) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('screen-' + name);
  if (!target) return;
  target.classList.add('active');

  const navMap = {
    dashboard: 'navHome',
    despensa: 'navPantry',
    materiales: 'navMaterials',
    emergencia: 'navEmergency',
    ajustes: 'navSettings'
  };
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else if (navMap[name]) {
    const navEl = document.getElementById(navMap[name]);
    if (navEl) navEl.classList.add('active');
  }

  const fab = document.getElementById('fabBtn');
  if (fab) {
    fab.style.display = ['despensa', 'materiales', 'emergencia'].includes(name) ? 'block' : 'none';
  }

  if (name === 'dashboard' && typeof updateDashboard === 'function') updateDashboard();
  else if (name === 'despensa' && typeof renderProducts === 'function') renderProducts();
  else if (name === 'materiales' && typeof renderMaterials === 'function') renderMaterials();
  else if (name === 'personas' && typeof renderPersons === 'function') renderPersons();
  else if (name === 'emergencia' && typeof renderEmergency === 'function') renderEmergency();
  else if (name === 'nutricion' && typeof updateNutrition === 'function') updateNutrition();
}

// ------------------------------------------------------------
// Idioma
// ------------------------------------------------------------
function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  updateAllTexts();
  showToast('🌐 ' + lang.toUpperCase());
}

function updateAllTexts() {
  document.querySelectorAll('[id]').forEach(el => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (translations[currentLang] && translations[currentLang][el.id]) {
      el.textContent = translations[currentLang][el.id];
    } else if (translations.es && translations.es[el.id]) {
      el.textContent = translations.es[el.id];
    }
  });
  if (typeof refreshAll === 'function') refreshAll();
}

// ------------------------------------------------------------
// Ajustes: fuente, color, alertas
// ------------------------------------------------------------
function setFontSize(size) {
  document.body.className = document.body.className.replace(/font-\w+/, '').trim();
  document.body.classList.add('font-' + size);
  localStorage.setItem('fontSize', size);
}

function setAccentColor(color) {
  document.documentElement.style.setProperty('--green', color);
  localStorage.setItem('accentColor', color);
}

function setWarnDays(days) {
  warnDays = days;
  localStorage.setItem('warnDays', days);
  if (typeof renderProducts === 'function') renderProducts();
  showToast('⚠️ ' + t('warningLabel') + ': ' + days + 'd');
}

// ------------------------------------------------------------
// FAB (botón flotante)
// ------------------------------------------------------------
function openAddModal() {
  const active = document.querySelector('.screen.active');
  if (!active) return;
  if (active.id === 'screen-despensa' && typeof openProductModal === 'function') openProductModal();
  else if (active.id === 'screen-materiales' && typeof openMatModal === 'function') openMatModal();
  else if (active.id === 'screen-emergencia' && typeof openEmergencyModal === 'function') openEmergencyModal();
}

// ------------------------------------------------------------
// Notificaciones del navegador
// ------------------------------------------------------------
async function enableNotifications() {
  if (!('Notification' in window)) {
    showToast(t('notificationsUnsupported'));
    return;
  }
  const perm = await Notification.requestPermission();
  notificationPermission = perm === 'granted';
  if (notificationPermission) {
    showToast(t('notificationsOn'));
    document.getElementById('notificationBell').classList.add('active');
    startNotificationChecker();
  } else {
    showToast(t('notificationsOff'));
  }
}

function toggleNotifications() {
  if (!notificationPermission) enableNotifications();
  else showToast(t('notificationsOn'));
}

function startNotificationChecker() {
  if (notificationInterval) clearInterval(notificationInterval);
  notificationInterval = setInterval(() => {
    if (!notificationPermission) return;
    const expiring = window.products.filter(p => p.exp && daysUntil(p.exp) >= 0 && daysUntil(p.exp) <= warnDays);
    const expired = window.products.filter(p => p.exp && daysUntil(p.exp) < 0);
    const low = window.products.filter(p => p.minQty && p.qty < p.minQty);
    if (expiring.length) new Notification('KUKADES', { body: expiring.length + ' productos próximos a caducar' });
    if (expired.length) new Notification('KUKADES', { body: expired.length + ' productos caducados' });
    if (low.length) new Notification('KUKADES', { body: low.length + ' productos con stock bajo' });
  }, 3600000);
}

// ------------------------------------------------------------
// Exportar / Resetear (usan db.js)
// ------------------------------------------------------------
async function exportData() {
  await exportAllData();
  showToast(t('dataExported'));
}

async function resetAllData() {
  if (!confirm(t('confirmMsg') + ' (' + t('resetBtn') + ')')) return;
  Object.values(STORE_KEYS).forEach(k => localStorage.removeItem(k));
  try {
    const d = await openDB();
    const tx = d.transaction('photos', 'readwrite');
    tx.objectStore('photos').clear();
  } catch (e) {}
  window.products = [];
  window.materials = [];
  window.persons = [{ id: 200, name: 'Adulto', age: 'adult' }];
  window.emergencyItems = [{ id: 300, type: 'phone', name: 'Emergencias', phone: '112' }];
  window.warnDays = 60;
  window.rationLevel = 100;
  await saveAllData();
  showToast(t('allReset'));
  if (typeof refreshAll === 'function') refreshAll();
}

// ------------------------------------------------------------
// Refresco global
// ------------------------------------------------------------
function refreshAll() {
  if (typeof updateDashboard === 'function') updateDashboard();
  if (typeof renderProducts === 'function') renderProducts();
  if (typeof renderMaterials === 'function') renderMaterials();
  if (typeof renderPersons === 'function') renderPersons();
  if (typeof renderEmergency === 'function') renderEmergency();
  if (typeof updateNutrition === 'function') updateNutrition();
}

// ------------------------------------------------------------
// INICIALIZACIÓN
// ------------------------------------------------------------
(async function init() {
  // Cargar datos
  await loadAllData();

  // Restaurar ajustes guardados
  const savedFont = localStorage.getItem('fontSize');
  if (savedFont) setFontSize(savedFont);
  const savedColor = localStorage.getItem('accentColor');
  if (savedColor) setAccentColor(savedColor);

  // Activar idioma
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === currentLang);
    b.addEventListener('click', () => setLanguage(b.dataset.lang));
  });

  // Pintar todo
  updateAllTexts();
  refreshAll();

  console.log('✅ KUKADES inicializado');
})();
