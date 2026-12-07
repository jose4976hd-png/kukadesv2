// js/db.js
// ============================================================
// INDEXEDDB (fotos) + LOCALSTORAGE (datos)
// ============================================================

let db = null;

function openDB() {
  return new Promise((resolve, reject) => {
    if (db) return resolve(db);
    const req = indexedDB.open('kukades_db', 3);
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains('photos')) {
        d.createObjectStore('photos', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => { db = req.result; resolve(db); };
    req.onerror = () => reject(req.error);
  });
}

async function savePhotoToDB(id, dataUrl) {
  if (!dataUrl) return;
  try {
    const d = await openDB();
    return new Promise((resolve, reject) => {
      const tx = d.transaction('photos', 'readwrite');
      tx.objectStore('photos').put({ id: String(id), data: dataUrl });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) { console.warn('savePhotoToDB', e); }
}

async function getPhotoFromDB(id) {
  try {
    const d = await openDB();
    return new Promise((resolve) => {
      const tx = d.transaction('photos', 'readonly');
      const r = tx.objectStore('photos').get(String(id));
      r.onsuccess = () => resolve(r.result ? r.result.data : null);
      r.onerror = () => resolve(null);
    });
  } catch (e) { return null; }
}

async function deletePhotoFromDB(id) {
  try {
    const d = await openDB();
    return new Promise((resolve) => {
      const tx = d.transaction('photos', 'readwrite');
      tx.objectStore('photos').delete(String(id));
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch (e) {}
}

// ============================================================
// DATOS (LocalStorage)
// ============================================================
const STORE_KEYS = {
  products: 'kukades_products',
  materials: 'kukades_materials',
  persons: 'kukades_persons',
  emergency: 'kukades_emergency',
  warnDays: 'warnDays',
  ration: 'ration',
  lang: 'lang',
  fontSize: 'fontSize',
  accentColor: 'accentColor',
  sortMode: 'productSort'
};

async function loadAllData() {
  // Productos
  const savedP = localStorage.getItem(STORE_KEYS.products);
  window.products = savedP ? JSON.parse(savedP) : [];

  // Materiales
  const savedM = localStorage.getItem(STORE_KEYS.materials);
  window.materials = savedM ? JSON.parse(savedM) : [];

  // Personas (al menos un adulto por defecto)
  const savedPers = localStorage.getItem(STORE_KEYS.persons);
  window.persons = savedPers ? JSON.parse(savedPers) : [{ id: 200, name: 'Adulto', age: 'adult' }];

  // Emergencias (teléfono 112 por defecto)
  const savedE = localStorage.getItem(STORE_KEYS.emergency);
  window.emergencyItems = savedE ? JSON.parse(savedE) : [{ id: 300, type: 'phone', name: 'Emergencias', phone: '112' }];

  // Ajustes
  const savedWarn = localStorage.getItem(STORE_KEYS.warnDays);
  if (savedWarn) window.warnDays = parseInt(savedWarn);

  const savedRation = localStorage.getItem(STORE_KEYS.ration);
  if (savedRation) window.rationLevel = parseInt(savedRation);

  // Cargar fotos desde IndexedDB
  for (const p of window.products) {
    const photo = await getPhotoFromDB('prod-' + p.id);
    if (photo) p.photo = photo;
  }
  for (const m of window.materials) {
    const photo = await getPhotoFromDB('mat-' + m.id);
    if (photo) m.photo = photo;
  }
}

async function saveAllData() {
  // Guardar productos sin la foto en LocalStorage
  const productsToSave = window.products.map(p => {
    const { photo, ...rest } = p;
    return rest;
  });
  localStorage.setItem(STORE_KEYS.products, JSON.stringify(productsToSave));

  const materialsToSave = window.materials.map(m => {
    const { photo, ...rest } = m;
    return rest;
  });
  localStorage.setItem(STORE_KEYS.materials, JSON.stringify(materialsToSave));

  localStorage.setItem(STORE_KEYS.persons, JSON.stringify(window.persons));
  localStorage.setItem(STORE_KEYS.emergency, JSON.stringify(window.emergencyItems));
  localStorage.setItem(STORE_KEYS.ration, String(window.rationLevel));
  localStorage.setItem(STORE_KEYS.warnDays, String(window.warnDays));

  // Guardar fotos en IndexedDB
  for (const p of window.products) {
    if (p.photo) await savePhotoToDB('prod-' + p.id, p.photo);
  }
  for (const m of window.materials) {
    if (m.photo) await savePhotoToDB('mat-' + m.id, m.photo);
  }
}

async function exportAllData() {
  const data = {
    exportedAt: new Date().toISOString(),
    products: window.products,
    materials: window.materials,
    persons: window.persons,
    emergencyItems: window.emergencyItems,
    warnDays: window.warnDays,
    rationLevel: window.rationLevel
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kukades-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function resetAllData() {
  if (!confirm(t('confirmMsg') + ' (' + t('resetBtn') + ')')) return;
  // Borrar LocalStorage
  Object.values(STORE_KEYS).forEach(k => localStorage.removeItem(k));
  // Borrar IndexedDB
  try {
    const d = await openDB();
    const tx = d.transaction('photos', 'readwrite');
    tx.objectStore('photos').clear();
  } catch (e) {}
  // Resetear variables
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
