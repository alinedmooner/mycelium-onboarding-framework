import React from 'react';

/** Hover/focus label for icon-only controls. Wraps its child; `shortcut` renders a mono key hint. */
export function Tooltip({ content, shortcut, placement = 'top', delay = 300, children, className }) {
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef(null);
  const show = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), delay); };
  const hide = () => { clearTimeout(timer.current); setOpen(false); };
  React.useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span className={['al-tooltip-wrap', className].filter(Boolean).join(' ')} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      <span role="tooltip" className={['al-tooltip', `al-tooltip--${placement}`, open && 'al-tooltip--open'].filter(Boolean).join(' ')}>{content}{shortcut ? <kbd>{shortcut}</kbd> : null}</span>
    </span>
  );
}
