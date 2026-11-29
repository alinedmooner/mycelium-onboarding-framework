import React from 'react';
import { Icon } from '../icons/Icon.jsx';

let uid = 0;
/** Native select, styled. `options` = [{ value, label, disabled }]. */
export function Select({ label, optional = false, optionalLabel = 'Optional', helper, error, size = 'md', options = [], placeholder, disabled = false, id, className, style, ...rest }) {
  const [auto] = React.useState(() => `al-sel-${++uid}`);
  const fid = id || auto;
  const cls = ['al-control', 'al-control--select', size !== 'md' && `al-control--${size}`, error && 'al-control--error', disabled && 'al-control--disabled'].filter(Boolean).join(' ');
  return (
    <div className={['al-field', className].filter(Boolean).join(' ')} style={style}>
      {label ? <label className="al-field__label" htmlFor={fid}>{label}{optional ? <small>{optionalLabel}</small> : null}</label> : null}
      <div className={cls}>
        <select id={fid} disabled={disabled} aria-invalid={!!error || undefined} defaultValue={rest.value === undefined && placeholder ? '' : undefined} {...rest}>
          {placeholder ? <option value="" disabled>{placeholder}</option> : null}
          {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        </select>
        <Icon name="chevron-down" size={16} className="al-control__chevron" />
      </div>
      {error ? <div className="al-field__help al-field__help--error" role="alert">{error}</div> : helper ? <div className="al-field__help">{helper}</div> : null}
    </div>
  );
}
