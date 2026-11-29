import { Icon } from '../ds';
import { copy, plantilla } from '../copy';
import { pasosDe } from '../framework/estado';
import { useApp } from './contexto';

/** Indicador de progreso: cinco puntos, más el paso extra del jefe. No es un checklist: solo dice dónde vas. */
export function Pasos() {
  const { estado, despachar } = useApp();
  const pasos = pasosDe(estado);
  const actual = pasos[estado.paso];
  const texto =
    actual === 'equipo'
      ? copy.pasoExtra
      : `${plantilla(copy.pasoDe, { n: String(estado.paso + 1), total: '5' })} · ${copy.pasos[actual]}`;
  return (
    <nav className="pasos" aria-label={copy.progreso}>
      <ol className="pasos__lista">
        {pasos.map((id, i) => {
          const hecho = estado.terminado || i < estado.paso;
          const esActual = !estado.terminado && i === estado.paso;
          const navegable = !esActual && i <= estado.alcanzado;
          const etiqueta = `${id === 'equipo' ? 'Extra' : i + 1}. ${copy.pasos[id]}`;
          const contenido = (
            <>
              <span className="pasos__punto" aria-hidden="true">
                {hecho ? <Icon name="check" size={12} strokeWidth={2} /> : null}
              </span>
              <span className="pasos__etiqueta">{etiqueta}</span>
              {hecho ? <span className="al-visually-hidden"> (hecho)</span> : null}
            </>
          );
          return (
            <li key={id} className={['pasos__item', hecho && 'es-hecho', esActual && 'es-actual', id === 'equipo' && 'es-extra'].filter(Boolean).join(' ')}>
              {navegable ? (
                <button type="button" className="pasos__boton" onClick={() => despachar({ tipo: 'ir', paso: i })}>
                  {contenido}
                </button>
              ) : (
                <span className="pasos__boton" aria-current={esActual ? 'step' : undefined}>
                  {contenido}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!estado.terminado ? (
        <p className="pasos__texto" aria-hidden="true">
          {texto}
        </p>
      ) : null}
    </nav>
  );
}
