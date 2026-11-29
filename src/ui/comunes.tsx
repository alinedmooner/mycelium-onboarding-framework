import { useId, type ReactNode } from 'react';
import { Button, Icon } from '../ds';
import { copy, plantilla } from '../copy';
import { ICONO_DOC } from '../icons';
import { pasoActual } from '../framework/estado';
import { documento, type Resultado } from '../framework/permisos';
import type { Cita, Honguito } from '../framework/types';
import { useApp } from './contexto';

export function Avatar({ h, tam = 'md' }: { h: Honguito; tam?: 'sm' | 'md' | 'lg' }) {
  return <img className={`avatar avatar--${tam}`} src={h.imagen} alt="" width={96} height={96} loading="lazy" decoding="async" />;
}

/** El honguito que habla en este paso. */
export function Guia({ h, children }: { h: Honguito; children: ReactNode }) {
  return (
    <div className="guia">
      <Avatar h={h} />
      <div className="guia__burbuja">
        <p className="guia__quien">
          {h.nombre} <span aria-hidden="true">·</span> <span className="guia__area">{h.area}</span>
        </p>
        <p className="guia__texto">{children}</p>
      </div>
    </div>
  );
}

export function Encabezado({ titulo, bajada }: { titulo: string; bajada?: string }) {
  return (
    <header className="encabezado">
      <h1 id="titulo-paso" tabIndex={-1}>
        {titulo}
      </h1>
      {bajada ? <p className="encabezado__bajada">{bajada}</p> : null}
    </header>
  );
}

/** Botones de avance. "Atrás" se ve solo como ícono en celular, pero conserva su nombre accesible. */
export function Acciones({ puede = true, ayuda, etiqueta }: { puede?: boolean; ayuda?: string; etiqueta?: string }) {
  const { estado, despachar } = useApp();
  const idAyuda = useId();
  const paso = pasoActual(estado);
  return (
    <div className="acciones">
      {!puede && ayuda ? (
        <p className="acciones__ayuda" id={idAyuda}>
          {ayuda}
        </p>
      ) : null}
      <div className="acciones__botones">
        {estado.paso > 0 ? (
          <Button className="acciones__atras" variant="ghost" icon="arrow-left" onClick={() => despachar({ tipo: 'anterior' })}>
            {copy.atras}
          </Button>
        ) : (
          <span />
        )}
        <Button
          size="lg"
          icon="arrow-right"
          iconPosition="right"
          disabled={!puede}
          aria-describedby={!puede && ayuda ? idAyuda : undefined}
          onClick={() => despachar({ tipo: 'siguiente' })}
        >
          {etiqueta ?? copy.continuar[paso]}
        </Button>
      </div>
    </div>
  );
}

/** Fuentes de una respuesta: un botón por documento, que abre el documento con las líneas citadas. */
export function Citas({ citas, titulo = copy.resultado.deDonde }: { citas: Cita[]; titulo?: string }) {
  const { d, abrirDoc } = useApp();
  if (!citas.length) return null;
  return (
    <div className="citas">
      <p className="citas__titulo">{titulo}</p>
      <ul className="citas__lista">
        {citas.map((c) => {
          const doc = documento(d.espacio, c.doc);
          if (!doc) return null;
          return (
            <li key={`${c.doc}-${c.lineas.join('-')}`}>
              <button type="button" className="cita" onClick={() => abrirDoc(c)}>
                <Icon name={ICONO_DOC[doc.tipo] ?? 'file-text'} size={16} className="cita__icono" />
                <span className="cita__texto">
                  <span className="cita__titulo">{doc.titulo}</span>
                  {doc.fecha ? <span className="cita__fecha"> · {doc.fecha}</span> : null}
                  <Icon name="arrow-up-right" size={14} className="cita__flecha" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Botón con forma de etiqueta del DS para acciones que no son interruptores (sin aria-pressed). */
export function Chip({ children, onClick, icon }: { children: string; onClick: () => void; icon?: string }) {
  return (
    <button type="button" className="al-tag al-tag--clickable chip" onClick={onClick} title={children}>
      {icon ? <Icon name={icon} size={14} /> : null}
      <span className="al-tag__label">{children}</span>
    </button>
  );
}

function nombreFuentes(ids: string[], fuentes: { id: string; nombre: string }[]): string {
  const nombres = ids.map((id) => fuentes.find((f) => f.id === id)?.nombre.toLowerCase() ?? id);
  if (nombres.length < 2) return nombres.join('');
  return `${nombres.slice(0, -1).join(', ')} o ${nombres[nombres.length - 1]}`;
}

/** Cómo responde el cerebro: con fuente, restringido por permiso, sin la fuente conectada o sin saber. */
export function RespuestaVista({ r, personaId }: { r: Resultado; personaId: string }) {
  const { d } = useApp();
  const area = (id: string) => d.espacio.areas[id] ?? id;
  if (r.tipo === 'no-sabe') {
    return (
      <div className="respuesta respuesta--no-sabe">
        <p>{d.espacio.noSabe}</p>
        <p className="respuesta__nota">{plantilla(copy.pregunta.noSabeBusque, { busqueda: d.espacio.busqueda })}</p>
      </div>
    );
  }
  if (r.tipo === 'sin-fuente') {
    return (
      <div className="respuesta respuesta--sin-fuente">
        <p>
          <Icon name="plug" size={16} /> {plantilla(copy.pregunta.sinFuente, { fuentes: nombreFuentes(r.fuentes, d.ficha.fuentes) })}
        </p>
      </div>
    );
  }
  const quien = r.quien;
  const lineaQuien = quien
    ? quien.id === personaId
      ? copy.pregunta.quienTu
      : plantilla(copy.pregunta.quien, { nombre: quien.nombre, area: area(quien.area) })
    : null;
  if (r.tipo === 'restringida') {
    return (
      <div className="respuesta respuesta--restringida">
        <p className="respuesta__candado">
          <Icon name="lock" size={16} /> {plantilla(copy.pregunta.restringida, { area: area(r.area) })}
        </p>
        {r.texto ? <p>{r.texto}</p> : null}
        <Citas citas={r.citas} />
        {quien ? (
          <p className="respuesta__quien">
            <Icon name="user" size={16} /> {plantilla(copy.pregunta.restringidaPide, { nombre: quien.nombre, area: area(quien.area) })}
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <div className="respuesta">
      <p>{r.texto}</p>
      <Citas citas={r.citas} />
      {lineaQuien ? (
        <p className="respuesta__quien">
          <Icon name="user" size={16} /> {lineaQuien}
        </p>
      ) : null}
    </div>
  );
}
