import { Icon } from '../ds';
import { copy } from '../copy';
import { pasosDe, type Estado } from '../framework/estado';
import type { Derivado } from '../framework/contexto';
import { useApp } from './contexto';

export interface Grupo {
  etiqueta: string;
  valores: string[];
}

/** Lo que la persona le dio al cerebro, a la vista: cada respuesta y cada conexión dejan algo. */
export function gruposCerebro(estado: Estado, d: Derivado): Grupo[] {
  const grupos: Grupo[] = [];
  for (const p of d.ficha.entrevista[d.perfil.id] ?? []) {
    const valores = estado.respuestas[p.id] ?? [];
    if (valores.length) grupos.push({ etiqueta: p.guardaComo, valores });
  }
  if (d.perfil.id === 'usuario') {
    grupos.push({ etiqueta: `Conectado por ${d.jefe.nombre}`, valores: d.ficha.fuentes.filter((f) => f.tipo === 'fuente').map((f) => f.nombre) });
  } else if (estado.conectadas.length) {
    grupos.push({ etiqueta: copy.cerebro.fuentes, valores: d.ficha.fuentes.filter((f) => estado.conectadas.includes(f.id)).map((f) => f.nombre) });
  }
  if (estado.lectura === 'lista' || d.perfil.id === 'usuario') grupos.push({ etiqueta: copy.cerebro.leido, valores: [d.espacio.busqueda] });
  const pasos = pasosDe(estado);
  if (estado.alcanzado > pasos.indexOf('primer-resultado') || (pasos[estado.paso] === 'primer-resultado' && estado.lectura === 'lista')) {
    const t = d.ficha.primerDia.tablero;
    const valores = [`${t.items.length} ${t.unidad}`];
    if (estado.borrador === 'aprobado') valores.push(`${d.ficha.primerDia.borrador.titulo}: aprobado`);
    if (estado.borrador === 'descartado') valores.push(`${d.ficha.primerDia.borrador.titulo}: descartado`);
    grupos.push({ etiqueta: t.titulo, valores });
  }
  if (estado.chat.length) grupos.push({ etiqueta: copy.cerebro.preguntas, valores: estado.chat.map((m) => m.pregunta) });
  return grupos;
}

export function Cerebro() {
  const { estado, d } = useApp();
  const grupos = gruposCerebro(estado, d);
  return (
    <aside className="cerebro" aria-labelledby="cerebro-titulo">
      <h2 className="cerebro__titulo" id="cerebro-titulo">
        <Icon name="inbox" size={18} /> {copy.cerebro.titulo}
      </h2>
      {grupos.length === 0 ? (
        <p className="cerebro__vacio">{copy.cerebro.vacio}</p>
      ) : (
        <dl className="cerebro__lista">
          {grupos.map((g) => (
            <div className="cerebro__grupo" key={g.etiqueta}>
              <dt>{g.etiqueta}</dt>
              {g.valores.map((v) => (
                <dd key={v}>{v}</dd>
              ))}
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
