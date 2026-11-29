import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, Icon, Input } from '../ds';
import { copy, plantilla } from '../copy';
import { resolver, type Resultado } from '../framework/permisos';
import { fichas, honguito } from '../framework/registro';
import type { Honguito } from '../framework/types';
import { useApp } from '../ui/contexto';
import { gruposCerebro } from '../ui/Cerebro';
import { Acciones, Avatar, Chip, Encabezado, Guia, RespuestaVista } from '../ui/comunes';

export function Pregunta() {
  const { estado, despachar, d } = useApp();
  const [texto, setTexto] = useState('');
  const fin = useRef<HTMLLIElement>(null);
  const v = { empresa: d.espacio.nombre };
  const esJefe = d.perfil.id === 'jefe';

  useEffect(() => {
    if (estado.chat.length) fin.current?.scrollIntoView({ block: 'nearest' });
  }, [estado.chat.length]);

  const preguntar = (q: string) => {
    if (!q.trim()) return;
    despachar({ tipo: 'preguntar', texto: q });
    setTexto('');
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    preguntar(texto);
  };
  const cosas = gruposCerebro(estado, d).reduce((n, g) => n + g.valores.length, 0);
  // Responde el honguito del área de la respuesta (Café Altura lo responde Reishi). Si la persona no tiene
  // acceso a esa área, o la respuesta es compartida, responde su propio honguito.
  const quienResponde = (r: Resultado): Honguito => {
    if (r.tipo !== 'respuesta') return d.experto;
    const f = fichas.find((x) => x.id === r.respuesta.nivel);
    return f ? honguito(f.honguito) : d.experto;
  };

  return (
    <>
      <Guia h={d.experto}>{plantilla(d.perfil.espacio === 'personal' ? copy.pregunta.guiaPersonal : copy.pregunta.guiaEmpresa, v)}</Guia>
      <Encabezado titulo={copy.pregunta.titulo} bajada={copy.pregunta.bajada} />

      {estado.chat.length ? (
        <ol className="chat" aria-label="Conversación" aria-live="polite">
          {estado.chat.map((m, i) => {
            const r = resolver(m.pregunta, d.ctx);
            const h = quienResponde(r);
            return (
              <li key={m.id} className="chat__turno" ref={i === estado.chat.length - 1 ? fin : undefined}>
                <p className="chat__yo">
                  <span className="al-visually-hidden">{copy.pregunta.tu}: </span>
                  {m.pregunta}
                </p>
                <div className="chat__honguito">
                  <Avatar h={h} tam="sm" />
                  <div className="chat__burbuja">
                    <p className="chat__quien">
                      {h.nombre} <span className="chat__area">· {h.area}</span>
                    </p>
                    <RespuestaVista r={r} personaId={d.persona.id} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      <form className="preguntar" onSubmit={enviar}>
        <Input label={copy.pregunta.etiqueta} value={texto} placeholder={copy.pregunta.placeholder} onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setTexto(e.target.value)} />
        <Button type="submit" icon="send" disabled={!texto.trim()}>
          {copy.pregunta.preguntar}
        </Button>
      </form>
      <div className="sugerencias">
        <p className="sugerencias__titulo" id="sugerencias-titulo">
          {copy.pregunta.sugerencias}
        </p>
        <ul className="al-cluster sugerencias__lista" aria-labelledby="sugerencias-titulo">
          {d.ficha.preguntas.map((q) => (
            <li key={q}>
              <Chip onClick={() => preguntar(q)}>{q}</Chip>
            </li>
          ))}
        </ul>
      </div>

      {estado.chat.length ? (
        <section className="terminaste" aria-labelledby="terminaste-titulo">
          <h2 className="subtitulo" id="terminaste-titulo">
            <Icon name="circle-check" size={18} /> {copy.pregunta.terminaste}
          </h2>
          <p>{plantilla(copy.pregunta.terminasteTexto, { n: String(cosas) })}</p>
        </section>
      ) : null}

      <Acciones puede={estado.chat.length > 0} ayuda="Haz al menos una pregunta para terminar." etiqueta={esJefe ? copy.continuarJefePregunta : copy.continuar.pregunta} />
    </>
  );
}
