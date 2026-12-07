// js/modules/buscador.js

function toggleGlobalSearch() {
  const wrap = document.getElementById('globalSearchWrap');
  const toggle = document.getElementById('globalSearchToggle');
  const isHidden = wrap.style.display === 'none' || !wrap.style.display;
  if (isHidden) {
    wrap.style.display = 'block';
    toggle.style.display = 'none';
    setTimeout(() => document.getElementById('globalSearch').focus(), 50);
  }
}

function closeGlobalSearch() {
  document.getElementById('globalSearchWrap').style.display = 'none';
  document.getElementById('globalSearchToggle').style.display = 'flex';
  document.getElementById('globalResults').style.display = 'none';
  document.getElementById('globalResults').innerHTML = '';
  document.getElementById('globalSearch').value = '';
}

function runGlobalSearch() {
  const q = (document.getElementById('globalSearch').value || '').toLowerCase().trim();
  const container = document.getElementById('globalResults');
  if (!q) { container.style.display = 'none'; container.innerHTML = ''; return; }

  const has = (o, keys) => keys.some(k => String(o[k] || '').toLowerCase().includes(q));
  const prodHits = window.products.filter(p => has(p, ['name', 'cat', 'loc', 'notes']));
  const matHits  = window.materials.filter(m => has(m, ['name', 'cat', 'loc', 'status', 'instructions']));
  const perHits  = window.persons.filter(p => has(p, ['name', 'age']));
  const emerHits = window.emergencyItems.filter(e => has(e, ['name', 'phone', 'freq', 'address', 'lat', 'lng', 'notes', 'type']));

  let html = '';
  const section = (title, icon, items, renderFn) => {
    if (!items.length) return;
    html += `<div style="font-family:var(--font-display);color:var(--green);font-size:0.75rem;margin:12px 0 6px;">${icon} ${title} <span style="color:var(--green-dim);font-family:var(--font-mono)">(${items.length})</span></div>`;
    html += items.map(renderFn).join('');
  };

  section('DESPENSA', '📦', prodHits, p => `
    <div class="settings-block" style="cursor:pointer;padding:10px;margin-bottom:6px" onclick="openSearchResult('product', ${p.id})">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="flex:1;min-width:0">
          <div style="font-weight:bold;font-size:0.8rem">${escapeHtml(p.name)}</div>
          <div style="font-size:0.6rem;color:var(--green-dim)">${escapeHtml(p.cat)} · ${p.qty} ${escapeHtml(p.unit)}${p.loc ? ' · 📍 ' + escapeHtml(p.loc) : ''}</div>
        </div>
        <div style="font-size:1.3rem">${p.cat === 'ALIMENTOS' ? '🥫' : p.cat === 'AGUA' ? '💧' : '💊'}</div>
      </div>
    </div>`);

  section('MATERIALES', '🔧', matHits, m => `
    <div class="settings-block" style="cursor:pointer;padding:10px;margin-bottom:6px" onclick="openSearchResult('material', ${m.id})">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="flex:1;min-width:0">
          <div style="font-weight:bold;font-size:0.8rem">${escapeHtml(m.name)}</div>
          <div style="font-size:0.6rem;color:var(--green-dim)">${escapeHtml(m.cat)} · ${m.qty || 1} uds${m.loc ? ' · 📍 ' + escapeHtml(m.loc) : ''}</div>
        </div>
        <div style="font-size:1.3rem">🔧</div>
      </div>
    </div>`);

  section('PERSONAS', '👥', perHits, p => `
    <div class="settings-block" style="cursor:pointer;padding:10px;margin-bottom:6px" onclick="openSearchResult('person', ${p.id})">
      <div style="font-weight:bold;font-size:0.8rem">${escapeHtml(p.name)}</div>
      <div style="font-size:0.6rem;color:var(--green-dim)">${escapeHtml(p.age)}</div>
    </div>`);

  section('EMERGENCIA', '🚨', emerHits, e => `
    <div class="settings-block" style="cursor:pointer;padding:10px;margin-bottom:6px" onclick="openSearchResult('emergency', ${e.id})">
      <div style="font-weight:bold;font-size:0.8rem">${escapeHtml(e.name)}</div>
      <div style="font-size:0.6rem;color:var(--green-dim)">${escapeHtml(e.phone || e.freq || e.address || (e.lat && e.lng ? e.lat + ', ' + e.lng : '') || e.type)}</div>
    </div>`);

  if (!html) html = `<div class="empty-state" style="padding:30px">🔍 ${escapeHtml(q)}</div>`;
  container.innerHTML = html;
  container.style.display = 'block';
}

function openSearchResult(type, id) {
  closeGlobalSearch();
  if (type === 'product') {
    currentFilter = 'all';
    document.querySelectorAll('#productFilters .filter-tab').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    showScreen('despensa');
    setTimeout(() => editProduct(id), 200);
  } else if (type === 'material') {
    currentMatFilter = 'all';
    document.querySelectorAll('#materialFilters .filter-tab').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    showScreen('materiales');
    setTimeout(() => editMaterial(id), 200);
  } else if (type === 'person') {
    showScreen('personas');
    setTimeout(() => editPerson(id), 200);
  } else if (type === 'emergency') {
    showScreen('emergencia');
  }
}
