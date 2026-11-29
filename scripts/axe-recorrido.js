// Corre axe-core en cada paso de cada perfil y área, dentro de la página (servidor de desarrollo de Vite).
// Uso: pegar como función en la consola o pasarlo a evaluate_script de Chrome DevTools.
// Recorre la app con el propio selector de la demostración, sin recargar.
async () => {
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  if (!window.axe) {
    await new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = '/node_modules/axe-core/axe.min.js';
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  const elegir = async (etiqueta, valor) => {
    const label = [...document.querySelectorAll('.demo label')].find((l) => l.textContent.trim() === etiqueta);
    const sel = document.getElementById(label.htmlFor);
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, valor);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    await esperar(350);
  };
  const casos = [
    ['jefe', 'ventas', 6],
    ['jefe', 'finanzas', 6],
    ['usuario', 'ventas', 5],
    ['individual', 'personal', 5],
  ];
  const resultado = { revisados: 0, violaciones: [] };
  for (const [perfil, area, pasos] of casos) {
    await elegir('Perfil', perfil);
    await elegir('Área', area);
    for (let i = 0; i < pasos; i++) {
      await elegir('Ir al paso', String(i));
      // Interacciones que abren estados nuevos: respuestas de chat y borrador aprobado.
      if (document.querySelector('.sugerencias .chip')) {
        for (const c of [...document.querySelectorAll('.sugerencias .chip')]) {
          c.click();
          await esperar(120);
        }
        // Espera a que termine la animación de entrada (640 ms): a mitad de un fundido, axe mide colores mezclados.
        await esperar(900);
      }
      const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      resultado.revisados += 1;
      for (const v of r.violations) {
        resultado.violaciones.push({
          vista: `${perfil}/${area}/paso ${i + 1}`,
          regla: v.id,
          impacto: v.impact,
          nodos: v.nodes.length,
          ejemplo: v.nodes[0]?.target.join(' '),
          detalle: v.nodes[0]?.failureSummary?.slice(0, 220),
        });
      }
    }
  }
  return resultado;
};
