// js/modules/personas.js

let editingPersonId = null;

function openPersonModal(id) {
  editingPersonId = id || null;
  if (id) {
    const p = window.persons.find(x => x.id === id);
    if (p) {
      document.getElementById('personName').value = p.name;
      document.getElementById('personAge').value = p.age;
    }
  } else {
    document.getElementById('personName').value = '';
    document.getElementById('personAge').value = 'adult';
  }
  document.getElementById('personModal').classList.add('open');
}

function closePersonModal() {
  document.getElementById('personModal').classList.remove('open');
  editingPersonId = null;
}

async function savePerson() {
  const name = document.getElementById('personName').value.trim() || 'Anónimo';
  const age = document.getElementById('personAge').value;
  if (editingPersonId) {
    const idx = window.persons.findIndex(p => p.id === editingPersonId);
    if (idx !== -1) {
      window.persons[idx].name = name;
      window.persons[idx].age = age;
    }
    showToast(t('personUpdated'));
  } else {
    window.persons.push({ id: Date.now(), name, age });
    showToast(t('personAdded'));
  }
  await saveAllData();
  closePersonModal();
  renderPersons();
  if (typeof updateDashboard === 'function') updateDashboard();
}

function editPerson(id) { openPersonModal(id); }

function deletePerson(id) {
  showConfirm(t('confirmMsg'), async () => {
    window.persons = window.persons.filter(p => p.id !== id);
    await saveAllData();
    renderPersons();
    if (typeof updateDashboard === 'function') updateDashboard();
    showToast(t('personDeleted'));
  });
}

function renderPersons() {
  document.getElementById('personsCount').textContent =
    window.persons.length + ' ' + (window.persons.length === 1 ? t('person') : t('persons'));
  const container = document.getElementById('personsList');
  if (window.persons.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('emptyPersons')}</div>`;
    return;
  }
  container.innerHTML = window.persons.map(p => {
    const kcal = p.age === 'child' ? 1800 : p.age === 'senior' ? 1900 : 2200;
    const ageLabel = p.age === 'child' ? t('child') : p.age === 'senior' ? t('senior') : t('adult');
    return `<div class="person-card" style="display:flex;justify-content:space-between;align-items:center">
      <div><strong>${escapeHtml(p.name)}</strong> · ${ageLabel} · ${kcal} ${t('kcalUnit')}/día</div>
      <div style="display:flex;gap:4px">
        <button class="btn-icon" onclick="editPerson(${p.id})" type="button">✏️</button>
        <button class="btn-icon" onclick="deletePerson(${p.id})" type="button">🗑️</button>
      </div>
    </div>`;
  }).join('');
}
