import React from 'react';

/** On/off toggle. Use for settings that apply immediately; use Checkbox inside forms. */
export function Switch({ label, description, size = 'md', disabled = false, className, style, ...rest }) {
  return (
    <label className={['al-switch', size === 'sm' && 'al-switch--sm', disabled && 'al-switch--disabled', className].filter(Boolean).join(' ')} style={style}>
      <input type="checkbox" role="switch" disabled={disabled} {...rest} />
      <span className="al-switch__track" aria-hidden="true"><span className="al-switch__thumb" /></span>
      {label ? <span className="al-switch__label">{label}</span> : null}
      {description ? <span className="al-switch__desc">{description}</span> : null}
    </label>
  );
}
