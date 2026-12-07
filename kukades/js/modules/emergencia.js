// js/modules/emergencia.js

let editingEmergencyId = null;

function toggleEmergencyFields() {
  const type = document.getElementById('emergencyType').value;
  document.getElementById('phoneField').style.display = type === 'phone' ? 'block' : 'none';
  document.getElementById('radioFreqField').style.display = type === 'radio' ? 'block' : 'none';
  document.getElementById('placeAddressField').style.display = type === 'place' ? 'block' : 'none';
  document.getElementById('coordLatField').style.display = type === 'coord' ? 'block' : 'none';
  document.getElementById('coordLngField').style.display = type === 'coord' ? 'block' : 'none';
}

function openEmergencyModal(id) {
  editingEmergencyId = id || null;
  if (id) {
    const e = window.emergencyItems.find(x => x.id === id);
    if (e) {
      document.getElementById('emergencyType').value = e.type;
      document.getElementById('emergencyName').value = e.name;
      document.getElementById('emergencyPhone').value = e.phone || '';
      document.getElementById('emergencyFreq').value = e.freq || '';
      document.getElementById('emergencyAddress').value = e.address || '';
      document.getElementById('emergencyLat').value = e.lat || '';
      document.getElementById('emergencyLng').value = e.lng || '';
      document.getElementById('emergencyNotes').value = e.notes || '';
    }
  } else {
    document.getElementById('emergencyType').value = 'phone';
    document.getElementById('emergencyName').value = '';
    document.getElementById('emergencyPhone').value = '';
    document.getElementById('emergencyFreq').value = '';
    document.getElementById('emergencyAddress').value = '';
    document.getElementById('emergencyLat').value = '';
    document.getElementById('emergencyLng').value = '';
    document.getElementById('emergencyNotes').value = '';
  }
  toggleEmergencyFields();
  document.getElementById('emergencyModal').classList.add('open');
}

function closeEmergencyModal() {
  document.getElementById('emergencyModal').classList.remove('open');
  editingEmergencyId = null;
}

async function saveEmergencyItem() {
  const name = document.getElementById('emergencyName').value.trim();
  if (!name) { showToast(t('nameRequired')); return; }
  const type = document.getElementById('emergencyType').value;
  const item = {
    id: editingEmergencyId || Date.now(),
    type,
    name,
    phone: document.getElementById('emergencyPhone').value,
    freq: document.getElementById('emergencyFreq').value,
    address: document.getElementById('emergencyAddress').value,
    lat: document.getElementById('emergencyLat').value,
    lng: document.getElementById('emergencyLng').value,
    notes: document.getElementById('emergencyNotes').value
  };

  if (editingEmergencyId) {
    const idx = window.emergencyItems.findIndex(e => e.id === editingEmergencyId);
    if (idx !== -1) window.emergencyItems[idx] = item;
  } else {
    window.emergencyItems.push(item);
    showToast(t('emergencyAdded'));
  }
  await saveAllData();
  closeEmergencyModal();
  renderEmergency();
  if (typeof updateDashboard === 'function') updateDashboard();
}

function editEmergencyItem(id) { openEmergencyModal(id); }

function deleteEmergencyItem(id) {
  showConfirm(t('confirmMsg'), async () => {
    window.emergencyItems = window.emergencyItems.filter(e => e.id !== id);
    await saveAllData();
    renderEmergency();
    showToast(t('emergencyDeleted'));
  });
}

function openInMaps(lat, lng) {
  window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
}

function renderEmergency() {
  const phones = window.emergencyItems.filter(i => i.type === 'phone');
  const radios = window.emergencyItems.filter(i => i.type === 'radio');
  const places = window.emergencyItems.filter(i => i.type === 'place');
  const coords = window.emergencyItems.filter(i => i.type === 'coord');

  const card = (i, icon, extra) => `<div class="emergency-card-item">
    <div class="product-photo">${icon}</div>
    <div class="product-info">
      <div class="product-name">${escapeHtml(i.name)}</div>
      <div class="product-meta">${extra}</div>
      ${i.notes ? `<div class="product-meta">📝 ${escapeHtml(i.notes)}</div>` : ''}
      ${i.type === 'coord' ? `<button class="btn btn-secondary" onclick="openInMaps(${i.lat}, ${i.lng})" style="margin-top:6px;padding:4px">🗺️ VER MAPA</button>` : ''}
    </div>
    <div style="display:flex;flex-direction:column;gap:4px">
      <button class="btn-icon" onclick="editEmergencyItem(${i.id})" type="button">✏️</button>
      <button class="btn-icon" onclick="deleteEmergencyItem(${i.id})" type="button">🗑️</button>
    </div>
  </div>`;

  const empty = (msg) => `<div class="empty-state">${msg}</div>`;

  document.getElementById('emergencyNumbersList').innerHTML =
    phones.length ? phones.map(i => card(i, '📞', '📱 ' + escapeHtml(i.phone))).join('') : empty('📞 ' + t('emptyEmergency'));
  document.getElementById('emergencyRadiosList').innerHTML =
    radios.length ? radios.map(i => card(i, '📻', '🎵 ' + escapeHtml(i.freq))).join('') : empty('📻 ' + t('emptyEmergency'));
  document.getElementById('emergencyPlacesList').innerHTML =
    places.length ? places.map(i => card(i, '🏥', '📍 ' + escapeHtml(i.address))).join('') : empty('🏥 ' + t('emptyEmergency'));
  document.getElementById('emergencyCoordsList').innerHTML =
    coords.length ? coords.map(i => card(i, '📍', '🌐 ' + i.lat + ', ' + i.lng)).join('') : empty('📍 ' + t('emptyEmergency'));
}
