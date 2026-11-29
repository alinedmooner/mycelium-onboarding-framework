import { createContext, useContext, type Dispatch } from 'react';
import type { Accion, Estado } from '../framework/estado';
import type { Derivado } from '../framework/contexto';
import type { Cita } from '../framework/types';

export interface App {
  estado: Estado;
  despachar: Dispatch<Accion>;
  d: Derivado;
  abrirDoc: (cita: Cita) => void;
  avisar: (titulo: string, tono?: 'success' | 'neutral') => void;
}

export const AppContexto = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(AppContexto);
  if (!app) throw new Error('useApp fuera de AppContexto');
  return app;
}
