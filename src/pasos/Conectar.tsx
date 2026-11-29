import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Dialog, Icon } from '../ds';
import { copy, plantilla } from '../copy';
import { recomendadas } from '../framework/estado';
import { personaDe } from '../framework/registro';
import { veTodo } from '../framework/permisos';
import type { Fuente } from '../framework/types';
import { useApp } from '../ui/contexto';
import { Acciones, Encabezado, Guia } from '../ui/comunes';

const reducido = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Una conexión es de toda la empresa; "lee" y "no lee" dicen qué toma de ella el honguito de esta área. */
function etiquetasAlcance(f: Fuente, honguito: string) {
  return f.tipo === 'ia'
    ? { lee: copy.conectar.iaLee, noLee: copy.conectar.iaNoLee }
    : { lee: plantilla(copy.conectar.lee, { honguito }), noLee: plantilla(copy.conectar.noLee, { honguito }) };
}

function TarjetaFuente({ f, honguito, conectada, etiqueta, alConectar, alDesconectar }: { f: Fuente; honguito: string; conectada: boolean; etiqueta?: string; alConectar: () => void; alDesconectar: () => void }) {
  const alcance = etiquetasAlcance(f, honguito);
  return (
    <li className={['fuente', conectada && 'es-conectada'].filter(Boolean).join(' ')}>
      <div className="fuente__cabeza">
        <span className="fuente__icono">
          <Icon name={f.icono} size={20} />
        </span>
        <div className="fuente__nombre">
          <h3>{f.nombre}</h3>
          <p>{f.detalle}</p>
        </div>
        {conectada ? (
          <Badge tone="success" dot>
            {copy.conectar.conectada}
          </Badge>
        ) : etiqueta ? (
          <Badge>{etiqueta}</Badge>
        ) : null}
      </div>
      <dl className="fuente__alcance">
        <div>
          <dt>
            <Icon name="eye" size={14} /> {alcance.lee}
          </dt>
          <dd>{f.lee}</dd>
        </div>
        <div>
          <dt>
            <Icon name="eye-off" size={14} /> {alcance.noLee}
          </dt>
          <dd>{f.noLee}</dd>
        </div>
      </dl>
      <div className="fuente__accion">
        {conectada ? (
          <Button size="sm" variant="ghost" onClick={alDesconectar} aria-label={`${copy.conectar.desconectar} ${f.nombre}`}>
            {copy.conectar.desconectar}
          </Button>
        ) : (
          <Button size="sm" variant="secondary" icon="plug" onClick={alConectar} aria-label={`${copy.conectar.conectar} ${f.nombre}`}>
            {copy.conectar.conectar}
          </Button>
        )}
      </div>
    </li>
  );
}

function Lectura() {
  const { estado, despachar, d } = useApp();
  const conectadas = d.ficha.fuentes.filter((f) => estado.conectadas.includes(f.id));
  const lineas = conectadas.flatMap((f) => f.lectura);
  const [vistas, setVistas] = useState(estado.lectura === 'lista' ? lineas.length : 0);
  const temporizador = useRef<number | undefined>(undefined);
  const v = { honguito: d.experto.nombre };
  const puedeLeer = estado.conectadas.includes('claude') && conectadas.some((f) => f.tipo === 'fuente');

  useEffect(() => () => window.clearInterval(temporizador.current), []);
  useEffect(() => {
    if (estado.lectura === 'lista') setVistas(lineas.length);
    if (estado.lectura === 'pendiente') setVistas(0);
  }, [estado.lectura, lineas.length]);

  const empezar = () => {
    if (reducido()) {
      setVistas(lineas.length);
      despachar({ tipo: 'lectura', valor: 'lista' });
      return;
    }
    despachar({ tipo: 'lectura', valor: 'leyendo' });
    setVistas(0);
    let n = 0;
    temporizador.current = window.setInterval(() => {
      n += 1;
      setVistas(n);
      if (n >= lineas.length) {
        window.clearInterval(temporizador.current);
        despachar({ tipo: 'lectura', valor: 'lista' });
      }
    }, 520);
  };

  return (
    <section className="lectura" aria-labelledby="lectura-titulo">
      <h2 className="subtitulo" id="lectura-titulo">
        {estado.lectura === 'lista'
          ? plantilla(copy.conectar.listo, v)
          : estado.lectura === 'leyendo'
            ? plantilla(copy.conectar.leyendo, v)
            : copy.conectar.primeraLectura}
      </h2>
      {estado.lectura === 'pendiente' ? (
        <>
          {!puedeLeer ? <p className="lectura__ayuda">{plantilla(copy.conectar.faltaClaude, v)}</p> : null}
          <Button icon="search" disabled={!puedeLeer} onClick={empezar}>
            {plantilla(copy.conectar.empezar, v)}
          </Button>
        </>
      ) : (
        <ol className="lectura__log">
          {lineas.slice(0, vistas).map((l, i) => (
            <li key={l} className={i === vistas - 1 && estado.lectura === 'leyendo' ? 'es-viva' : undefined}>
              <span className="lectura__punto" aria-hidden="true" />
              {l}
            </li>
          ))}
        </ol>
      )}
      <p className="al-visually-hidden" aria-live="polite">
        {estado.lectura === 'lista' ? `${plantilla(copy.conectar.listo, v)} ${d.espacio.busqueda}.` : ''}
      </p>
    </section>
  );
}

function ConectarConPermiso() {
  const { estado, despachar, d, avisar } = useApp();
  const [dialogo, setDialogo] = useState<string[] | null>(null);
  const rec = recomendadas(estado);
  const porEntrevista = new Set((d.ficha.entrevista[d.perfil.id] ?? []).flatMap((p) => (estado.respuestas[p.id] ?? []).flatMap((o) => p.recomienda?.[o] ?? [])));
  const pendientesRec = rec.filter((id) => !estado.conectadas.includes(id));
  const enDialogo = d.ficha.fuentes.filter((f) => dialogo?.includes(f.id));
  const v = { honguito: d.experto.nombre };

  const etiqueta = (f: Fuente) =>
    f.requerida ? copy.conectar.requerida : porEntrevista.has(f.id) ? copy.conectar.recomendada : f.opcional ? copy.conectar.opcional : undefined;

  const confirmar = () => {
    if (!dialogo) return;
    despachar({ tipo: 'conectar', fuentes: dialogo });
    avisar(plantilla(copy.conectar.conectadoToast, { fuente: enDialogo.map((f) => f.nombre).join(', ') }), 'success');
    setDialogo(null);
  };

  return (
    <>
      <Guia h={d.guia}>{plantilla(d.perfil.espacio === 'personal' ? copy.conectar.guiaPersonal : copy.conectar.guia, v)}</Guia>
      <Encabezado titulo={copy.conectar.titulo} bajada={copy.conectar.bajada} />
      {pendientesRec.length > 1 ? (
        <div className="conectar__atajo">
          <Button variant="secondary" icon="plug" onClick={() => setDialogo(pendientesRec)}>
            {copy.conectar.conectarRecomendadas} ({pendientesRec.length})
          </Button>
        </div>
      ) : null}
      <ul className="fuentes">
        {d.ficha.fuentes.map((f) => (
          <TarjetaFuente
            key={f.id}
            f={f}
            honguito={d.experto.nombre}
            conectada={estado.conectadas.includes(f.id)}
            etiqueta={etiqueta(f)}
            alConectar={() => setDialogo([f.id])}
            alDesconectar={() => despachar({ tipo: 'desconectar', fuente: f.id })}
          />
        ))}
      </ul>
      <Lectura />
      <Dialog
        open={dialogo !== null}
        onClose={() => setDialogo(null)}
        closeLabel={copy.docs.cerrar}
        title={enDialogo.length === 1 ? plantilla(copy.conectar.permisoTitulo, { fuente: enDialogo[0].nombre }) : plantilla(copy.conectar.permisoTituloVarias, { n: String(enDialogo.length) })}
        description={copy.conectar.permisoDesc}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogo(null)}>
              {copy.conectar.cancelar}
            </Button>
            <Button icon="check" onClick={confirmar}>
              {copy.conectar.permisoDar}
            </Button>
          </>
        }
      >
        <ul className="permiso">
          {enDialogo.map((f) => (
            <li key={f.id}>
              <p className="permiso__nombre">
                <Icon name={f.icono} size={16} /> {f.nombre}
              </p>
              <p className="permiso__detalle">{f.detalle}</p>
              <p>
                <strong>{etiquetasAlcance(f, d.experto.nombre).lee}:</strong> {f.lee}
              </p>
              <p>
                <strong>{etiquetasAlcance(f, d.experto.nombre).noLee}:</strong> {f.noLee}
              </p>
            </li>
          ))}
        </ul>
      </Dialog>
      <Acciones puede={estado.lectura === 'lista'} ayuda={plantilla(copy.conectar.faltaLeer, v)} />
    </>
  );
}

function AccesoUsuario() {
  const { d } = useApp();
  const v = { jefe: d.jefe.nombre, empresa: d.espacio.nombre };
  const acceso = d.ficha.accesoUsuario;
  return (
    <>
      <Guia h={d.guia}>{plantilla(copy.conectar.guiaUsuario, v)}</Guia>
      <Encabezado titulo={copy.conectar.tituloUsuario} bajada={plantilla(copy.conectar.bajadaUsuario, v)} />
      <div className="acceso">
        <section className="acceso__bloque" aria-labelledby="ves-titulo">
          <h2 className="subtitulo" id="ves-titulo">
            {copy.conectar.ves}
          </h2>
          <ul className="lista-iconos">
            {(acceso?.ve ?? []).map((t) => (
              <li key={t}>
                <Icon name="eye" size={16} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="acceso__bloque acceso__bloque--no" aria-labelledby="no-ves-titulo">
          <h2 className="subtitulo" id="no-ves-titulo">
            {copy.conectar.noVes}
          </h2>
          {veTodo(d.rol) ? (
            <p>Eres superuser: ves toda la información de {d.espacio.nombre}.</p>
          ) : (
            <ul className="lista-iconos">
              {(acceso?.noVe ?? []).map((n) => (
                <li key={n.texto}>
                  <Icon name="lock" size={16} />
                  <span>
                    {n.texto}
                    <span className="lista-iconos__nota"> · {plantilla(copy.queEs.pidele, { quien: personaDe(d.espacio, n.quien)?.nombre ?? n.quien })}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <Acciones />
    </>
  );
}

export function Conectar() {
  const { d } = useApp();
  return d.perfil.id === 'usuario' ? <AccesoUsuario /> : <ConectarConPermiso />;
}
