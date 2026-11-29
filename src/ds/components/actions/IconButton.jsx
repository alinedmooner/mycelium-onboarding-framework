import React from 'react';
import { Icon } from '../icons/Icon.jsx';
import { Loader } from '../feedback/Loader.jsx';

/** Square icon-only button. `label` is required and becomes the accessible name. */
export function IconButton({ icon, label, variant = 'ghost', size = 'md', disabled = false, loading = false, href, type = 'button', className, ...rest }) {
  const cls = ['al-btn', 'al-btn--icon', `al-btn--${variant}`, size !== 'md' && `al-btn--${size}`, className].filter(Boolean).join(' ');
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 20 : 18;
  const content = loading ? <Loader size={iconSize} /> : <Icon name={icon} size={iconSize} />;
  if (href && !disabled) return <a className={cls} href={href} aria-label={label} title={label} {...rest}>{content}</a>;
  return <button className={cls} type={type} aria-label={label} title={label} disabled={disabled || loading} {...rest}>{content}</button>;
}
