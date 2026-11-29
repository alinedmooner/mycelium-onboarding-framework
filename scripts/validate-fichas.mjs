#!/usr/bin/env node
// Valida el contrato de las fichas (src/fichas/*.json) contra los datos de ejemplo.
// Agregar un área = agregar un JSON que pase esta validación. No hay que tocar código.
// Además comprueba que cada cita apunte a un documento y una línea que existen: una fuente
// que no cuadra al revisarla daña más la confianza que no tenerla.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => JSON.parse(readFileSync(join(raiz, ruta), 'utf8'));

const espacios = { empresa: leer('src/data/empresa.json'), personal: leer('src/data/personal.json') };
const honguitos = new Set(leer('src/data/honguitos.json').map((h) => h.id));
const perfiles = leer('src/data/perfiles.json');
const PERFILES = new Set(perfiles.map((p) => p.id));
const PASOS = new Set(['que-es', 'entrevista', 'conectar', 'primer-resultado', 'pregunta', 'equipo']);

const errores = [];
const filas = [];
const error = (donde, msg) => errores.push(`${donde}: ${msg}`);

function revisarCitas(donde, espacio, citas = []) {
  for (const c of citas) {
    const doc = espacio.documentos.find((d) => d.id === c.doc);
    if (!doc) {
      error(donde, `cita a un documento que no existe (${c.doc})`);
      continue;
    }
    if (!Array.isArray(c.lineas) || !c.lineas.length) error(donde, `cita sin líneas (${c.doc})`);
    for (const l of c.lineas ?? []) if (!doc.lineas.some((x) => x.id === l)) error(donde, `cita a una línea que no existe (${c.doc}#${l})`);
  }
}

// Datos de cada espacio: respuestas guionadas y sus citas.
for (const [id, e] of Object.entries(espacios)) {
  const docIds = new Set();
  for (const d of e.documentos) {
    if (docIds.has(d.id)) error(`data/${id}`, `documento repetido (${d.id})`);
    docIds.add(d.id);
  }
  for (const r of e.respuestas) {
    revisarCitas(`data/${id} · respuesta ${r.id}`, e, r.citas);
    revisarCitas(`data/${id} · respuesta ${r.id} (compartido)`, e, r.compartidoCitas);
    if (r.dueno && !e.personas.some((p) => p.id === r.dueno)) error(`data/${id} · respuesta ${r.id}`, `dueño desconocido (${r.dueno})`);
  }
}

for (const p of perfiles) for (const paso of p.pasos) if (!PASOS.has(paso)) error(`perfiles · ${p.id}`, `paso desconocido (${paso})`);

const archivos = readdirSync(join(raiz, 'src/fichas')).filter((f) => f.endsWith('.json')).sort();
const ids = new Set();
const compartirIds = new Set();

for (const archivo of archivos) {
  const donde = `fichas/${archivo}`;
  let f;
  try {
    f = leer(`src/fichas/${archivo}`);
  } catch (e) {
    error(donde, `JSON inválido: ${e.message}`);
    continue;
  }
  for (const campo of ['id', 'nombre', 'espacio', 'perfiles', 'honguito', 'guia', 'queEsEsto', 'entrevista', 'fuentes', 'primerDia', 'casosDeUso', 'compartir', 'preguntas', 'permisosPorDefecto']) {
    if (f[campo] === undefined) error(donde, `falta el campo "${campo}"`);
  }
  if (errores.some((e) => e.startsWith(donde))) continue;

  if (ids.has(f.id)) error(donde, `id repetido (${f.id})`);
  ids.add(f.id);
  const espacio = espacios[f.espacio];
  if (!espacio) {
    error(donde, `espacio desconocido (${f.espacio})`);
    continue;
  }
  if (!honguitos.has(f.honguito)) error(donde, `honguito desconocido (${f.honguito})`);
  if (!honguitos.has(f.guia)) error(donde, `guía desconocida (${f.guia})`);
  for (const p of f.perfiles) {
    if (!PERFILES.has(p)) error(donde, `perfil desconocido (${p})`);
    if (!f.entrevista[p]?.length) error(donde, `falta la entrevista del perfil ${p}`);
  }
  if (f.perfiles.includes('usuario')) {
    if (!espacio.personas.some((p) => p.id === f.personaUsuario)) error(donde, `personaUsuario desconocida (${f.personaUsuario})`);
    if (!f.accesoUsuario) error(donde, 'el perfil usuario necesita accesoUsuario (qué ve y qué no)');
  }
  for (const n of f.accesoUsuario?.noVe ?? []) if (!espacio.personas.some((p) => p.id === n.quien)) error(donde, `noVe con persona desconocida (${n.quien})`);

  const fuentes = new Set(f.fuentes.map((x) => x.id));
  if (!f.fuentes.some((x) => x.tipo === 'ia' && x.requerida)) error(donde, 'falta la conexión de IA requerida');
  for (const [perfil, preguntas] of Object.entries(f.entrevista)) {
    for (const p of preguntas) {
      if (!p.opciones?.length) error(donde, `pregunta sin opciones (${perfil}/${p.id})`);
      for (const [opcion, recs] of Object.entries(p.recomienda ?? {})) {
        if (!p.opciones.includes(opcion)) error(donde, `recomienda una opción que no existe (${p.id}: ${opcion})`);
        for (const r of recs) if (!fuentes.has(r)) error(donde, `recomienda una fuente que no existe (${r})`);
      }
    }
  }

  const pd = f.primerDia;
  const items = new Set(pd.tablero.items.map((i) => i.id));
  for (const i of pd.tablero.items) {
    if (!pd.tablero.columnas.includes(i.columna)) error(donde, `item en columna desconocida (${i.id}: ${i.columna})`);
    revisarCitas(`${donde} · tablero ${i.id}`, espacio, i.cita ? [i.cita] : []);
  }
  if (pd.hallazgo.itemId && !items.has(pd.hallazgo.itemId)) error(donde, `hallazgo apunta a un item que no existe (${pd.hallazgo.itemId})`);
  revisarCitas(`${donde} · hallazgo`, espacio, pd.hallazgo.citas);
  revisarCitas(`${donde} · borrador`, espacio, pd.borrador.citas);
  for (const c of [...pd.hallazgo.citas, ...pd.borrador.citas]) {
    const doc = espacio.documentos.find((d) => d.id === c.doc);
    if (doc && !fuentes.has(doc.fuente)) error(donde, `cita un documento de una fuente que la ficha no ofrece (${doc.id}: ${doc.fuente})`);
  }
  if (f.casosDeUso.length !== 3) error(donde, `debe tener 3 casos de uso (tiene ${f.casosDeUso.length})`);
  for (const c of f.casosDeUso) if (!PASOS.has(c.paso)) error(donde, `caso de uso en un paso desconocido (${c.paso})`);
  for (const c of f.compartir) {
    if (compartirIds.has(c.id)) error(donde, `interruptor de compartir repetido (${c.id})`);
    compartirIds.add(c.id);
  }
  filas.push({
    ficha: f.id,
    honguito: f.honguito,
    perfiles: f.perfiles.join('+'),
    preguntas: Object.values(f.entrevista).reduce((n, l) => n + l.length, 0),
    fuentes: f.fuentes.length,
    items: pd.tablero.items.length,
    citas: pd.hallazgo.citas.length + pd.borrador.citas.length,
    casos: f.casosDeUso.length,
  });
}

// Los interruptores que abren respuestas deben existir en alguna ficha.
for (const [id, e] of Object.entries(espacios)) {
  for (const r of e.respuestas) {
    for (const k of [r.desbloqueo, r.compartidoPor].filter(Boolean)) {
      if (!compartirIds.has(k)) error(`data/${id} · respuesta ${r.id}`, `interruptor desconocido (${k})`);
    }
  }
}

console.table(filas);
if (errores.length) {
  console.error(`\n${errores.length} error(es):`);
  for (const e of errores) console.error(`  · ${e}`);
  process.exit(1);
}
console.log(`\nOK · ${archivos.length} fichas válidas · todas las citas apuntan a líneas que existen.`);
