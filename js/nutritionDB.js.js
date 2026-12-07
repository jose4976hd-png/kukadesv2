// js/nutritionDB.js
const nutritionDB = {
  'arroz':        { kcal: 130, protein: 2.7, fat: 0.3, carbs: 28, fiber: 0.4 },
  'lentejas':     { kcal: 116, protein: 9,   fat: 0.4, carbs: 20, fiber: 8 },
  'atun':         { kcal: 184, protein: 23,  fat: 10,  carbs: 0,  fiber: 0 },
  'pollo':        { kcal: 165, protein: 31,  fat: 3.6, carbs: 0,  fiber: 0 },
  'pan':          { kcal: 265, protein: 9,   fat: 3.2, carbs: 49, fiber: 2.7 },
  'pasta':        { kcal: 131, protein: 5,   fat: 1.1, carbs: 25, fiber: 1.8 },
  'macarrones':   { kcal: 131, protein: 5,   fat: 1.1, carbs: 25, fiber: 1.8 },
  'aceite':       { kcal: 884, protein: 0,   fat: 100, carbs: 0,  fiber: 0 },
  'leche':        { kcal: 42,  protein: 3.4, fat: 1,   carbs: 5,  fiber: 0 },
  'huevo':        { kcal: 143, protein: 13,  fat: 10,  carbs: 1,  fiber: 0 },
  'manzana':      { kcal: 52,  protein: 0.3, fat: 0.2, carbs: 14, fiber: 2.4 },
  'platano':      { kcal: 89,  protein: 1.1, fat: 0.3, carbs: 23, fiber: 2.6 },
  'patata':       { kcal: 77,  protein: 2,   fat: 0.1, carbs: 17, fiber: 2.2 },
  'tomate':       { kcal: 18,  protein: 0.9, fat: 0.2, carbs: 3.9,fiber: 1.2 },
  'queso':        { kcal: 402, protein: 25,  fat: 33,  carbs: 1.3,fiber: 0 },
  'salmon':       { kcal: 208, protein: 20,  fat: 13,  carbs: 0,  fiber: 0 },
  'sardinas':     { kcal: 208, protein: 25,  fat: 11,  carbs: 0,  fiber: 0 },
  'garbanzos':    { kcal: 164, protein: 8.9, fat: 2.6, carbs: 27, fiber: 7.6 },
  'judias':       { kcal: 127, protein: 8.7, fat: 0.5, carbs: 23, fiber: 6.4 },
  'avena':        { kcal: 389, protein: 16.9,fat: 6.9, carbs: 66, fiber: 10.6 },
  'azucar':       { kcal: 387, protein: 0,   fat: 0,   carbs: 100,fiber: 0 },
  'chocolate':    { kcal: 546, protein: 4.9, fat: 31,  carbs: 61, fiber: 3.4 }
};

function autoFillNutrition() {
  const nameEl = document.getElementById('productName');
  if (!nameEl) return;
  const name = nameEl.value.toLowerCase().trim();
  if (!name) { showToast(t('nameRequired')); return; }

  const found = nutritionDB[name] ||
                Object.entries(nutritionDB).find(([k]) => name.includes(k))?.[1];

  if (found) {
    document.getElementById('productNetWeight').value = 100;
    document.getElementById('productKcal').value = found.kcal;
    document.getElementById('productProtein').value = found.protein;
    document.getElementById('productFat').value = found.fat;
    document.getElementById('productCarbs').value = found.carbs;
    document.getElementById('productFiber').value = found.fiber;
    showToast('✅ ' + t('autoFill'));
  } else {
    showToast('❌ ' + t('notFound') + ': ' + name);
  }
}
