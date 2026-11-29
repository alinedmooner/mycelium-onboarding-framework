import { Icon } from '../ds';
import { copy, plantilla } from '../copy';
import { personaDe } from '../framework/registro';
import { veTodo } from '../framework/permisos';
import { useApp } from '../ui/contexto';
import { Acciones, Encabezado, Guia } from '../ui/comunes';

export function QueEs() {
  const { d } = useApp();
  const { perfil, ficha, espacio, persona, jefe, guia, experto } = d;
  const v = { nombre: persona.nombre, jefe: jefe.nombre, empresa: espacio.nombre, area: ficha.nombre, honguito: experto.nombre, rol: jefe.rol };
  const esUsuario = perfil.id === 'usuario';
  const esPersonal = perfil.espacio === 'personal';

  const titulo = esUsuario ? plantilla(copy.queEs.tituloUsuario, v) : esPersonal ? copy.queEs.tituloPersonal : copy.queEs.tituloEmpresa;
  const textoGuia = plantilla(esUsuario ? copy.queEs.guiaUsuario : esPersonal ? copy.queEs.guiaPersonal : copy.queEs.guiaJefe, v);
  const bajada = esPersonal ? copy.queEs.bajadaPersonal : plantilla(copy.queEs.bajadaEmpresa, v);
  const puntos = esPersonal ? copy.queEs.puntosPersonal : copy.queEs.puntosEmpresa;

  return (
    <>
      <Guia h={guia}>{textoGuia}</Guia>
      <Encabezado titulo={titulo} bajada={bajada} />

      {esUsuario ? (
        <section className="invitacion-recibida" aria-labelledby="inv-titulo">
          <p className="al-eyebrow" id="inv-titulo">
            {plantilla(copy.queEs.invitacion, v)}
          </p>
          <p className="invitacion-recibida__acceso">{plantilla(copy.queEs.tuAcceso, v)}</p>
          {!veTodo(d.rol) && ficha.accesoUsuario ? (
            <>
              <h2 className="subtitulo">{copy.queEs.noVes}</h2>
              <ul className="lista-iconos">
                {ficha.accesoUsuario.noVe.map((n) => (
                  <li key={n.texto}>
                    <Icon name="lock" size={16} />
                    <span>
                      {n.texto}
                      <span className="lista-iconos__nota"> · {plantilla(copy.queEs.pidele, { quien: personaDe(espacio, n.quien)?.nombre ?? n.quien })}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}

      <ul className="puntos">
        {puntos.map((p) => (
          <li className="punto" key={p.titulo}>
            <span className="punto__icono">
              <Icon name={p.icono} size={20} />
            </span>
            <div>
              <h2 className="punto__titulo">{p.titulo}</h2>
              <p className="punto__texto">{p.texto}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="honguito-ficha" aria-labelledby="honguito-titulo">
        <img className="honguito-ficha__retrato" src={experto.retrato} alt={`${experto.nombre}, el honguito de ${ficha.nombre}`} width={480} height={600} />
        <div className="honguito-ficha__texto">
          <p className="al-eyebrow">{plantilla(copy.queEs.tuHonguito, { area: ficha.nombre })}</p>
          <h2 id="honguito-titulo" className="honguito-ficha__nombre">
            {experto.nombre}
          </h2>
          <p>{ficha.queEsEsto.honguitoHace}</p>
          <h3 className="subtitulo">{copy.queEs.podrasPreguntar}</h3>
          <ul className="ejemplos">
            {ficha.queEsEsto.ejemplos.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      </section>

      {perfil.id === 'jefe' ? (
        <section className="no-hace" aria-labelledby="no-hace-titulo">
          <h2 className="subtitulo" id="no-hace-titulo">
            <Icon name="shield-check" size={18} /> {copy.queEs.noHace}
          </h2>
          <ul>
            {copy.queEs.noHaceLista.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <Acciones />
    </>
  );
}
