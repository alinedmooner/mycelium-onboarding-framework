import React from 'react';
import { Icon } from '../icons/Icon.jsx';

const ICONS = { neutral: null, success: 'circle-check', warning: 'triangle-alert', danger: 'circle-alert' };

/** Inverse-surface notification. Presentational — stack several inside <ToastRegion>. Auto-dismisses after `duration` ms when `onDismiss` is set (0 = never). */
export function Toast({ title, description, tone = 'neutral', icon, action, onDismiss, duration = 5000, dismissLabel = 'Dismiss', className, ...rest }) {
  React.useEffect(() => {
    if (!onDismiss || !duration) return;
    const t = setTimeout(onDismiss, duration);
    return () => clearTimeout(t);
  }, [onDismiss, duration]);
  const name = icon === undefined ? ICONS[tone] : icon;
  return (
    <div className={['al-toast', `al-toast--${tone}`, !name && 'al-toast--no-icon', className].filter(Boolean).join(' ')} role="status" {...rest}>
      {name ? <span className="al-toast__icon"><Icon name={name} size={18} /></span> : null}
      <div className="al-toast__text">
        {title ? <div className="al-toast__title">{title}</div> : null}
        {description ? <div className="al-toast__desc">{description}</div> : null}
      </div>
      <div className="al-toast__actions">
        {action ? <button type="button" className="al-toast__action" onClick={action.onClick}>{action.label}</button> : null}
        {onDismiss ? <button type="button" className="al-toast__close" aria-label={dismissLabel} onClick={onDismiss}><Icon name="x" size={16} /></button> : null}
      </div>
    </div>
  );
}

/** Fixed stacking area for toasts. */
export function ToastRegion({ position = 'bottom-right', children, className }) {
  return <div className={['al-toast-region', `al-toast-region--${position}`, className].filter(Boolean).join(' ')} aria-live="polite">{children}</div>;
}
