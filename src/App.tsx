import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ComponentType } from 'react';
import { Dialog, Toast, ToastRegion } from './ds';
import { copy } from './copy';
import { aUrl, desdeUrl, pasoActual, reducir } from './framework/estado';
import { derivar } from './framework/contexto';
import { documento } from './framework/permisos';
import type { Cita, PasoId } from './framework/types';
import { AppContexto, useApp, type App as AppValor } from './ui/contexto';
import { Demo } from './ui/Demo';
import { Pasos } from './ui/Pasos';
import { Cerebro } from './ui/Cerebro';
import { QueEs } from './pasos/QueEs';
import { Entrevista } from './pasos/Entrevista';
import { Conectar } from './pasos/Conectar';
import { PrimerResultado } from './pasos/PrimerResultado';
import { Pregunta } from './pasos/Pregunta';
import { Equipo } from './pasos/Equipo';
import { Final } from './pasos/Final';

const VISTAS: Record<PasoId, ComponentType> = {
  'que-es': QueEs,
  entrevista: Entrevista,
  conectar: Conectar,
  'primer-resultado': PrimerResultado,
  pregunta: Pregunta,
  equipo: Equipo,
};

interface Aviso {
  id: number;
  titulo: string;
  tono: 'success' | 'neutral';
}

/** Visor de la fuente citada: el documento de ejemplo con las líneas citadas marcadas. */
function Documento({ cita, alCerrar }: { cita: Cita | null; alCerrar: () => void }) {
  const { d } = useApp();
  const doc = cita ? documento(d.espacio, cita.doc) : undefined;
  useEffect(() => {
    if (!doc) return;
    const t = window.setTimeout(() => document.querySelector('.documento__linea--citada')?.scrollIntoView({ block: 'nearest' }), 60);
    return () => window.clearTimeout(t);
  }, [doc]);
  return (
    <Dialog
      open={!!doc}
      onClose={alCerrar}
      size="lg"
      closeLabel={copy.docs.cerrar}
      title={doc?.titulo}
      description={doc ? [doc.ubicacion, doc.fecha].filter(Boolean).join(' · ') : undefined}
    >
      {doc && cita ? (
        <>
          <ol className="documento">
            {doc.lineas.map((l) => {
              const citada = cita.lineas.includes(l.id);
              return (
                <li key={l.id} className={citada ? 'documento__linea documento__linea--citada' : 'documento__linea'}>
                  {citada ? <mark>{l.texto}</mark> : l.texto}
                  {citada ? <span className="al-visually-hidden"> (línea citada)</span> : null}
                </li>
              );
            })}
          </ol>
          <p className="documento__nota">{copy.docs.ejemplo}</p>
        </>
      ) : null}
    </Dialog>
  );
}

export function App() {
  const [estado, despachar] = useReducer(reducir, undefined, () => desdeUrl(window.location.search));
  const d = useMemo(() => derivar(estado), [estado]);
  const [cita, setCita] = useState<Cita | null>(null);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const siguienteAviso = useRef(1);

  const abrirDoc = useCallback((c: Cita) => setCita(c), []);
  const avisar = useCallback((titulo: string, tono: Aviso['tono'] = 'neutral') => {
    const id = siguienteAviso.current++;
    setAvisos((a) => [...a.slice(-2), { id, titulo, tono }]);
  }, []);
  const valor: AppValor = useMemo(() => ({ estado, despachar, d, abrirDoc, avisar }), [estado, d, abrirDoc, avisar]);

  // URL compartible: ?perfil=&area=&paso=
  useEffect(() => {
    const url = aUrl(estado);
    if (url !== window.location.search) window.history.replaceState(null, '', url);
  }, [estado]);

  // Empresa en modo oscuro, espacio personal en claro, como en las pantallas de Mycelium.
  useEffect(() => {
    const raiz = document.documentElement;
    if (d.perfil.tema === 'dark') raiz.dataset.theme = 'dark';
    else delete raiz.dataset.theme;
    const fondo = getComputedStyle(raiz).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fondo);
  }, [d.perfil.tema]);

  // Al cambiar de paso: arriba y foco en el título, para teclado y lector de pantalla.
  // Se compara con la vista anterior (no con una bandera) para no robar el foco en la primera carga.
  const vista = `${estado.perfil}-${estado.area}-${estado.paso}-${estado.terminado}`;
  const vistaAnterior = useRef(vista);
  useEffect(() => {
    if (vistaAnterior.current === vista) return;
    vistaAnterior.current = vista;
    window.scrollTo(0, 0);
    document.getElementById('titulo-paso')?.focus({ preventScroll: true });
  }, [vista]);

  const Vista = estado.terminado ? Final : VISTAS[pasoActual(estado)];

  return (
    <AppContexto.Provider value={valor}>
      <a className="al-skip" href="#contenido">
        {copy.saltar}
      </a>
      <Demo />
      <div className="producto">
        <header className="producto__barra">
          <div className="producto__barra-dentro">
            <div className="producto__marca">
              <p className="producto__nombre">Mycelium</p>
              <p className="producto__espacio">
                {d.espacio.nombre}
                {d.perfil.espacio === 'empresa' ? ` · ${d.persona.nombre}, ${d.persona.rol.toLowerCase()}` : ''}
              </p>
            </div>
            <Pasos />
          </div>
        </header>
        <div className="producto__cuerpo">
          <main id="contenido" className="paso" tabIndex={-1} key={vista}>
            <Vista />
          </main>
          {!estado.terminado ? <Cerebro /> : null}
        </div>
      </div>
      <ToastRegion position="bottom-center">
        {avisos.map((a) => (
          <Toast
            key={a.id}
            title={a.titulo}
            tone={a.tono}
            duration={4000}
            dismissLabel={copy.avisos.cerrar}
            onDismiss={() => setAvisos((x) => x.filter((y) => y.id !== a.id))}
          />
        ))}
      </ToastRegion>
      <Documento cita={cita} alCerrar={() => setCita(null)} />
    </AppContexto.Provider>
  );
}
