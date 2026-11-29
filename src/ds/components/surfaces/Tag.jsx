import React from 'react';
import { Icon } from '../icons/Icon.jsx';

/** Pill for filters, keywords and tokens. Clickable when `onClick` is set (a <button aria-pressed>), removable when `onRemove` is set (24px × target). Long labels stay on one line and truncate with an ellipsis; pass `title` to expose the full value. */
export function Tag({ children, icon, selected = false, size = 'md', onClick, onRemove, className, ...rest }) {
  const Comp = onClick ? 'button' : 'span';
  const cls = ['al-tag', size === 'sm' && 'al-tag--sm', onClick && 'al-tag--clickable', selected && 'al-tag--selected', onRemove && 'al-tag--removable', className].filter(Boolean).join(' ');
  return (
    <Comp className={cls} onClick={onClick} type={onClick ? 'button' : undefined} aria-pressed={onClick ? selected : undefined} {...rest}>
      {icon ? <Icon name={icon} size={size === 'sm' ? 12 : 14} /> : null}
      <span className="al-tag__label">{children}</span>
      {onRemove ? <button type="button" className="al-tag__remove" aria-label={typeof children === 'string' ? `Remove ${children}` : 'Remove'} onClick={(e) => { e.stopPropagation(); onRemove(e); }}><Icon name="x" size={12} strokeWidth={2} /></button> : null}
    </Comp>
  );
}
