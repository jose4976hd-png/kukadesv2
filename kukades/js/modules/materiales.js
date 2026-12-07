// js/modules/materiales.js

let editingMaterialId = null;
let materialPhotoData = null;
let selectedDeps = [];

function toggleMaterialFields() {
  const cat = document.getElementById('materialCat').value;
  document.getElementById('materialBatteryBlock').style.display =
    (cat === 'ENERGÍA' || cat === 'ILUMINACIÓN') ? 'block' : 'none';
}

function getBatteryStatus(mat) {
  if (!mat.lastCharge || !mat.chargeInterval) return null;
  const days = Math.floor((new Date() - new Date(mat.lastCharge)) / 86400000);
  if (days > mat.chargeInterval) return { status: 'danger', msg: '🔴 ' + t('lastCharge') + ' ' + t('expiredLabel') };
  if (days > mat.chargeInterval * 0.7) return { status: 'warn', msg: '🟡 ' + t('lastCharge') + ' ' + t('warningLabel') };
  return null;
}

function checkDeps(mat) {
  if (!mat.deps) return [];
  return mat.deps.filter(d => {
    const dep = window.materials.find(m => m.name === d.name);
    return !dep || dep.qty < d.qty;
  });
}

function renderMaterials() {
  const search = (document.getElementById('matSearch')?.value || '').toLowerCase().trim();
  let filtered = currentMatFilter === 'all'
    ? window.materials
    : window.materials.filter(m => m.cat === currentMatFilter);

  if (search) {
    filtered = filtered.filter(m =>
      (m.name || '').toLowerCase().includes(search) ||
      (m.cat || '').toLowerCase().includes(search) ||
      (m.loc || '').toLowerCase().includes(search) ||
      (m.instructions || '').toLowerCase().includes(search)
    );
  }

  document.getElementById('materialsCount').textContent = filtered.length + ' items';
  const container = document.getElementById('materialList');
  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('emptyMaterials')}</div>`;
    return;
  }

  let html = '';
  for (const m of filtered) {
    const batt = getBatteryStatus(m);
    const missing = checkDeps(m);
    let status = m.status === 'AVERÍA' ? 'danger' : (m.status === 'REVISAR' ? 'warn' : 'ok');
    if (batt) status = batt.status;

    const photoHtml = m.photo
      ? `<img src="${m.photo}">`
      : (m.cat === 'ILUMINACIÓN' ? '💡' : '🔧');
    const templateBadge = m.templateItem
      ? `<span class="template-badge">📋 ${t('templateFromList')}</span>` : '';

    html += `<div class="material-card ${status} ${m.templateItem ? 'template-item' : ''}">
      <div class="product-photo">${photoHtml}</div>
      <div class="product-info">
        <div class="product-cat">${escapeHtml(m.cat)}</div>
        <div class="product-name">${escapeHtml(m.name)} ${templateBadge}</div>
        <div class="product-meta">${m.qty} uds · ${escapeHtml(m.status || 'OPERATIVO')}${m.loc ? ' · 📍 ' + escapeHtml(m.loc) : ''}</div>
        ${batt ? `<div class="warning-text">${batt.msg}</div>` : ''}
        ${missing.length ? `<div class="warning-text">⚠️ ${t('dependencies')}: ${missing.map(d => d.name).join(', ')}</div>` : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:4px">
        <button class="btn-icon" onclick="quickAddMaterialQty(${m.id})" type="button" style="border-color:var(--green);color:var(--green)">➕</button>
        <button class="btn-icon" onclick="quickConsumeMaterialQty(${m.id})" type="button" style="border-color:var(--amber);color:var(--amber)">➖</button>
        <button class="btn-icon" onclick="editMaterial(${m.id})" type="button">✏️</button>
        <button class="btn-icon" onclick="deleteMaterial(${m.id})" type="button">🗑️</button>
      </div>
    </div>`;
  }
  container.innerHTML = html;
}

function quickAddMaterialQty(id) {
  const m = window.materials.find(x => x.id === id);
  if (!m) return;
  const current = parseFloat(m.qty) || 1;
  const input = prompt(`➕ Añadir a "${m.name}"\n\nCantidad (actual: ${current}):`, '1');
  if (input === null) return;
  const add = parseFloat(input);
  if (!add || add <= 0) { showToast('⚠️ Cantidad no válida'); return; }
  m.qty = current + add;
  saveAllData(); renderMaterials();
  if (typeof updateDashboard === 'function') updateDashboard();
  showToast(`✅ +${add} → ${m.name} (total: ${m.qty})`);
}

function quickConsumeMaterialQty(id) {
  const m = window.materials.find(x => x.id === id);
  if (!m) return;
  const current = parseFloat(m.qty) || 0;
  if (current <= 0) { showToast('⚠️ Sin stock'); return; }
  const input = prompt(`➖ Consumir de "${m.name}"\n\nCantidad (actual: ${current}):`, '1');
  if (input === null) return;
  const sub = parseFloat(input);
  if (!sub || sub <= 0) { showToast('⚠️ Cantidad no válida'); return; }
  if (sub > current) { showToast('⚠️ No hay suficiente'); return; }

  if (sub === current) {
    if (!confirm(`"${m.name}" se quedará a 0. ¿Eliminarlo?`)) return;
    window.materials = window.materials.filter(x => x.id !== m.id);
    deletePhotoFromDB('mat-' + m.id);
    showToast(`🗑️ "${m.name}" eliminado`);
  } else {
    m.qty = current - sub;
    showToast(`✅ -${sub} → ${m.name} (quedan ${m.qty})`);
  }
  saveAllData(); renderMaterials();
  if (typeof updateDashboard === 'function') updateDashboard();
}

function triggerMaterialPhoto() { document.getElementById('materialPhotoInput').click(); }

function handleMaterialPhoto(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    materialPhotoData = ev.target.result;
    document.getElementById('materialPhotoPreview').src = materialPhotoData;
    document.getElementById('materialPhotoPreviewWrap').style.display = 'block';
    document.getElementById('materialPhotoArea').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function removeMaterialPhoto() {
  materialPhotoData = null;
  document.getElementById('materialPhotoPreview').src = '';
  document.getElementById('materialPhotoPreviewWrap').style.display = 'none';
  document.getElementById('materialPhotoArea').style.display = 'flex';
  document.getElementById('materialPhotoInput').value = '';
}

function renderSelectedDeps() {
  document.getElementById('selectedDeps').innerHTML = selectedDeps.map((d, i) =>
    `<span class="deps-tag">${escapeHtml(d.name)} x${d.qty}<span style="cursor:pointer;margin-left:6px" onclick="removeDep(${i})">✕</span></span>`
  ).join('');
}

function searchDeps(val) {
  if (!val.trim()) { document.getElementById('depResults').innerHTML = ''; return; }
  const matches = window.materials.filter(m =>
    m.name.toLowerCase().includes(val.toLowerCase()) &&
    !selectedDeps.some(d => d.name === m.name)
  ).slice(0, 5);
  document.getElementById('depResults').innerHTML = matches.map(m =>
    `<span class="deps-tag" style="cursor:pointer" onclick="addDep('${escapeHtml(m.name).replace(/'/g,"\\'")}')">${escapeHtml(m.name)}</span>`
  ).join('');
}

function addDep(name) {
  if (!selectedDeps.some(d => d.name === name)) selectedDeps.push({ name, qty: 1 });
  renderSelectedDeps();
  document.getElementById('depResults').innerHTML = '';
  document.getElementById('depSearch').value = '';
}

function addCustomDep() {
  const name = document.getElementById('depSearch').value.trim();
  if (!name) return;
  addDep(name);
}

function removeDep(i) {
  selectedDeps.splice(i, 1);
  renderSelectedDeps();
}

function openMatModal(id) {
  editingMaterialId = id || null;
  selectedDeps = [];
  materialPhotoData = null;
  removeMaterialPhoto();

  if (id) {
    const m = window.materials.find(x => x.id === id);
    if (m) {
      document.getElementById('materialName').value = m.name;
      document.getElementById('materialCat').value = m.cat;
      document.getElementById('materialStatus').value = m.status;
      document.getElementById('materialQty').value = m.qty;
      document.getElementById('materialLoc').value = m.loc || '';
      document.getElementById('materialInstructions').value = m.instructions || '';
      document.getElementById('materialLastCharge').value = m.lastCharge || '';
      document.getElementById('materialChargeInterval').value = m.chargeInterval || '90';
      document.getElementById('materialBatteryType').value = m.batteryType || '';
      if (m.deps) selectedDeps = [...m.deps];
      if (m.photo) {
        materialPhotoData = m.photo;
        document.getElementById('materialPhotoPreview').src = m.photo;
        document.getElementById('materialPhotoPreviewWrap').style.display = 'block';
        document.getElementById('materialPhotoArea').style.display = 'none';
      }
    }
  } else {
    document.getElementById('materialName').value = '';
    document.getElementById('materialCat').value = 'ILUMINACIÓN';
    document.getElementById('materialStatus').value = 'OPERATIVO';
    document.getElementById('materialQty').value = '1';
    document.getElementById('materialLoc').value = '';
    document.getElementById('materialInstructions').value = '';
    document.getElementById('materialLastCharge').value = '';
    document.getElementById('materialChargeInterval').value = '90';
    document.getElementById('materialBatteryType').value = '';
  }
  renderSelectedDeps();
  toggleMaterialFields();
  document.getElementById('materialModal').classList.add('open');
}

function editMaterial(id) { openMatModal(id); }

async function saveMaterial() {
  const name = document.getElementById('materialName').value.trim();
  if (!name) { showToast(t('nameRequired')); return; }
  let qty = parseFloat(document.getElementById('materialQty').value);
  if (isNaN(qty) || qty <= 0) qty = 1;

  const material = {
    id: editingMaterialId || Date.now(),
    name,
    cat: document.getElementById('materialCat').value,
    status: document.getElementById('materialStatus').value,
    qty,
    loc: document.getElementById('materialLoc').value,
    instructions: document.getElementById('materialInstructions').value,
    lastCharge: document.getElementById('materialLastCharge').value,
    chargeInterval: parseInt(document.getElementById('materialChargeInterval').value) || 90,
    batteryType: document.getElementById('materialBatteryType').value,
    deps: [...selectedDeps],
    photo: materialPhotoData || null,
    templateItem: false
  };

  if (editingMaterialId) {
    const idx = window.materials.findIndex(m => m.id === editingMaterialId);
    if (idx !== -1) window.materials[idx] = material;
    showToast(t('materialUpdated'));
  } else {
    window.materials.push(material);
    showToast(t('materialAdded'));
  }
  if (materialPhotoData) await savePhotoToDB('mat-' + material.id, materialPhotoData);
  await saveAllData();
  closeMatModal();
  renderMaterials();
  if (typeof updateDashboard === 'function') updateDashboard();
}

function deleteMaterial(id) {
  showConfirm(t('confirmMsg'), async () => {
    window.materials = window.materials.filter(m => m.id !== id);
    await deletePhotoFromDB('mat-' + id);
    await saveAllData();
    renderMaterials();
    if (typeof updateDashboard === 'function') updateDashboard();
    showToast(t('materialDeleted'));
  });
}

function closeMatModal() {
  document.getElementById('materialModal').classList.remove('open');
  editingMaterialId = null;
  materialPhotoData = null;
  selectedDeps = [];
}
