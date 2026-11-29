import { useState } from 'react';
import { Badge, Button, Icon, Input, Select, Tag } from '../ds';
import { copy, plantilla } from '../copy';
import { citasVisibles, documento } from '../framework/permisos';
import type { Cita, ItemTablero } from '../framework/types';
import { useApp } from '../ui/contexto';
import { Acciones, Citas, Encabezado, Guia } from '../ui/comunes';
import { ICONO_DOC } from '../icons';

const dinero = (v?: string) => (v && /^\$[\d.]+$/.test(v) ? Number(v.replace(/[$.]/g, '')) : null);
const formato = new Intl.NumberFormat('es-CO');

function Tarjeta({ item, destacado }: { item: ItemTablero; destacado: boolean }) {
  const { d, abrirDoc } = useApp();
  const doc = item.cita ? documento(d.espacio, item.cita.doc) : undefined;
  return (
    <li className={['tarjeta', destacado && 'es-destacada'].filter(Boolean).join(' ')}>
      <p className="tarjeta__nombre">{item.nombre}</p>
      <p className="tarjeta__detalle">{item.detalle}</p>
      {item.valor ? <p className="tarjeta__valor">{item.valor}</p> : null}
      {item.cita && doc ? (
        <button type="button" className="tarjeta__fuente" onClick={() => abrirDoc(item.cita as Cita)}>
          <Icon name={ICONO_DOC[doc.tipo] ?? 'file-text'} size={14} />
          <span>{item.ultimo}</span>
          <span className="al-visually-hidden">: abrir {doc.titulo}</span>
        </button>
      ) : (
        <p className="tarjeta__detalle">{item.ultimo}</p>
      )}
    </li>
  );
}

function Hallazgo({ item }: { item?: ItemTablero }) {
  const { estado, despachar, d } = useApp();
  const h = d.ficha.primerDia.hallazgo;
  const v = { honguito: d.experto.nombre, columna: estado.hallazgoColumna ?? '' };
  if (estado.hallazgoDescartado) {
    return (
      <p className="estado-mensaje" role="status">
        <Icon name="check" size={16} /> {plantilla(copy.resultado.descartadoHallazgo, v)}
      </p>
    );
  }
  const corregida = item && estado.hallazgoColumna && estado.hallazgoColumna !== item.columna;
  return (
    <section className="hallazgo" aria-labelledby="hallazgo-titulo">
      <p className="hallazgo__etiqueta">
        <span className="hallazgo__senal" aria-hidden="true" />
        {h.titulo}
      </p>
      <h2 className="hallazgo__titulo" id="hallazgo-titulo">
        {item ? item.nombre : h.encabezado ?? h.titulo}
        {item?.valor ? <span className="hallazgo__valor"> · {item.valor}</span> : null}
      </h2>
      <p className="hallazgo__texto">{h.texto}</p>
      {h.pregunta ? <p className="hallazgo__pregunta">{h.pregunta}</p> : null}
      <Citas citas={citasVisibles(h.citas, d.ctx)} />
      {item && h.opcionesColumna ? (
        <div className="hallazgo__corregir">
          <Select
            size="sm"
            label={copy.resultado.hallazgoItem}
            value={estado.hallazgoColumna ?? item.columna}
            options={h.opcionesColumna.map((c) => ({ value: c, label: c }))}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => despachar({ tipo: 'hallazgo-columna', columna: e.target.value })}
          />
          <Button size="sm" variant="ghost" icon="x" onClick={() => despachar({ tipo: 'hallazgo-descartar' })}>
            {copy.resultado.noEs}
          </Button>
        </div>
      ) : null}
      {corregida ? (
        <p className="estado-mensaje" role="status">
          <Icon name="check" size={16} /> {plantilla(copy.resultado.corregidoColumna, v)}
        </p>
      ) : null}
    </section>
  );
}

function Borrador() {
  const { estado, despachar, d, avisar } = useApp();
  const b = d.ficha.primerDia.borrador;
  const original = plantilla(b.cuerpo, { nombre: d.persona.nombre });
  const cuerpo = estado.cuerpo ?? original;
  const [texto, setTexto] = useState(cuerpo);
  const v = { honguito: d.experto.nombre };

  const aprobar = () => {
    despachar({ tipo: 'borrador', valor: 'aprobado' });
    // El aviso usa la primera oración del mensaje de la ficha: "Truffle lo envió desde ventas@andina.co."
    avisar(`${b.aprobado.split('. ')[0].replace(/\.$/, '')}.`, 'success');
  };

  return (
    <section className="borrador" aria-labelledby="borrador-titulo">
      <p className="al-eyebrow">
        {d.experto.nombre} · {b.para ? 'correo' : 'diario'} · espera tu sí
      </p>
      <h2 className="borrador__titulo" id="borrador-titulo">
        {b.titulo}
      </h2>
      {b.para ? (
        <dl className="borrador__meta">
          <div>
            <dt>{copy.resultado.para}</dt>
            <dd>{b.para}</dd>
          </div>
          <div>
            <dt>{copy.resultado.asunto}</dt>
            <dd>{b.asunto}</dd>
          </div>
        </dl>
      ) : null}
      {estado.borrador === 'editando' ? (
        <>
          <p className="borrador__nota">{plantilla(copy.resultado.editando, v)}</p>
          <Input multiline rows={10} label="Texto" value={texto} onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setTexto(e.target.value)} />
        </>
      ) : (
        <div className="borrador__cuerpo">
          {cuerpo.split('\n\n').map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}
      {b.etiquetas ? (
        <div className="al-cluster">
          {b.etiquetas.map((t) => (
            <Tag key={t} size="sm">
              {t}
            </Tag>
          ))}
        </div>
      ) : null}
      <Citas citas={citasVisibles(b.citas, d.ctx)} />

      {estado.borrador === 'pendiente' ? (
        <div className="borrador__acciones">
          <Button icon="send" onClick={aprobar}>
            {b.aprobar}
          </Button>
          <Button
            variant="secondary"
            icon="pencil"
            onClick={() => {
              setTexto(cuerpo);
              despachar({ tipo: 'borrador', valor: 'editando' });
            }}
          >
            {copy.resultado.corregir}
          </Button>
          <Button variant="ghost" icon="trash-2" onClick={() => despachar({ tipo: 'borrador', valor: 'descartado' })}>
            {copy.resultado.descartar}
          </Button>
        </div>
      ) : null}
      {estado.borrador === 'editando' ? (
        <div className="borrador__acciones">
          <Button icon="check" onClick={() => despachar({ tipo: 'borrador', valor: 'pendiente', cuerpo: texto })}>
            {copy.resultado.guardar}
          </Button>
          <Button variant="ghost" onClick={() => despachar({ tipo: 'borrador', valor: 'pendiente' })}>
            {copy.conectar.cancelar}
          </Button>
        </div>
      ) : null}
      {estado.borrador === 'aprobado' ? (
        <div className="estado-mensaje estado-mensaje--ok" role="status">
          <Badge tone="success" dot>
            Aprobado
          </Badge>
          <p>{b.aprobado}</p>
          <p className="estado-mensaje__demo">{copy.resultado.demo}</p>
        </div>
      ) : null}
      {estado.borrador === 'descartado' ? (
        <div className="estado-mensaje" role="status">
          <p>{b.descartado}</p>
          <Button size="sm" variant="ghost" icon="rotate-ccw" onClick={() => despachar({ tipo: 'borrador', valor: 'pendiente' })}>
            Deshacer
          </Button>
        </div>
      ) : null}
    </section>
  );
}

export function PrimerResultado() {
  const { estado, despachar, d } = useApp();
  const pd = d.ficha.primerDia;
  const h = pd.hallazgo;
  const visibles = (c?: Cita) => !c || citasVisibles([c], d.ctx).length === 1;
  const items = pd.tablero.items
    .filter((i) => visibles(i.cita))
    .filter((i) => !(estado.hallazgoDescartado && i.id === h.itemId))
    .map((i) => (i.id === h.itemId && estado.hallazgoColumna ? { ...i, columna: estado.hallazgoColumna } : i));
  const item = items.find((i) => i.id === h.itemId);

  // Si falta una fuente que el hallazgo o el borrador necesitan, se dice cuál en vez de mostrar algo a medias.
  const necesarias = [...h.citas, ...pd.borrador.citas];
  const faltan = [...new Set(necesarias.map((c) => documento(d.espacio, c.doc)?.fuente).filter((f): f is string => !!f && !d.ctx.conectadas.includes(f)))];
  const nombres = faltan.map((id) => d.ficha.fuentes.find((f) => f.id === id)?.nombre.toLowerCase() ?? id).join(' y ');

  const montos = items.map((i) => dinero(i.valor));
  const total = montos.every((m) => m !== null) ? montos.reduce<number>((a, m) => a + (m ?? 0), 0) : null;
  const columnas = [...pd.tablero.columnas, ...(h.opcionesColumna ?? []).filter((c) => !pd.tablero.columnas.includes(c) && items.some((i) => i.columna === c))];

  return (
    <>
      <Guia h={d.experto}>{pd.intro}</Guia>
      <Encabezado titulo={pd.titulo} />
      <p className="resultado__resumen">
        <strong>
          {items.length} {pd.tablero.unidad}
        </strong>
        {total !== null ? ` · $${formato.format(total)}` : ''}
      </p>

      {faltan.length ? (
        <div className="estado-mensaje estado-mensaje--aviso" role="status">
          <p>
            <Icon name="plug" size={16} /> {plantilla(copy.resultado.sinFuentes, { honguito: d.experto.nombre, fuentes: nombres })}
          </p>
          <Button size="sm" variant="secondary" icon="arrow-left" onClick={() => despachar({ tipo: 'ir', paso: estado.paso - 1 })}>
            {copy.resultado.volverConectar}
          </Button>
        </div>
      ) : (
        <div className="resultado__principal">
          <Hallazgo item={item} />
          <Borrador />
        </div>
      )}

      <section className="tablero-seccion" aria-labelledby="tablero-titulo">
        <h2 className="subtitulo" id="tablero-titulo">
          {pd.tablero.titulo}
        </h2>
        <div className="tablero" style={{ '--columnas': columnas.length } as React.CSSProperties}>
          {columnas.map((col) => {
            const enCol = items.filter((i) => i.columna === col);
            return (
              <section className="tablero__col" key={col} aria-label={`${col}: ${enCol.length}`}>
                <h3 className="tablero__titulo">
                  {col} <span className="tablero__n">{enCol.length}</span>
                </h3>
                {enCol.length ? (
                  <ul className="tablero__items">
                    {enCol.map((i) => (
                      <Tarjeta key={i.id} item={i} destacado={i.id === h.itemId} />
                    ))}
                  </ul>
                ) : (
                  <p className="tablero__vacio">{copy.resultado.vacioColumna}</p>
                )}
              </section>
            );
          })}
        </div>
      </section>
      <Acciones />
    </>
  );
}
