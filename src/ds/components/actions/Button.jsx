import React from 'react';
import { Icon } from '../icons/Icon.jsx';
import { Loader } from '../feedback/Loader.jsx';

/** Primary action component. Renders <a> when `href` is set. */
export function Button({ variant = 'primary', size = 'md', icon, iconPosition = 'left', loading = false, disabled = false, fullWidth = false, href, type = 'button', className, children, ...rest }) {
  const cls = ['al-btn', `al-btn--${variant}`, size !== 'md' && `al-btn--${size}`, fullWidth && 'al-btn--full', loading && 'al-btn--loading', className].filter(Boolean).join(' ');
  const iconSize = size === 'lg' ? 18 : 16;
  const lead = loading ? <Loader size={16} /> : (icon && iconPosition === 'left' ? <Icon name={icon} size={iconSize} className="al-icon--lead" /> : null);
  const trail = !loading && icon && iconPosition === 'right' ? <Icon name={icon} size={iconSize} className="al-icon--trail" /> : null;
  const content = <>{lead}<span className="al-btn__label">{children}</span>{trail}</>;
  if (href && !disabled) return <a className={cls} href={href} aria-busy={loading || undefined} {...rest}>{content}</a>;
  return <button className={cls} type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>{content}</button>;
}
