// js/modules/nutricion.js

function getTotalCalories() {
  return window.products
    .filter(p => p.cat === 'ALIMENTOS' && p.kcal && p.netWeight)
    .reduce((s, p) => s + (p.kcal * (p.netWeight / 100) * p.qty), 0);
}

function getMacros() {
  let m = { p: 0, f: 0, c: 0, fb: 0 };
  window.products.filter(p => p.cat === 'ALIMENTOS').forEach(p => {
    if (p.netWeight && p.qty) {
      const factor = (p.netWeight * p.qty) / 100;
      m.p += (p.protein || 0) * factor;
      m.f += (p.fat || 0) * factor;
      m.c += (p.carbs || 0) * factor;
      m.fb += (p.fiber || 0) * factor;
    }
  });
  return m;
}

function getDailyNeeds() {
  return window.persons.reduce((s, p) =>
    s + (p.age === 'child' ? 1800 : p.age === 'senior' ? 1900 : 2200), 0);
}

function getAutonomy() {
  const total = getTotalCalories();
  const daily = getDailyNeeds() * (rationLevel / 100);
  return daily > 0 ? Math.floor(total / daily) : 0;
}

function updateNutrition() {
  const total = getTotalCalories();
  const daily = getDailyNeeds() * (rationLevel / 100);
  const days = getAutonomy();
  const macros = getMacros();

  document.getElementById('nutTotal').textContent = Math.round(total);
  document.getElementById('nutDaily').textContent = Math.round(daily);
  document.getElementById('nutDays').textContent = days;
  document.getElementById('nutRation').textContent = rationLevel + '%';
  document.getElementById('nutritionBadge').textContent = Math.round(total) + ' KCAL';
  document.getElementById('macroProtein').textContent = Math.round(macros.p);
  document.getElementById('macroFat').textContent = Math.round(macros.f);
  document.getElementById('macroCarbs').textContent = Math.round(macros.c);
  document.getElementById('macroFiber').textContent = Math.round(macros.fb);

  generateMenu();
}

function updateRation() {
  rationLevel = parseInt(document.getElementById('rationSelect').value);
  localStorage.setItem('ration', rationLevel);
  updateNutrition();
  if (typeof updateDashboard === 'function') updateDashboard();
}

function generateMenu() {
  const foods = window.products.filter(p => p.cat === 'ALIMENTOS' && p.kcal && p.netWeight);
  const container = document.getElementById('menuContainer');
  if (foods.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('nutritionEmpty')}</div>`;
    return;
  }
  const daily = getDailyNeeds() * (rationLevel / 100);
  const meals = [
    { name: '🌅 ' + t('breakfast'), pct: 0.25 },
    { name: '☀️ ' + t('lunch'),     pct: 0.35 },
    { name: '🌙 ' + t('dinner'),    pct: 0.30 },
    { name: '🍎 ' + t('snack'),     pct: 0.10 }
  ];
  let html = '';
  for (const meal of meals) {
    const kcal = daily * meal.pct;
    html += `<div class="settings-block">
      <div class="settings-title">${meal.name} · ~${Math.round(kcal)} ${t('kcalUnit')}</div>
      <div style="font-size:.7rem">${t('suggested')}</div>
    </div>`;
  }
  container.innerHTML = html;
}

function updateDashboard() {
  const totalP = window.products.length;
  const totalM = window.materials.length;
  const missingDeps = window.materials.reduce((s, m) => s + checkDeps(m).length, 0);
  const days = getAutonomy();

  let score = 100
    - (window.products.filter(p => getExpStatus(p.exp) === 'danger').length / Math.max(totalP, 1) * 30)
    - (missingDeps / Math.max(totalM, 1) * 30);
  score = Math.max(0, Math.min(100, Math.round(score)));

  document.getElementById('levelValue').textContent = score + '%';
  document.getElementById('levelBar').style.width = score + '%';
  document.getElementById('levelStatus').innerHTML =
    score >= 70 ? t('optimal') : (score >= 40 ? t('stable') : t('critical'));
  document.getElementById('statProducts').textContent = totalP;
  document.getElementById('statMaterials').textContent = totalM;
  document.getElementById('statDeps').textContent = missingDeps;
  document.getElementById('statDays').textContent = days;

  updateNutrition();
}
