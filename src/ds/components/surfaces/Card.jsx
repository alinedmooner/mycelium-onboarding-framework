import React from 'react';
import { Icon } from '../icons/Icon.jsx';

/** Hairline card. Compose with `eyebrow/title/description/meta` or pass children. `interactive` + `href`/`onClick` makes the whole card a link. */
export function Card({ as, padding = 'md', interactive = false, flush = false, href, onClick, media, eyebrow, title, description, meta, footer, arrow = false, children, className, style, ...rest }) {
  const Tag = as || (href ? 'a' : onClick ? 'button' : 'div');
  const isInteractive = interactive || !!href || !!onClick;
  const cls = ['al-card', isInteractive && 'al-card--interactive', padding !== 'md' && `al-card--pad-${padding}`, flush && 'al-card--flush', className].filter(Boolean).join(' ');
  const extra = Tag === 'button' ? { type: 'button' } : {};
  return (
    <Tag className={cls} href={href} onClick={onClick} style={{ textAlign: 'left', ...style }} {...extra} {...rest}>
      {media ? <div className="al-card__media">{media}</div> : null}
      {(eyebrow || title || description || meta || children) ? (
        <div className="al-card__body">
          {(eyebrow || arrow) ? <div className="al-card__head">{eyebrow ? <span className="al-card__eyebrow">{eyebrow}</span> : <span />}{arrow ? <Icon name="arrow-up-right" size={18} className="al-card__arrow" /> : null}</div> : null}
          {title ? <div className="al-card__title">{title}</div> : null}
          {description ? <div className="al-card__desc">{description}</div> : null}
          {children}
          {meta ? <div className="al-card__meta">{meta}</div> : null}
        </div>
      ) : null}
      {footer ? <div className="al-card__footer">{footer}</div> : null}
    </Tag>
  );
}
