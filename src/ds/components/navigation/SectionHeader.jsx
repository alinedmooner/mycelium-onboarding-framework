import React from 'react';

/** The hairline + mono index + title device that opens every section. Children render under the description (lists, grids). */
export function SectionHeader({ index, label, title, description, action, size = 'md', hairline = false, children, className, style, ...rest }) {
  const cls = ['al-section', size !== 'md' && `al-section--${size}`, hairline && 'al-section--hairline', className].filter(Boolean).join(' ');
  return (
    <section className={cls} style={style} {...rest}>
      {(index || label) ? <div className="al-section__index">{index ? <b>{index}</b> : null}{label ? <span className="al-section__label">{label}</span> : null}</div> : null}
      <div className="al-section__main">
        {title ? <h2 className="al-section__title">{title}</h2> : null}
        {description ? <p className="al-section__desc">{description}</p> : null}
        {children}
      </div>
      {action ? <div className="al-section__action">{action}</div> : null}
    </section>
  );
}
