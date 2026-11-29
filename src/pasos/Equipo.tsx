import { useState } from 'react';
import { Button, Icon, Select, Switch } from '../ds';
import { copy, plantilla } from '../copy';
import { fichas, honguito, personaDe } from '../framework/registro';
import { resolver, type Contexto } from '../framework/permisos';
import type { Rol } from '../framework/types';
import { useApp } from '../ui/contexto';
import { Acciones, Avatar, Encabezado, Guia, RespuestaVista } from '../ui/comunes';

export function Equipo() {
  const { estado, despachar, d, avisar } = useApp();
  const equipo = d.espacio.personas.filter((p) => p.id !== d.persona.id);
  const fichaDeArea = (area: string) => fichas.find((f) => f.espacio === 'empresa' && f.id === area);
  const fichasEmpresa = fichas.filter((f) => f.espacio === 'empresa' && f.compartir.length);
  const conFicha = equipo.filter((p) => fichaDeArea(p.area));
  const area = (id: string) => d.espacio.areas[id] ?? id;

  const preguntaPorDefecto = (personaId: string) => {
    const p = personaDe(d.espacio, personaId);
    return d.espacio.respuestas.find((r) => r.nivel !== 'compartido' && r.nivel !== p?.area)?.pregunta ?? d.espacio.respuestas[0].pregunta;
  };
  const [verComo, setVerComo] = useState(conFicha[0]?.id ?? '');
  const [pregunta, setPregunta] = useState(() => preguntaPorDefecto(conFicha[0]?.id ?? ''));
  const persona = personaDe(d.espacio, verComo);
  const fichaPersona = persona ? fichaDeArea(persona.area) : undefined;

  // La vista previa usa el mismo motor de permisos que el recorrido del usuario.
  const ctxPrevia: Contexto | null = persona
    ? {
        espacio: d.espacio,
        rol: estado.roles[persona.id] ?? 'usuario',
        area: persona.area,
        conectadas: [...new Set(d.espacio.documentos.map((doc) => doc.fuente))],
        compartir: estado.compartir,
      }
    : null;

  const v = { jefe: d.persona.nombre, empresa: d.espacio.nombre, nombre: persona?.nombre ?? '', honguito: fichaPersona ? honguito(fichaPersona.honguito).nombre : '' };

  return (
    <>
      <Guia h={d.guia}>{copy.equipo.guia}</Guia>
      <Encabezado titulo={copy.equipo.titulo} bajada={copy.equipo.bajada} />

      <section className="bloque" aria-labelledby="quien-titulo">
        <h2 className="subtitulo" id="quien-titulo">
          {copy.equipo.quien}
        </h2>
        <p className="bloque__ayuda">{copy.equipo.roles}</p>
        <ul className="equipo">
          {equipo.map((p) => {
            const f = fichaDeArea(p.area);
            const h = f ? honguito(f.honguito) : undefined;
            return (
              <li className="miembro" key={p.id}>
                <div className="miembro__id">
                  <span className="miembro__inicial" aria-hidden="true">
                    {p.nombre[0]}
                  </span>
                  <div>
                    <p className="miembro__nombre">{p.nombre}</p>
                    <p className="miembro__area">{area(p.area)}</p>
                  </div>
                </div>
                <p className="miembro__acceso">
                  {h ? (
                    <>
                      <Avatar h={h} tam="sm" /> {plantilla(copy.equipo.accede, { honguito: h.nombre })}
                    </>
                  ) : (
                    plantilla(copy.equipo.sinHonguito, { area: area(p.area) })
                  )}
                </p>
                <Select
                  size="sm"
                  className="miembro__rol"
                  label={plantilla(copy.equipo.rol, { nombre: p.nombre })}
                  value={estado.roles[p.id] ?? 'usuario'}
                  options={[
                    { value: 'usuario', label: copy.equipo.usuario },
                    { value: 'superuser', label: copy.equipo.superuser },
                  ]}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => despachar({ tipo: 'rol', persona: p.id, rol: e.target.value as Rol })}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bloque" aria-labelledby="compartir-titulo">
        <h2 className="subtitulo" id="compartir-titulo">
          {copy.equipo.compartir}
        </h2>
        <p className="bloque__ayuda">{copy.equipo.compartirAyuda}</p>
        {fichasEmpresa.map((f) => (
          <fieldset className="compartir" key={f.id}>
            <legend className="compartir__leyenda">{plantilla(copy.equipo.deFicha, { area: f.nombre })}</legend>
            {f.compartir.map((c) => (
              <Switch
                key={c.id}
                label={c.texto}
                checked={estado.compartir[c.id] ?? c.porDefecto}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => despachar({ tipo: 'compartir', id: c.id, valor: e.target.checked })}
              />
            ))}
          </fieldset>
        ))}
      </section>

      {persona && ctxPrevia ? (
        <section className="bloque vista-previa" aria-labelledby="previa-titulo">
          <h2 className="subtitulo" id="previa-titulo">
            {plantilla(copy.equipo.vistaPrevia, { nombre: persona.nombre })}
          </h2>
          <p className="bloque__ayuda">{copy.equipo.vistaPreviaAyuda}</p>
          <div className="vista-previa__controles">
            <Select
              size="sm"
              label={copy.equipo.verComo}
              value={verComo}
              options={conFicha.map((p) => ({ value: p.id, label: `${p.nombre} · ${area(p.area)}` }))}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setVerComo(e.target.value);
                setPregunta(preguntaPorDefecto(e.target.value));
              }}
            />
            <Select
              size="sm"
              label={copy.equipo.preguntaPrevia}
              value={pregunta}
              options={d.espacio.respuestas.map((r) => ({ value: r.pregunta, label: r.pregunta }))}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPregunta(e.target.value)}
            />
          </div>
          <div className="vista-previa__respuesta" aria-live="polite">
            <p className="chat__yo">{pregunta}</p>
            <RespuestaVista r={resolver(pregunta, ctxPrevia)} personaId={persona.id} />
          </div>
        </section>
      ) : null}

      {persona && fichaPersona ? (
        <section className="bloque" aria-labelledby="invitar-titulo">
          <h2 className="subtitulo" id="invitar-titulo">
            {copy.equipo.enviar}
          </h2>
          <div className="correo">
            <p className="correo__meta">
              <span>Para</span> {equipo.map((p) => p.correo).join(', ')}
            </p>
            <p className="correo__meta">
              <span>Asunto</span> {plantilla(copy.equipo.correoAsunto, v)}
            </p>
            <p className="correo__cuerpo">{plantilla(copy.equipo.correoCuerpo, v)}</p>
          </div>
          {estado.invitaciones ? (
            <div className="estado-mensaje estado-mensaje--ok" role="status">
              <p>
                <Icon name="circle-check" size={16} /> <strong>{copy.equipo.enviadas}.</strong> {copy.equipo.enviadasTexto}
              </p>
              <p className="estado-mensaje__demo">{copy.resultado.demo}</p>
              <Button variant="secondary" icon="arrow-right" iconPosition="right" onClick={() => despachar({ tipo: 'perfil', perfil: 'usuario', area: fichaPersona.id })}>
                {plantilla(copy.equipo.verUsuario, { nombre: persona.nombre })}
              </Button>
            </div>
          ) : (
            <Button
              icon="send"
              onClick={() => {
                despachar({ tipo: 'invitar' });
                avisar(copy.equipo.enviadas, 'success');
              }}
            >
              {copy.equipo.enviar} ({equipo.length})
            </Button>
          )}
        </section>
      ) : null}

      <Acciones etiqueta={copy.continuar.equipo} />
    </>
  );
}
