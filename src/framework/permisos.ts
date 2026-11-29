import type { Cita, Documento, Espacio, Persona, Respuesta, Rol } from './types';
import { personaDe } from './registro';

// Dos ejes separados:
// 1. A qué honguito entra cada persona: lo define su área (ficha.permisosPorDefecto).
// 2. Qué información puede consultar en Pregúntale: lo compartido, lo de su área
//    y lo que el superadmin abra con los interruptores de "qué se comparte".
// Superadmin y superuser consultan todo. En el espacio personal no hay permisos: todo es de su dueño.

export interface Contexto {
  espacio: Espacio;
  rol: Rol;
  /** Área de la persona que pregunta. */
  area: string;
  /** Fuentes conectadas. Un documento de una fuente sin conectar no existe para el cerebro. */
  conectadas: string[];
  compartir: Record<string, boolean>;
  /** Id de la ficha cuyo borrador ya se aprobó en este recorrido. */
  borradorAprobadoDe?: string;
}

export type Resultado =
  | { tipo: 'respuesta'; respuesta: Respuesta; texto: string; citas: Cita[]; quien?: Persona }
  | { tipo: 'restringida'; respuesta: Respuesta; area: string; texto?: string; citas: Cita[]; quien?: Persona }
  | { tipo: 'sin-fuente'; respuesta: Respuesta; fuentes: string[] }
  | { tipo: 'no-sabe' };

export function veTodo(rol: Rol): boolean {
  return rol === 'superadmin' || rol === 'superuser' || rol === 'duenio';
}

export function puedeVerNivel(nivel: string, ctx: Contexto): boolean {
  if (veTodo(ctx.rol)) return true;
  return nivel === 'compartido' || nivel === ctx.area;
}

export function documento(espacio: Espacio, id: string): Documento | undefined {
  return espacio.documentos.find((d) => d.id === id);
}

export function docVisible(doc: Documento, ctx: Contexto): boolean {
  return puedeVerNivel(doc.nivel, ctx) && ctx.conectadas.includes(doc.fuente);
}

/** Citas cuyos documentos existen para esta persona. */
export function citasVisibles(citas: Cita[], ctx: Contexto): Cita[] {
  return citas.filter((c) => {
    const d = documento(ctx.espacio, c.doc);
    return d ? docVisible(d, ctx) : false;
  });
}

export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!.,;:«»"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Respuestas guionadas: busca por pregunta exacta o por palabras clave. Sin coincidencia, no inventa. */
export function buscar(pregunta: string, espacio: Espacio): Respuesta | undefined {
  const q = normalizar(pregunta);
  if (!q) return undefined;
  let mejor: Respuesta | undefined;
  let puntaje = 0;
  for (const r of espacio.respuestas) {
    let p = normalizar(r.pregunta) === q ? 100 : 0;
    for (const clave of r.claves) if (q.includes(normalizar(clave))) p += 1;
    if (p > puntaje) {
      puntaje = p;
      mejor = r;
    }
  }
  return puntaje > 0 ? mejor : undefined;
}

export function resolver(pregunta: string, ctx: Contexto): Resultado {
  const respuesta = buscar(pregunta, ctx.espacio);
  if (!respuesta) return { tipo: 'no-sabe' };

  if (respuesta.requiere && !respuesta.requiere.some((f) => ctx.conectadas.includes(f))) {
    return { tipo: 'sin-fuente', respuesta, fuentes: respuesta.requiere };
  }

  const quien = personaDe(ctx.espacio, respuesta.dueno);
  const abierta = puedeVerNivel(respuesta.nivel, ctx) || (respuesta.desbloqueo ? ctx.compartir[respuesta.desbloqueo] === true : false);

  if (abierta) {
    const aprobado = respuesta.borradorDe !== undefined && respuesta.borradorDe === ctx.borradorAprobadoDe;
    const texto = aprobado && respuesta.textoTrasAprobar ? respuesta.textoTrasAprobar : respuesta.texto;
    return { tipo: 'respuesta', respuesta, texto, citas: citasVisibles(respuesta.citas, ctx), quien };
  }

  const compartidoActivo = respuesta.compartido && respuesta.compartidoPor ? ctx.compartir[respuesta.compartidoPor] === true : false;
  return {
    tipo: 'restringida',
    respuesta,
    area: respuesta.nivel,
    texto: compartidoActivo ? respuesta.compartido : undefined,
    citas: compartidoActivo ? citasVisibles(respuesta.compartidoCitas ?? [], ctx) : [],
    quien,
  };
}
