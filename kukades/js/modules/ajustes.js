// js/modules/ajustes.js

async function generatePDFReport() {
  showToast('📄 Generando PDF...');
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  script.onload = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(57, 255, 20);
    doc.text('KUKADES - INFORME', 20, 20);
    doc.setFontSize(12);
    doc.setTextColor(168, 232, 156);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 20, 30);
    doc.text(`Nivel: ${document.getElementById('levelValue')?.innerText || '-'}`, 20, 40);
    doc.text(`Autonomía: ${getAutonomy()} días`, 20, 47);
    doc.text(`Calorías: ${Math.round(getTotalCalories())} kcal`, 20, 54);
    doc.text(`Productos: ${window.products.length}`, 20, 61);
    doc.text(`Materiales: ${window.materials.length}`, 20, 68);
    doc.text(`Personas: ${window.persons.length}`, 20, 75);

    let y = 90;
    doc.setFontSize(14);
    doc.text('PRODUCTOS', 20, y);
    y += 8;
    doc.setFontSize(10);
    window.products.forEach(p => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`• ${p.name} - ${p.qty} ${p.unit}`, 22, y);
      y += 6;
    });

    y += 5;
    doc.setFontSize(14);
    doc.text('MATERIALES', 20, y);
    y += 8;
    doc.setFontSize(10);
    window.materials.forEach(m => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(`• ${m.name} - ${m.qty} uds`, 22, y);
      y += 6;
    });

    doc.save(`kukades-informe-${new Date().toISOString().split('T')[0]}.pdf`);
    showToast('✅ PDF generado');
  };
  document.head.appendChild(script);
}
