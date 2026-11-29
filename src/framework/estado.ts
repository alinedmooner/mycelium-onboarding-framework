import type { Ficha, PasoId, PerfilId, Rol } from './types';
import { compartirPorDefecto, ficha as buscarFicha, fichasPara, perfil as buscarPerfil } from './registro';

export type EstadoBorrador = 'pendiente' | 'editando' | 'aprobado' | 'descartado';

export interface Estado {
  perfil: PerfilId;
  area: string;
  /** Índice del paso actual dentro de perfil.pasos. */
  paso: number;
  /** Paso más avanzado al que ya se llegó: se puede volver a cualquiera anterior. */
  alcanzado: number;
  respuestas: Record<string, string[]>;
  extras: Record<string, string[]>;
  conectadas: string[];
  lectura: 'pendiente' | 'leyendo' | 'lista';
  hallazgoColumna?: string;
  hallazgoDescartado: boolean;
  borrador: EstadoBorrador;
  cuerpo?: string;
  chat: { id: number; pregunta: string }[];
  /** Decisiones de empresa: sobreviven al cambio de perfil para ver su efecto. */
  roles: Record<string, Rol>;
  compartir: Record<string, boolean>;
  invitaciones: boolean;
  terminado: boolean;
}

export type Accion =
  | { tipo: 'perfil'; perfil: PerfilId; area?: string }
  | { tipo: 'area'; area: string }
  | { tipo: 'ir'; paso: number }
  | { tipo: 'siguiente' }
  | { tipo: 'anterior' }
  | { tipo: 'responder'; pregunta: string; opcion: string; multiple: boolean }
  | { tipo: 'agregar-opcion'; pregunta: string; texto: string }
  | { tipo: 'conectar'; fuentes: string[] }
  | { tipo: 'desconectar'; fuente: string }
  | { tipo: 'lectura'; valor: Estado['lectura'] }
  | { tipo: 'hallazgo-columna'; columna: string }
  | { tipo: 'hallazgo-descartar' }
  | { tipo: 'borrador'; valor: EstadoBorrador; cuerpo?: string }
  | { tipo: 'preguntar'; texto: string }
  | { tipo: 'rol'; persona: string; rol: Rol }
  | { tipo: 'compartir'; id: string; valor: boolean }
  | { tipo: 'invitar' }
  | { tipo: 'terminar' }
  | { tipo: 'reiniciar' };

export function fichaActual(estado: Estado): Ficha {
  const f = buscarFicha(estado.area) ?? fichasPara(estado.perfil)[0];
  if (!f) throw new Error(`No hay fichas para el perfil ${estado.perfil}`);
  return f;
}

export function pasosDe(estado: Estado): PasoId[] {
  return buscarPerfil(estado.perfil).pasos;
}

export function pasoActual(estado: Estado): PasoId {
  return pasosDe(estado)[estado.paso];
}

function progresoVacio(): Pick<Estado, 'paso' | 'alcanzado' | 'respuestas' | 'extras' | 'conectadas' | 'lectura' | 'hallazgoColumna' | 'hallazgoDescartado' | 'borrador' | 'cuerpo' | 'chat' | 'invitaciones' | 'terminado'> {
  return {
    paso: 0,
    alcanzado: 0,
    respuestas: {},
    extras: {},
    conectadas: [],
    lectura: 'pendiente',
    hallazgoColumna: undefined,
    hallazgoDescartado: false,
    borrador: 'pendiente',
    cuerpo: undefined,
    chat: [],
    invitaciones: false,
    terminado: false,
  };
}

export function areaValida(perfil: PerfilId, area?: string): string {
  const disponibles = fichasPara(perfil);
  return disponibles.find((f) => f.id === area)?.id ?? disponibles[0]?.id ?? '';
}

export function estadoInicial(perfil: PerfilId = 'jefe', area?: string, paso = 0): Estado {
  const base: Estado = {
    perfil,
    area: areaValida(perfil, area),
    ...progresoVacio(),
    roles: {},
    compartir: compartirPorDefecto(),
  };
  return paso > 0 ? completarHasta(base, paso) : base;
}

/** Fuentes recomendadas por la ficha y por las respuestas de la entrevista. */
export function recomendadas(estado: Estado): string[] {
  const f = fichaActual(estado);
  const ids = new Set<string>();
  for (const fu of f.fuentes) if (fu.requerida || fu.recomendada) ids.add(fu.id);
  for (const p of f.entrevista[estado.perfil] ?? []) {
    for (const opcion of estado.respuestas[p.id] ?? []) for (const id of p.recomienda?.[opcion] ?? []) ids.add(id);
  }
  return [...ids];
}

/** Al saltar a un paso más adelante (selector de demostración o enlace), llena lo anterior con valores de ejemplo. */
function completarHasta(estado: Estado, paso: number): Estado {
  const f = fichaActual(estado);
  const pasos = pasosDe(estado);
  const destino = Math.max(0, Math.min(paso, pasos.length - 1));
  let s: Estado = { ...estado, paso: destino, alcanzado: Math.max(estado.alcanzado, destino) };
  const pasa = (id: PasoId) => pasos.indexOf(id) > -1 && pasos.indexOf(id) < destino;

  if (pasa('entrevista')) {
    const respuestas = { ...s.respuestas };
    for (const p of f.entrevista[s.perfil] ?? []) {
      if (!respuestas[p.id]?.length) respuestas[p.id] = p.multiple ? p.opciones.slice(0, 2) : [p.opciones[0]];
    }
    s = { ...s, respuestas };
  }
  if (pasa('conectar')) {
    if (s.perfil !== 'usuario') {
      const ids = new Set([...s.conectadas, ...recomendadas(s), ...f.fuentes.filter((x) => !x.opcional).map((x) => x.id)]);
      s = { ...s, conectadas: [...ids] };
    }
    s = { ...s, lectura: 'lista' };
  }
  return s;
}

function alternar(lista: string[] = [], valor: string, multiple: boolean): string[] {
  if (!multiple) return [valor];
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

let siguienteId = 1;

export function reducir(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'perfil': {
      const area = areaValida(accion.perfil, accion.area ?? estado.area);
      return { ...estado, perfil: accion.perfil, area, ...progresoVacio() };
    }
    case 'area':
      return { ...estado, area: areaValida(estado.perfil, accion.area), ...progresoVacio() };
    case 'ir':
      if (accion.paso <= estado.alcanzado) return { ...estado, paso: accion.paso };
      return completarHasta(estado, accion.paso);
    case 'siguiente': {
      const total = pasosDe(estado).length;
      if (estado.paso >= total - 1) return { ...estado, terminado: true };
      const paso = estado.paso + 1;
      return { ...estado, paso, alcanzado: Math.max(estado.alcanzado, paso) };
    }
    case 'anterior':
      return { ...estado, paso: Math.max(0, estado.paso - 1), terminado: false };
    case 'responder':
      return { ...estado, respuestas: { ...estado.respuestas, [accion.pregunta]: alternar(estado.respuestas[accion.pregunta], accion.opcion, accion.multiple) } };
    case 'agregar-opcion': {
      const texto = accion.texto.trim();
      if (!texto) return estado;
      const extras = estado.extras[accion.pregunta] ?? [];
      const seleccion = estado.respuestas[accion.pregunta] ?? [];
      return {
        ...estado,
        extras: { ...estado.extras, [accion.pregunta]: extras.includes(texto) ? extras : [...extras, texto] },
        respuestas: { ...estado.respuestas, [accion.pregunta]: seleccion.includes(texto) ? seleccion : [...seleccion, texto] },
      };
    }
    case 'conectar': {
      const conectadas = [...new Set([...estado.conectadas, ...accion.fuentes])];
      // Una fuente nueva todavía no se ha leído: la lectura vuelve a empezar.
      const nueva = conectadas.length !== estado.conectadas.length;
      return { ...estado, conectadas, lectura: nueva && estado.lectura === 'lista' ? 'pendiente' : estado.lectura };
    }
    case 'desconectar':
      return { ...estado, conectadas: estado.conectadas.filter((f) => f !== accion.fuente), lectura: 'pendiente' };
    case 'lectura':
      return { ...estado, lectura: accion.valor };
    case 'hallazgo-columna':
      return { ...estado, hallazgoColumna: accion.columna };
    case 'hallazgo-descartar':
      return { ...estado, hallazgoDescartado: true };
    case 'borrador':
      return { ...estado, borrador: accion.valor, cuerpo: accion.cuerpo ?? estado.cuerpo };
    case 'preguntar': {
      const texto = accion.texto.trim();
      if (!texto) return estado;
      return { ...estado, chat: [...estado.chat, { id: siguienteId++, pregunta: texto }] };
    }
    case 'rol':
      return { ...estado, roles: { ...estado.roles, [accion.persona]: accion.rol } };
    case 'compartir':
      return { ...estado, compartir: { ...estado.compartir, [accion.id]: accion.valor } };
    case 'invitar':
      return { ...estado, invitaciones: true };
    case 'terminar':
      return { ...estado, terminado: true };
    case 'reiniciar':
      return estadoInicial(estado.perfil, estado.area);
  }
}

/** Estado → URL (?perfil=&area=&paso=) para compartir o capturar un paso exacto. */
export function aUrl(estado: Estado): string {
  const params = new URLSearchParams({ perfil: estado.perfil, area: estado.area, paso: String(estado.paso + 1) });
  return `?${params.toString()}`;
}

export function desdeUrl(search: string): Estado {
  const params = new URLSearchParams(search);
  const p = params.get('perfil');
  const perfil: PerfilId = p === 'usuario' || p === 'individual' ? p : 'jefe';
  const paso = Math.max(0, (Number(params.get('paso')) || 1) - 1);
  return estadoInicial(perfil, params.get('area') ?? undefined, paso);
}
