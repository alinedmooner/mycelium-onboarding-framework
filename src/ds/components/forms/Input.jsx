import React from 'react';
import { Icon } from '../icons/Icon.jsx';

let uid = 0;
/** Text field with label, helper and inline error. Set `multiline` for a textarea. `prefix`/`suffix` take an icon name or a node. Helper and error are linked to the field with aria-describedby. */
export function Input({ label, optional = false, optionalLabel = 'Optional', helper, error, size = 'md', prefix, suffix, multiline = false, rows = 3, disabled = false, id, className, style, ...rest }) {
  const [auto] = React.useState(() => `al-in-${++uid}`);
  const fid = id || auto;
  const helpId = `${fid}-help`;
  const cls = ['al-control', size !== 'md' && `al-control--${size}`, error && 'al-control--error', disabled && 'al-control--disabled', multiline && 'al-control--multiline'].filter(Boolean).join(' ');
  const affix = (a) => (a == null ? null : typeof a === 'string' ? <span className="al-control__affix"><Icon name={a} size={16} /></span> : <span className="al-control__affix">{a}</span>);
  const described = error || helper ? helpId : undefined;
  const field = multiline
    ? <textarea id={fid} rows={rows} disabled={disabled} aria-invalid={!!error || undefined} aria-describedby={described} {...rest} />
    : <input id={fid} disabled={disabled} aria-invalid={!!error || undefined} aria-describedby={described} {...rest} />;
  return (
    <div className={['al-field', className].filter(Boolean).join(' ')} style={style}>
      {label ? <label className="al-field__label" htmlFor={fid}>{label}{optional ? <small>{optionalLabel}</small> : null}</label> : null}
      <div className={cls}>
        {affix(prefix)}
        {field}
        {affix(suffix)}
      </div>
      {error ? <div id={helpId} className="al-field__help al-field__help--error" role="alert">{error}</div> : helper ? <div id={helpId} className="al-field__help">{helper}</div> : null}
    </div>
  );
}
