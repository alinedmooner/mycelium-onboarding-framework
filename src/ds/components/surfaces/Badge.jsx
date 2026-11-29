import React from 'react';

/** Small status label. `tone` picks the hue, `variant` the fill. `dot` adds a status dot; `live` pulses it (stops under reduced motion). Meaning never relies on colour alone: the text carries it. */
export function Badge({ tone = 'neutral', variant = 'soft', size = 'md', dot = false, live = false, mono = false, children, className, ...rest }) {
  const cls = ['al-badge', `al-badge--${tone}`, `al-badge--${variant}`, size === 'sm' && 'al-badge--sm', mono && 'al-badge--mono', live && 'al-badge--live', className].filter(Boolean).join(' ');
  return <span className={cls} {...rest}>{(dot || live) ? <span className="al-badge__dot" aria-hidden="true" /> : null}<span className="al-badge__label">{children}</span></span>;
}
