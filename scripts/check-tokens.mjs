#!/usr/bin/env node
// Falla si hay colores escritos a mano fuera de los tokens.
// Permitidos: src/ds/ (el design system) y src/styles/mycelium.css (la capa de marca, que es un archivo de tokens).

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const permitidos = ['src/ds/', 'src/styles/mycelium.css'];
const extensiones = /\.(css|tsx?|jsx?)$/;
const patrones = [/#[0-9a-fA-F]{3,8}\b/g, /\brgba?\(/g, /\bhsla?\(/g, /\boklch\(/g];

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta];
  });
}

const hallazgos = [];
let revisados = 0;
for (const ruta of archivos(join(raiz, 'src'))) {
  const rel = relative(raiz, ruta).replaceAll('\\', '/');
  if (!extensiones.test(rel) || permitidos.some((p) => rel.startsWith(p))) continue;
  revisados += 1;
  readFileSync(ruta, 'utf8')
    .split('\n')
    .forEach((linea, i) => {
      for (const p of patrones) for (const m of linea.matchAll(p)) hallazgos.push(`${rel}:${i + 1}  ${m[0]}  →  ${linea.trim().slice(0, 90)}`);
    });
}

if (hallazgos.length) {
  console.error(`${hallazgos.length} color(es) escritos a mano fuera de los tokens:`);
  for (const h of hallazgos) console.error(`  · ${h}`);
  process.exit(1);
}
console.log(`OK · ${revisados} archivos de src/ sin colores escritos a mano (fuera de src/ds/ y src/styles/mycelium.css).`);
