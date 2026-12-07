// js/modules/guias.js

const GUIDES = {
  fuego: `<h3>🔥 Cómo hacer fuego sin cerillas</h3>
    <ol>
      <li><strong>Prepara yesca seca</strong>: hierba, corteza, hojas secas.</li>
      <li><strong>Lente solar</strong>: con una lupa o el fondo de una lata pulida, concentra el sol sobre la yesca.</li>
      <li><strong>Pedernal y acero</strong>: golpea el pedernal contra el acero para generar chispas.</li>
      <li><strong>Fricción con arco</strong>: utiliza una vara de madera dura sobre una base blanda. Requiere paciencia.</li>
      <li><strong>Pila y lana de acero</strong>: si tienes una pila de 9V, toca la lana de acero para provocar fuego.</li>
    </ol>`,
  orientacion: `<h3>🧭 Orientación sin brújula</h3>
    <ol>
      <li><strong>Sol</strong>: sale por el Este, se pone por el Oeste. Al mediodía está al Sur (en el hemisferio norte).</li>
      <li><strong>Reloj analógico</strong>: apunta la aguja horaria al Sol; la bisectriz entre las 12 y la aguja indica el Sur.</li>
      <li><strong>Estrellas</strong>: la Estrella Polar indica el Norte (hemisferio norte). La Cruz del Sur, el Sur.</li>
      <li><strong>Musgo</strong>: crece en la cara norte de los árboles (más húmeda y sombría).</li>
    </ol>`,
  primeros: `<h3>🩹 Primeros auxilios básicos</h3>
    <ol>
      <li><strong>RCP</strong>: 30 compresiones en el centro del pecho + 2 ventilaciones. Ritmo de 100-120 por minuto.</li>
      <li><strong>Hemorragias</strong>: presión directa con un paño limpio. Si es en extremidad, eleva por encima del corazón.</li>
      <li><strong>Quemaduras</strong>: agua fría 10-20 minutos. No apliques hielo ni pasta de dientes.</li>
      <li><strong>Atragantamiento</strong>: maniobra de Heimlich (5 golpes en la espalda + 5 compresiones abdominales).</li>
    </ol>`,
  codigo: `<h3>📻 Código Morse - SOS</h3>
    <p><strong>SOS</strong> = <code>... --- ...</code></p>
    <ul>
      <li><strong>Punto (·)</strong>: señal corta.</li>
      <li><strong>Raya (—)</strong>: señal larga (3 veces el punto).</li>
      <li>Entre letras: pausa corta. Entre palabras: pausa larga.</li>
    </ul>
    <p>Puedes emitir SOS con una linterna (3 destellos cortos, 3 largos, 3 cortos), con un silbato o golpeando un objeto metálico.</p>`
};

function showGuide(id) {
  const content = GUIDES[id];
  if (!content) return;
  const container = document.getElementById('guideContent');
  container.innerHTML = `<div class="guide-content">${content}</div>`;
  container.style.display = 'block';
}
