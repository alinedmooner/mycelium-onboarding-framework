import { useState, type FormEvent } from 'react';
import { Button, Icon, Input, Tag } from '../ds';
import { copy, plantilla } from '../copy';
import type { PreguntaEntrevista } from '../framework/types';
import { useApp } from '../ui/contexto';
import { Acciones, Chip, Encabezado, Guia } from '../ui/comunes';

function OtraRespuesta({ p, alGuardar, alCerrar }: { p: PreguntaEntrevista; alGuardar: (etiqueta: string) => void; alCerrar: () => void }) {
  const { despachar } = useApp();
  const [texto, setTexto] = useState('');
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    despachar({ tipo: 'agregar-opcion', pregunta: p.id, texto });
    alGuardar(p.guardaComo);
    setTexto('');
    alCerrar();
  };
  return (
    <form className="otra" onSubmit={enviar}>
      <Input
        size="sm"
        label={copy.entrevista.otra}
        value={texto}
        autoFocus
        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setTexto(e.target.value)}
      />
      <Button size="sm" variant="secondary" type="submit" icon="plus">
        {copy.entrevista.agregar}
      </Button>
      <Button size="sm" variant="ghost" type="button" onClick={alCerrar}>
        {copy.conectar.cancelar}
      </Button>
    </form>
  );
}

export function Entrevista() {
  const { estado, despachar, d } = useApp();
  const [anuncio, setAnuncio] = useState('');
  const [otraAbierta, setOtraAbierta] = useState<string | null>(null);
  const preguntas = d.ficha.entrevista[d.perfil.id] ?? [];
  const faltan = preguntas.filter((p) => !(estado.respuestas[p.id]?.length)).length;
  const avisar = (etiqueta: string) => setAnuncio(plantilla(copy.entrevista.guardado, { etiqueta }));
  const textoGuia = d.perfil.id === 'usuario' ? plantilla(copy.entrevista.guiaUsuario, { honguito: d.experto.nombre }) : copy.entrevista.guia;

  return (
    <>
      <Guia h={d.guia}>{textoGuia}</Guia>
      <Encabezado titulo={copy.entrevista.titulo} bajada={copy.entrevista.bajada} />
      <div className="entrevista">
        {preguntas.map((p, i) => {
          const seleccion = estado.respuestas[p.id] ?? [];
          const opciones = [...p.opciones, ...(estado.extras[p.id] ?? [])];
          return (
            <div className="pregunta" key={p.id}>
              <fieldset className="pregunta__campo">
                <legend className="pregunta__titulo">
                  <span className="pregunta__n" aria-hidden="true">
                    {i + 1}
                  </span>
                  {p.pregunta}
                </legend>
                {p.ayuda ? <p className="pregunta__ayuda">{p.ayuda}</p> : null}
                <div className="al-cluster pregunta__opciones">
                  {opciones.map((o) => (
                    <Tag
                      key={o}
                      title={o}
                      selected={seleccion.includes(o)}
                      icon={seleccion.includes(o) ? 'check' : undefined}
                      onClick={() => {
                        despachar({ tipo: 'responder', pregunta: p.id, opcion: o, multiple: p.multiple });
                        avisar(p.guardaComo);
                      }}
                    >
                      {o}
                    </Tag>
                  ))}
                  {p.multiple && otraAbierta !== p.id ? (
                    <Chip icon="plus" onClick={() => setOtraAbierta(p.id)}>
                      {copy.entrevista.otra}
                    </Chip>
                  ) : null}
                </div>
                {p.multiple && otraAbierta === p.id ? <OtraRespuesta p={p} alGuardar={avisar} alCerrar={() => setOtraAbierta(null)} /> : null}
                {seleccion.length ? (
                  <p className="pregunta__guardado">
                    <Icon name="check" size={14} /> {plantilla(copy.entrevista.guardado, { etiqueta: p.guardaComo })}
                  </p>
                ) : null}
              </fieldset>
            </div>
          );
        })}
      </div>
      <p className="al-visually-hidden" aria-live="polite">
        {anuncio}
      </p>
      <Acciones puede={faltan === 0} ayuda={plantilla(copy.entrevista.faltan, { n: String(preguntas.length) })} />
    </>
  );
}
