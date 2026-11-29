import React from 'react';
import { Icon } from '../icons/Icon.jsx';

/** Tab list. Controlled via `value`/`onChange`, or uncontrolled with `defaultValue`. Render the panel yourself from the current value. */
export function Tabs({ items = [], value, defaultValue, onChange, variant = 'underline', size = 'md', ariaLabel, className, style }) {
  const [inner, setInner] = React.useState(defaultValue ?? (items[0] && items[0].id));
  const current = value !== undefined ? value : inner;
  const select = (id) => { if (value === undefined) setInner(id); onChange && onChange(id); };
  const onKey = (e, i) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const enabled = items.filter((it) => !it.disabled);
    const idx = enabled.findIndex((it) => it.id === items[i].id);
    const next = enabled[(idx + (e.key === 'ArrowRight' ? 1 : enabled.length - 1)) % enabled.length];
    select(next.id);
    const el = e.currentTarget.parentElement.querySelector(`[data-tab="${next.id}"]`); el && el.focus();
  };
  const cls = ['al-tabs', variant === 'segmented' && 'al-tabs--segmented', size === 'sm' && 'al-tabs--sm', className].filter(Boolean).join(' ');
  return (
    <div className={cls} role="tablist" aria-label={ariaLabel} style={style}>
      {items.map((it, i) => {
        const sel = it.id === current;
        return (
          <button key={it.id} type="button" role="tab" data-tab={it.id} className="al-tab" aria-selected={sel} tabIndex={sel ? 0 : -1} disabled={it.disabled} onClick={() => select(it.id)} onKeyDown={(e) => onKey(e, i)}>
            {it.icon ? <Icon name={it.icon} size={16} /> : null}
            {it.label}
            {it.count !== undefined ? <span className="al-tab__count">{it.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
