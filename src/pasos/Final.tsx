import { Button } from '../ds';
import { copy, plantilla } from '../copy';
import { fichasPara, perfiles } from '../framework/registro';
import { useApp } from '../ui/contexto';
import { gruposCerebro } from '../ui/Cerebro';
import { Encabezado, Guia } from '../ui/comunes';

export function Final() {
  const { estado, despachar, d } = useApp();
  const grupos = gruposCerebro(estado, d);
  const cosas = grupos.reduce((n, g) => n + g.valores.length, 0);
  const otraArea = fichasPara(d.perfil.id).find((f) => f.id !== d.ficha.id);
  const i = perfiles.findIndex((p) => p.id === d.perfil.id);
  const siguiente = perfiles[(i + 1) % perfiles.length];

  return (
    <>
      <Guia h={d.guia}>Esto es lo que tu cerebro sabe hoy. Cada cosa dice de dónde salió.</Guia>
      <Encabezado titulo={plantilla(copy.final.titulo, { nombre: d.persona.nombre })} bajada={plantilla(copy.pregunta.terminasteTexto, { n: String(cosas) })} />
      <dl className="final__resumen">
        {grupos.map((g) => (
          <div className="cerebro__grupo" key={g.etiqueta}>
            <dt>{g.etiqueta}</dt>
            {g.valores.map((v) => (
              <dd key={v}>{v}</dd>
            ))}
          </div>
        ))}
      </dl>
      <div className="final__acciones">
        {otraArea ? (
          <Button icon="arrow-right" iconPosition="right" onClick={() => despachar({ tipo: 'area', area: otraArea.id })}>
            {plantilla(copy.final.otraArea, { area: otraArea.nombre })}
          </Button>
        ) : null}
        <Button variant="secondary" icon="users" onClick={() => despachar({ tipo: 'perfil', perfil: siguiente.id })}>
          Ver como {siguiente.nombre.toLowerCase()}
        </Button>
        <Button variant="ghost" icon="rotate-ccw" onClick={() => despachar({ tipo: 'reiniciar' })}>
          {copy.final.deNuevo}
        </Button>
      </div>
    </>
  );
}
