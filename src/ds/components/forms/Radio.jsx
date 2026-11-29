import React from 'react';

/** Single radio option. Group radios by giving them the same `name`. */
export function Radio({ label, description, disabled = false, className, style, ...rest }) {
  return (
    <label className={['al-check', 'al-check--radio', disabled && 'al-check--disabled', className].filter(Boolean).join(' ')} style={style}>
      <input type="radio" disabled={disabled} {...rest} />
      <span className="al-check__box" aria-hidden="true"><span className="al-check__dot" /></span>
      {label ? <span className="al-check__label">{label}</span> : null}
      {description ? <span className="al-check__desc">{description}</span> : null}
    </label>
  );
}
