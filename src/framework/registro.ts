import type { Espacio, EspacioId, Ficha, Honguito, Perfil, PerfilId, Persona } from './types';
import empresa from '../data/empresa.json';
import personal from '../data/personal.json';
import honguitosData from '../data/honguitos.json';
import perfilesData from '../data/perfiles.json';

// Cada archivo de src/fichas/ es un área. Agregar un área es agregar un archivo: este código no cambia.
const modulos = import.meta.glob<Ficha>('../fichas/*.json', { eager: true, import: 'default' });

const ORDEN = ['ventas', 'finanzas', 'personal'];
export const fichas: Ficha[] = Object.values(modulos).sort((a, b) => {
  const ia = ORDEN.indexOf(a.id);
  const ib = ORDEN.indexOf(b.id);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.nombre.localeCompare(b.nombre);
});

export const espacios: Record<EspacioId, Espacio> = {
  empresa: empresa as Espacio,
  personal: personal as Espacio,
};

export const honguitos = honguitosData as Honguito[];
export const perfiles = perfilesData as Perfil[];

export function fichasPara(perfil: PerfilId): Ficha[] {
  return fichas.filter((f) => f.perfiles.includes(perfil));
}

export function ficha(id: string): Ficha | undefined {
  return fichas.find((f) => f.id === id);
}

export function perfil(id: PerfilId): Perfil {
  const p = perfiles.find((x) => x.id === id);
  if (!p) throw new Error(`Perfil desconocido: ${id}`);
  return p;
}

export function honguito(id: string): Honguito {
  const h = honguitos.find((x) => x.id === id);
  if (!h) throw new Error(`Honguito desconocido: ${id}`);
  return h;
}

export function personaDe(espacio: Espacio, id: string | undefined): Persona | undefined {
  return espacio.personas.find((p) => p.id === id);
}

/** Persona que hace el onboarding con este perfil y esta ficha. */
export function protagonista(p: Perfil, f: Ficha): Persona {
  const espacio = espacios[p.espacio];
  const id = p.persona || f.personaUsuario;
  const persona = personaDe(espacio, id);
  if (!persona) throw new Error(`La ficha ${f.id} no define una persona para el perfil ${p.id}`);
  return persona;
}

/** Superadmin de la empresa: quien invita. */
export function jefeDeEmpresa(): Persona {
  const id = perfil('jefe').persona;
  const persona = personaDe(espacios.empresa, id);
  if (!persona) throw new Error('La empresa no tiene superadmin');
  return persona;
}

/** Interruptores de "qué se comparte" de todas las fichas de empresa, con su valor por defecto. */
export function compartirPorDefecto(): Record<string, boolean> {
  const valores: Record<string, boolean> = {};
  for (const f of fichas) for (const c of f.compartir) valores[c.id] = c.porDefecto;
  return valores;
}
