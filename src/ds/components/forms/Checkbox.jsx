import React from 'react';
import { Icon } from '../icons/Icon.jsx';

/** Checkbox with label and optional description. Supports `indeterminate`. */
export function Checkbox({ label, description, indeterminate = false, disabled = false, className, style, ...rest }) {
  const ref = React.useRef(null);
  React.useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <label className={['al-check', disabled && 'al-check--disabled', className].filter(Boolean).join(' ')} style={style}>
      <input ref={ref} type="checkbox" disabled={disabled} {...rest} />
      <span className="al-check__box" aria-hidden="true"><Icon name={indeterminate ? 'minus' : 'check'} size={12} strokeWidth={2.5} /></span>
      {label ? <span className="al-check__label">{label}</span> : null}
      {description ? <span className="al-check__desc">{description}</span> : null}
    </label>
  );
}
