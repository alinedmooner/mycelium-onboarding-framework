import { useState } from 'react';
import { Button, Icon, Select } from '../ds';
import { copy } from '../copy';
import { pasosDe } from '../framework/estado';
import { fichasPara, honguito, perfiles } from '../framework/registro';
import type { PerfilId } from '../framework/types';
import { useApp } from './contexto';

/** Controles de la demostración. Viven fuera del producto: en Mycelium real nadie cambia de perfil ni de área.
 *  En celular se pliegan para no quitarle la pantalla al recorrido. */
export function Demo() {
  const { estado, despachar, d } = useApp();
  const [abierto, setAbierto] = useState(false);
  const areas = fichasPara(estado.perfil);
  const experto = honguito(d.ficha.honguito);
  const pasos = pasosDe(estado);
  const etiquetaPaso = (i: number) => `${pasos[i] === 'equipo' ? 'Extra' : i + 1}. ${copy.pasos[pasos[i]]}`;

  return (
    <section className={['demo', abierto && 'es-abierto'].filter(Boolean).join(' ')} id="demo" aria-labelledby="demo-titulo">
      <div className="demo__dentro">
        <div className="demo__info">
          <div className="demo__fila">
            <h2 className="al-eyebrow" id="demo-titulo">
              {copy.demo.eyebrow}
            </h2>
            <button type="button" className="demo__alternar" aria-expanded={abierto} aria-controls="demo-opciones" onClick={() => setAbierto((a) => !a)}>
              {abierto ? 'Ocultar' : 'Opciones'}
              <Icon name="chevron-down" size={16} className="demo__chevron" />
            </button>
          </div>
          <p className="demo__nota">{d.perfil.espacio === 'personal' ? copy.demo.notaPersonal : copy.demo.nota}</p>
          <p className="demo__resumen">
            {d.perfil.nombre} · {d.ficha.nombre} · {estado.terminado ? 'Terminado' : etiquetaPaso(estado.paso)}
          </p>
        </div>
        <div className="demo__opciones" id="demo-opciones">
          <div className="demo__controles">
            <Select
              size="sm"
              label={copy.demo.perfil}
              value={estado.perfil}
              options={perfiles.map((p) => ({ value: p.id, label: p.nombre }))}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => despachar({ tipo: 'perfil', perfil: e.target.value as PerfilId })}
            />
            <Select
              size="sm"
              label={copy.demo.area}
              value={estado.area}
              disabled={areas.length < 2}
              options={areas.map((f) => ({ value: f.id, label: `${f.nombre} · ${honguito(f.honguito).nombre}` }))}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => despachar({ tipo: 'area', area: e.target.value })}
            />
            <Select
              size="sm"
              label={copy.demo.paso}
              value={String(estado.paso)}
              options={pasos.map((_, i) => ({ value: String(i), label: etiquetaPaso(i) }))}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => despachar({ tipo: 'ir', paso: Number(e.target.value) })}
            />
            <Button className="demo__reiniciar" size="sm" variant="secondary" icon="rotate-ccw" onClick={() => despachar({ tipo: 'reiniciar' })}>
              {copy.demo.reiniciar}
            </Button>
          </div>
          <p className="demo__estado">
            <span className="demo__punto" aria-hidden="true" />
            {experto.nombre}, {experto.area.toLowerCase()}: {copy.demo.estado[experto.estado]}.
          </p>
          <details className="demo__mas">
            <summary>{copy.demo.reutilizar}</summary>
            <div className="demo__mas-cuerpo">
              <p>{copy.demo.reutilizarTexto}</p>
              <p className="demo__casos-titulo">
                {copy.demo.casos} · {d.ficha.nombre}
              </p>
              <ol className="demo__casos">
                {d.ficha.casosDeUso.map((c) => (
                  <li key={c.id}>
                    <strong>{c.titulo}.</strong> {c.descripcion} <span className="demo__caso-paso">{copy.pasos[c.paso]}</span>
                  </li>
                ))}
              </ol>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
