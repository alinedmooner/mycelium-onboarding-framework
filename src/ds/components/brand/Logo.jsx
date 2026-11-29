import React from 'react';

/** The mark: three equal dots on a 45° diagonal, each offset by one diameter. Inline SVG, so it is exact at any size. */
export function LogoMark({ size = 32, frame = true, color = 'currentColor', className, style, ...rest }) {
  const vb = frame ? '0 0 4 4' : '0 0 3 3', o = frame ? 1 : 0.5;
  return (
    <svg className={['al-logo__mark', className].filter(Boolean).join(' ')} width={size} height={size} viewBox={vb} aria-hidden="true" focusable="false" style={style} {...rest}>
      <circle cx={o} cy={o + 2} r=".5" fill={color} /><circle cx={o + 1} cy={o + 1} r=".5" fill={color} /><circle cx={o + 2} cy={o} r=".5" fill={color} />
    </svg>
  );
}

/** Mark + wordmark lockup. The wordmark is live type: "alined" 900, "labs" 700, lowercase, at the proportions measured from the brand sheet (wordmark 0.73× the frame, gap 0.31×). `size` is the mark's frame in px (the visible dots span 3/4 of it). */
export function Logo({ variant = 'lockup', size = 32, on = 'auto', href, small, fontSize, className, style, ...rest }) {
  const Tag = href ? 'a' : 'span';
  const showMark = variant !== 'wordmark', showWord = variant !== 'mark';
  const fs = fontSize ?? (showMark ? Math.round(size * 0.73) : 16);
  const gap = showMark && showWord ? Math.round(size * 0.31) : 0;
  const cls = ['al-logo', on !== 'auto' && `al-logo--on-${on}`, className].filter(Boolean).join(' ');
  return (
    <Tag className={cls} href={href} aria-label="Alined Labs" style={{ '--logo-fs': fs + 'px', '--logo-gap': gap + 'px', ...style }} {...rest}>
      {showMark ? <LogoMark size={size} /> : null}
      {showWord ? <span className="al-logo__word"><b>alined</b> labs</span> : null}
      {small ? <span className="al-logo__small">{small}</span> : null}
    </Tag>
  );
}
