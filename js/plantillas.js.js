// js/plantillas.js
const TEMPLATES = {
  '72h': {
    products: [
      { name: 'Agua embotellada', cat: 'AGUA', qty: 18, unit: 'L', minQty: 9, notes: '2L por persona/día x 3 días x 3 personas' },
      { name: 'Barritas energéticas', cat: 'ALIMENTOS', qty: 12, unit: 'uds', minQty: 6, netWeight: 50, kcal: 200, protein: 5, fat: 8, carbs: 25 },
      { name: 'Atún en conserva', cat: 'ALIMENTOS', qty: 6, unit: 'latas', minQty: 3, netWeight: 150, kcal: 184, protein: 23, fat: 10 },
      { name: 'Botiquín básico', cat: 'MEDICINAS', qty: 1, unit: 'uds', minQty: 1, notes: 'Gasas, esparadrapo, antiséptico' }
    ],
    materials: [
      { name: 'Linterna LED', cat: 'ILUMINACIÓN', status: 'OPERATIVO', qty: 1, deps: [{ name: 'Pilas AA', qty: 2 }] },
      { name: 'Pilas AA', cat: 'ENERGÍA', status: 'OPERATIVO', qty: 4 },
      { name: 'Silbato', cat: 'HERRAMIENTAS', status: 'OPERATIVO', qty: 1 },
      { name: 'Manta térmica', cat: 'HERRAMIENTAS', status: 'OPERATIVO', qty: 2 }
    ]
  },
  '1mes': {
    products: [
      { name: 'Agua embotellada', cat: 'AGUA', qty: 180, unit: 'L', minQty: 90, notes: '2L por persona/día x 30 días x 3 personas' },
      { name: 'Arroz', cat: 'ALIMENTOS', qty: 15, unit: 'kg', minQty: 7, netWeight: 1000, kcal: 130, protein: 2.7, fat: 0.3, carbs: 28 },
      { name: 'Lentejas', cat: 'ALIMENTOS', qty: 10, unit: 'kg', minQty: 5, netWeight: 1000, kcal: 116, protein: 9, fat: 0.4, carbs: 20 },
      { name: 'Atún en conserva', cat: 'ALIMENTOS', qty: 60, unit: 'latas', minQty: 30, netWeight: 150, kcal: 184, protein: 23, fat: 10 },
      { name: 'Aceite de oliva', cat: 'ALIMENTOS', qty: 5, unit: 'L', netWeight: 1000, kcal: 884, fat: 100 },
      { name: 'Sal', cat: 'ALIMENTOS', qty: 2, unit: 'kg' },
      { name: 'Botiquín completo', cat: 'MEDICINAS', qty: 1, unit: 'uds' },
      { name: 'Ibuprofeno', cat: 'MEDICINAS', qty: 3, unit: 'cajas', medFor: 'Dolor y fiebre', medSide: 'Estómago', medContra: 'Úlceras' }
    ],
    materials: [
      { name: 'Linterna LED', cat: 'ILUMINACIÓN', status: 'OPERATIVO', qty: 2, deps: [{ name: 'Pilas AA', qty: 4 }] },
      { name: 'Pilas AA', cat: 'ENERGÍA', status: 'OPERATIVO', qty: 20 },
      { name: 'Radio AM/FM', cat: 'COMUNICACIÓN', status: 'OPERATIVO', qty: 1, deps: [{ name: 'Pilas AA', qty: 4 }] },
      { name: 'Cargador solar', cat: 'ENERGÍA', status: 'OPERATIVO', qty: 1, notes: '20W, USB' },
      { name: 'Cuchillo multiusos', cat: 'HERRAMIENTAS', status: 'OPERATIVO', qty: 1 }
    ]
  },
  'familia': {
    products: [
      { name: 'Agua embotellada', cat: 'AGUA', qty: 360, unit: 'L', minQty: 180 },
      { name: 'Leche infantil', cat: 'ALIMENTOS', qty: 6, unit: 'kg', notes: 'Para niños pequeños' },
      { name: 'Papillas de cereales', cat: 'ALIMENTOS', qty: 10, unit: 'kg' },
      { name: 'Arroz', cat: 'ALIMENTOS', qty: 20, unit: 'kg' },
      { name: 'Lentejas', cat: 'ALIMENTOS', qty: 15, unit: 'kg' },
      { name: 'Atún', cat: 'ALIMENTOS', qty: 80, unit: 'latas' },
      { name: 'Aceite', cat: 'ALIMENTOS', qty: 8, unit: 'L' },
      { name: 'Botiquín familiar', cat: 'MEDICINAS', qty: 2, unit: 'uds' },
      { name: 'Paracetamol infantil', cat: 'MEDICINAS', qty: 2, unit: 'cajas', notes: 'Dosis adaptada a niños' },
      { name: 'Pañales', cat: 'HIGIENE', qty: 100, unit: 'uds' },
      { name: 'Toallitas húmedas', cat: 'HIGIENE', qty: 10, unit: 'packs' }
    ],
    materials: [
      { name: 'Linterna LED', cat: 'ILUMINACIÓN', status: 'OPERATIVO', qty: 3 },
      { name: 'Pilas AA', cat: 'ENERGÍA', status: 'OPERATIVO', qty: 30 },
      { name: 'Radio', cat: 'COMUNICACIÓN', status: 'OPERATIVO', qty: 1 },
      { name: 'Cargador solar', cat: 'ENERGÍA', status: 'OPERATIVO', qty: 1 },
      { name: 'Botiquín', cat: 'HERRAMIENTAS', status: 'OPERATIVO', qty: 2 }
    ]
  }
};
