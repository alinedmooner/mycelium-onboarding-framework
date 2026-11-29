import React from 'react';

/** Loading indicator: the mark itself. The three dots light in sequence from bottom-left to top-right. */
export function Loader({ size = 16, label = 'Loading', className, style, ...rest }) {
  return (
    <svg className={['al-loader', className].filter(Boolean).join(' ')} role="status" aria-label={label} width={size} height={size} viewBox="0 0 4 4" style={style} {...rest}>
      <circle className="al-loader__dot" cx="1" cy="3" r=".5" fill="currentColor" style={{ animationDelay: '0s' }} />
      <circle className="al-loader__dot" cx="2" cy="2" r=".5" fill="currentColor" style={{ animationDelay: '.15s' }} />
      <circle className="al-loader__dot" cx="3" cy="1" r=".5" fill="currentColor" style={{ animationDelay: '.3s' }} />
    </svg>
  );
}
