// js/modules/despensa.js

let editingProductId = null;
let productPhotoData = null;
let pendingTemplate = null;
let selectedTemplateItems = [];

// ---------- Helpers ----------
function getExpStatus(exp) {
  if (!exp) return 'ok';
  const diff = daysUntil(exp);
  if (diff < 0) return 'danger';
  if (diff <= warnDays) return 'warn';
  return 'ok';
}

// ---------- Render ----------
async function renderProducts() {
  const search = (document.getElementById('productSearch')?.value || '').toLowerCase().trim();
  const sortMode = document.getElementById('productSort')?.value || 'name-asc';

  let filtered = currentFilter === 'all'
    ? [...window.products]
    : window.products.filter(p => p.cat === currentFilter);

  if (search) {
    filtered = filtered.filter(p =>
      (p.name || '').toLowerCase().includes(search) ||
      (p.cat || '').toLowerCase().includes(search) ||
      (p.loc || '').toLowerCase().includes(search) ||
      (p.notes || '').toLowerCase().includes(search)
    );
  }

  filtered.sort((a, b) => {
    if (sortMode === 'name-asc') return a.name.localeCompare(b.name);
    if (sortMode === 'name-desc') return b.name.localeCompare(a.name);
    if (sortMode === 'qty-desc') return (b.qty || 0) - (a.qty || 0);
    if (sortMode === 'qty-asc') return (a.qty || 0) - (b.qty || 0);
    if (sortMode === 'exp-asc') {
      const da = a.exp ? new Date(a.exp).getTime() : Infinity;
      const db = b.exp ? new Date(b.exp).getTime() : Infinity;
      return da - db;
    }
    return 0;
  });

  document.getElementById('pantryTotal').textContent = window.products.length;
  document.getElementById('pantryWarn').textContent = window.products.filter(p => getExpStatus(p.exp) === 'warn').length;
  document.getElementById('pantryDanger').textContent = window.products.filter(p => getExpStatus(p.exp) === 'danger').length;
  document.getElementById('pantryLow').textContent = window.products.filter(p => p.minQty && p.qty < p.minQty).length;
  document.getElementById('pantryCount').textContent = filtered.length + ' items';

  const container = document.getElementById('productList');
  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('emptyProducts')}</div>`;
    return;
  }

  let html = '';
  for (const p of filtered) {
    const photoHtml = p.photo
      ? `<img src="${p.photo}">`
      : (p.cat === 'ALIMENTOS' ? '🥫' : p.cat === 'AGUA' ? '💧' : '💊');
    const templateBadge = p.templateItem
      ? `<span class="template-badge">📋 ${t('templateFromList')}</span>` : '';
    const affiliateHtml = p.affiliate
      ? `<a href="${p.affiliate}" target="_blank" class="affiliate-link" onclick="event.stopPropagation()" title="${t('buyLink')}">🛒</a>` : '';

    html += `<div class="product-card ${getExpStatus(p.exp)} ${p.templateItem ? 'template-item' : ''}">
      <div class="product-photo">${photoHtml}</div>
      <div class="product-info">
        <div class="product-cat">${escapeHtml(p.cat)}</div>
        <div class="product-name">${escapeHtml(p.name)} ${templateBadge} ${affiliateHtml}</div>
        <div class="product-meta">${p.qty} ${escapeHtml(p.unit)}${p.loc ? ' · 📍 ' + escapeHtml(p.loc) : ''}</div>
        <div class="warning-text">${getExpStatus(p.exp) === 'danger' ? '⛔ ' + t('expiredLabel') : getExpStatus(p.exp) === 'warn' ? '⚠️ ' + t('warningLabel') : ''}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px">
        <button class="btn-icon" onclick="quickAddQty(${p.id})" type="button" style="border-color:var(--green);color:var(--green)">➕</button>
        <button class="btn-icon" onclick="quickConsumeQty(${p.id})" type="button" style="border-color:var(--amber);color:var(--amber)">➖</button>
        <button class="btn-icon" onclick="editProduct(${p.id})" type="button">✏️</button>
        <button class="btn-icon" onclick="deleteProduct(${p.id})" type="button">🗑️</button>
      </div>
    </div>`;
  }
  container.innerHTML = html;
}

// ---------- ➕ Añadir / ➖ Consumir ----------
function quickAddQty(id) {
  const p = window.products.find(x => x.id === id);
  if (!p) return;
  const input = prompt(`➕ Añadir a "${p.name}"\n\nCantidad (${p.unit}):`, '1');
  if (input === null) return;
  const add = parseFloat(input);
  if (!add || add <= 0) { showToast('⚠️ Cantidad no válida'); return; }
  p.qty = (parseFloat(p.qty) || 0) + add;
  saveAllData(); renderProducts();
  if (typeof updateDashboard === 'function') updateDashboard();
  showToast(`✅ +${add} ${p.unit} → ${p.name}`);
}

function quickConsumeQty(id) {
  const p = window.products.find(x => x.id === id);
  if (!p) return;
  const current = parseFloat(p.qty) || 0;
  if (current <= 0) { showToast('⚠️ Sin stock'); return; }
  const input = prompt(`➖ Consumir de "${p.name}"\n\nMáx: ${current} ${p.unit}`, '1');
  if (input === null) return;
  const sub = parseFloat(input);
  if (!sub || sub <= 0) { showToast('⚠️ Cantidad no válida'); return; }
  if (sub > current) { showToast('⚠️ No hay suficiente'); return; }

  if (sub === current) {
    if (!confirm(`"${p.name}" se agotará. ¿Eliminarlo?`)) return;
    window.products = window.products.filter(x => x.id !== p.id);
    deletePhotoFromDB('prod-' + p.id);
    showToast(`🗑️ "${p.name}" eliminado`);
  } else {
    p.qty = current - sub;
    showToast(`✅ -${sub} ${p.unit} → ${p.name} (quedan ${p.qty})`);
  }
  saveAllData(); renderProducts();
  if (typeof updateDashboard === 'function') updateDashboard();
}

// ---------- Modal: abrir/editar/guardar ----------
function toggleProductFields() {
  const cat = document.getElementById('productCat').value;
  document.getElementById('productNutritionBlock').style.display = cat === 'ALIMENTOS' ? 'block' : 'none';
  document.getElementById('productMedicineBlock').style.display = cat === 'MEDICINAS' ? 'block' : 'none';
}

function triggerProductPhoto() { document.getElementById('productPhotoInput').click(); }

function handleProductPhoto(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    productPhotoData = ev.target.result;
    document.getElementById('productPhotoPreview').src = productPhotoData;
    document.getElementById('productPhotoPreviewWrap').style.display = 'block';
    document.getElementById('productPhotoArea').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function removeProductPhoto() {
  productPhotoData = null;
  document.getElementById('productPhotoPreview').src = '';
  document.getElementById('productPhotoPreviewWrap').style.display = 'none';
  document.getElementById('productPhotoArea').style.display = 'flex';
  document.getElementById('productPhotoInput').value = '';
}

function openProductModal() {
  editingProductId = null;
  productPhotoData = null;
  removeProductPhoto();
  document.getElementById('productName').value = '';
  document.getElementById('productCat').value = 'ALIMENTOS';
  document.getElementById('productQty').value = '1';
  document.getElementById('productUnit').value = 'uds';
  document.getElementById('productMinQty').value = '';
  document.getElementById('productExp').value = '';
  document.getElementById('productLoc').value = '';
  document.getElementById('productNotes').value = '';
  document.getElementById('productNetWeight').value = '';
  document.getElementById('productKcal').value = '';
  document.getElementById('productProtein').value = '';
  document.getElementById('productFat').value = '';
  document.getElementById('productCarbs').value = '';
  document.getElementById('productFiber').value = '';
  document.getElementById('productMedFor').value = '';
  document.getElementById('productMedSide').value = '';
  document.getElementById('productMedContra').value = '';
  toggleProductFields();
  document.getElementById('productModal').classList.add('open');
}

function editProduct(id) {
  const p = window.products.find(x => x.id === id); if (!p) return;
  editingProductId = id;
  productPhotoData = p.photo || null;
  document.getElementById('productName').value = p.name;
  document.getElementById('productCat').value = p.cat;
  document.getElementById('productQty').value = p.qty;
  document.getElementById('productUnit').value = p.unit;
  document.getElementById('productMinQty').value = p.minQty || '';
  document.getElementById('productExp').value = p.exp || '';
  document.getElementById('productLoc').value = p.loc || '';
  document.getElementById('productNotes').value = p.notes || '';
  document.getElementById('productNetWeight').value = p.netWeight || '';
  document.getElementById('productKcal').value = p.kcal || '';
  document.getElementById('productProtein').value = p.protein || '';
  document.getElementById('productFat').value = p.fat || '';
  document.getElementById('productCarbs').value = p.carbs || '';
  document.getElementById('productFiber').value = p.fiber || '';
  document.getElementById('productMedFor').value = p.medFor || '';
  document.getElementById('productMedSide').value = p.medSide || '';
  document.getElementById('productMedContra').value = p.medContra || '';
  if (p.photo) {
    document.getElementById('productPhotoPreview').src = p.photo;
    document.getElementById('productPhotoPreviewWrap').style.display = 'block';
    document.getElementById('productPhotoArea').style.display = 'none';
  }
  toggleProductFields();
  document.getElementById('productModal').classList.add('open');
}

async function saveProduct() {
  const name = document.getElementById('productName').value.trim();
  if (!name) { showToast(t('nameRequired')); return; }
  let qty = parseFloat(document.getElementById('productQty').value);
  if (isNaN(qty) || qty <= 0) qty = 1;

  const product = {
    id: editingProductId || Date.now(),
    name,
    cat: document.getElementById('productCat').value,
    qty,
    unit: document.getElementById('productUnit').value,
    minQty: parseFloat(document.getElementById('productMinQty').value) || null,
    exp: document.getElementById('productExp').value,
    loc: document.getElementById('productLoc').value,
    notes: document.getElementById('productNotes').value,
    photo: productPhotoData || null,
    netWeight: parseFloat(document.getElementById('productNetWeight').value) || null,
    kcal: parseFloat(document.getElementById('productKcal').value) || null,
    protein: parseFloat(document.getElementById('productProtein').value) || null,
    fat: parseFloat(document.getElementById('productFat').value) || null,
    carbs: parseFloat(document.getElementById('productCarbs').value) || null,
    fiber: parseFloat(document.getElementById('productFiber').value) || null,
    medFor: document.getElementById('productMedFor').value,
    medSide: document.getElementById('productMedSide').value,
    medContra: document.getElementById('productMedContra').value,
    templateItem: false
  };

  if (editingProductId) {
    const idx = window.products.findIndex(p => p.id === editingProductId);
    if (idx !== -1) window.products[idx] = product;
    showToast(t('productUpdated'));
  } else {
    window.products.push(product);
    showToast(t('productAdded'));
  }
  if (productPhotoData) await savePhotoToDB('prod-' + product.id, productPhotoData);
  await saveAllData();
  closeProductModal();
  renderProducts();
  if (typeof updateDashboard === 'function') updateDashboard();
}

function deleteProduct(id) {
  showConfirm(t('confirmMsg'), async () => {
    window.products = window.products.filter(p => p.id !== id);
    await deletePhotoFromDB('prod-' + id);
    await saveAllData();
    renderProducts();
    if (typeof updateDashboard === 'function') updateDashboard();
    showToast(t('productDeleted'));
  });
}

function closeProductModal() {
  document.getElementById('productModal').classList.remove('open');
  editingProductId = null;
  productPhotoData = null;
}

// ---------- Plantillas ----------
function showTemplatePreview(templateName) {
  if (!templateName) {
    const opt = prompt('Plantilla:\n1 - Kit 72h\n2 - 1 mes\n3 - Familia', '1');
    if (opt === '1') templateName = '72h';
    else if (opt === '2') templateName = '1mes';
    else if (opt === '3') templateName = 'familia';
    else return;
  }
  pendingTemplate = TEMPLATES[templateName];
  if (!pendingTemplate) return;
  selectedTemplateItems = [];

  let html = '<div style="margin-bottom:12px"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="selectAllTemplate" onchange="toggleSelectAllTemplate()"> <strong>SELECCIONAR TODOS</strong></label></div>';

  if (pendingTemplate.products) {
    html += `<div class="section-header"><div class="section-title">📦 PRODUCTOS</div></div>`;
    pendingTemplate.products.forEach((item, idx) => {
      selectedTemplateItems.push(true);
      html += `<div class="product-card template-item" style="margin-bottom:8px">
        <input type="checkbox" class="template-item-checkbox" data-type="product" data-idx="${idx}" checked onchange="updateTemplateSelection()" style="margin-right:10px">
        <div class="product-photo">${item.cat === 'ALIMENTOS' ? '🥫' : item.cat === 'AGUA' ? '💧' : '💊'}</div>
        <div class="product-info"><div class="product-name">${escapeHtml(item.name)}</div><div class="product-meta">${item.qty} ${item.unit} · ${item.cat}</div></div>
      </div>`;
    });
  }
  if (pendingTemplate.materials) {
    html += `<div class="section-header"><div class="section-title">🔧 MATERIALES</div></div>`;
    pendingTemplate.materials.forEach((item, idx) => {
      selectedTemplateItems.push(true);
      html += `<div class="material-card template-item" style="margin-bottom:8px">
        <input type="checkbox" class="template-item-checkbox" data-type="material" data-idx="${idx + (pendingTemplate.products?.length || 0)}" checked onchange="updateTemplateSelection()" style="margin-right:10px">
        <div class="product-photo">${item.cat === 'ILUMINACIÓN' ? '💡' : '🔧'}</div>
        <div class="product-info"><div class="product-name">${escapeHtml(item.name)}</div><div class="product-meta">${item.qty} uds · ${item.cat}</div></div>
      </div>`;
    });
  }
  document.getElementById('previewContent').innerHTML = html;
  document.getElementById('previewModal').classList.add('open');
}

function toggleSelectAllTemplate() {
  const chk = document.getElementById('selectAllTemplate');
  document.querySelectorAll('.template-item-checkbox').forEach(cb => cb.checked = chk.checked);
  updateTemplateSelection();
}

function updateTemplateSelection() {
  const checkboxes = document.querySelectorAll('.template-item-checkbox');
  selectedTemplateItems = Array.from(checkboxes).map(cb => cb.checked);
}

function closePreviewModal() {
  document.getElementById('previewModal').classList.remove('open');
  pendingTemplate = null;
  selectedTemplateItems = [];
}

async function confirmAddTemplate() {
  if (!pendingTemplate) return;
  let idx = 0;
  if (pendingTemplate.products) {
    for (let i = 0; i < pendingTemplate.products.length; i++) {
      if (selectedTemplateItems[idx]) {
        const p = { ...pendingTemplate.products[i], id: Date.now() + Math.random(), templateItem: true };
        window.products.push(p);
      }
      idx++;
    }
  }
  if (pendingTemplate.materials) {
    for (let i = 0; i < pendingTemplate.materials.length; i++) {
      if (selectedTemplateItems[idx]) {
        const m = { ...pendingTemplate.materials[i], id: Date.now() + Math.random() + 1000, templateItem: true };
        window.materials.push(m);
      }
      idx++;
    }
  }
  await saveAllData();
  renderProducts();
  if (typeof renderMaterials === 'function') renderMaterials();
  if (typeof updateDashboard === 'function') updateDashboard();
  showToast(t('templateLoaded'));
  closePreviewModal();
}
