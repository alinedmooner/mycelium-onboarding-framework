import type { Espacio, Ficha, Honguito, Perfil, Persona, Rol } from './types';
import type { Contexto } from './permisos';
import type { Estado } from './estado';
import { fichaActual } from './estado';
import { espacios, honguito, jefeDeEmpresa, perfil as buscarPerfil, protagonista } from './registro';

export interface Derivado {
  perfil: Perfil;
  ficha: Ficha;
  espacio: Espacio;
  persona: Persona;
  jefe: Persona;
  guia: Honguito;
  experto: Honguito;
  rol: Rol;
  ctx: Contexto;
}

/** Todo lo que el recorrido necesita saber, calculado desde el estado y la ficha. */
export function derivar(estado: Estado): Derivado {
  const p = buscarPerfil(estado.perfil);
  const f = fichaActual(estado);
  const espacio = espacios[p.espacio];
  const persona = protagonista(p, f);
  const rol: Rol = p.rol === 'usuario' ? estado.roles[persona.id] ?? 'usuario' : p.rol;
  // El usuario normal no conecta nada: el superadmin ya conectó las fuentes de la empresa.
  const conectadas = p.id === 'usuario' ? [...new Set(espacio.documentos.map((d) => d.fuente))] : estado.conectadas;
  return {
    perfil: p,
    ficha: f,
    espacio,
    persona,
    jefe: p.espacio === 'empresa' ? jefeDeEmpresa() : persona,
    guia: honguito(f.guia),
    experto: honguito(f.honguito),
    rol,
    ctx: {
      espacio,
      rol,
      area: persona.area,
      conectadas,
      compartir: estado.compartir,
      borradorAprobadoDe: estado.borrador === 'aprobado' ? f.id : undefined,
    },
  };
}
