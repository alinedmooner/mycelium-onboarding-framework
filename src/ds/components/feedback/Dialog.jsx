import React from 'react';
import ReactDOM from 'react-dom';
import { IconButton } from '../actions/IconButton.jsx';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
let uid = 0;
/** Modal dialog in a portal. Traps Tab inside, closes on Escape and (by default) overlay click, and returns focus to the opener. Put actions in `footer`. */
export function Dialog({ open, onClose, title, description, size = 'md', closeOnOverlay = true, showClose = true, closeLabel = 'Close', footer, children, className }) {
  const ref = React.useRef(null);
  const [ids] = React.useState(() => { const n = ++uid; return { title: `al-dlg-${n}-t`, desc: `al-dlg-${n}-d` }; });
  React.useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose && onClose(); return; }
      if (e.key !== 'Tab' || !ref.current) return;
      const els = Array.from(ref.current.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!els.length) { e.preventDefault(); return; }
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const t = setTimeout(() => { const el = ref.current; if (!el) return; const first = el.querySelector(FOCUSABLE); (first || el).focus(); }, 0);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; clearTimeout(t); if (opener && opener.focus) opener.focus(); };
  }, [open, onClose]);
  if (!open || typeof document === 'undefined') return null;
  const node = (
    <div className="al-dialog__overlay" onMouseDown={(e) => { if (closeOnOverlay && e.target === e.currentTarget) onClose && onClose(); }}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={title ? ids.title : undefined} aria-describedby={description ? ids.desc : undefined} className={['al-dialog', size !== 'md' && `al-dialog--${size}`, className].filter(Boolean).join(' ')}>
        {(title || showClose) ? (
          <div className="al-dialog__head">
            <div>{title ? <div className="al-dialog__title" id={ids.title}>{title}</div> : null}{description ? <div className="al-dialog__desc" id={ids.desc}>{description}</div> : null}</div>
            {showClose ? <IconButton icon="x" label={closeLabel} variant="ghost" size="sm" onClick={onClose} /> : null}
          </div>
        ) : null}
        <div className="al-dialog__body">{children}</div>
        {footer ? <div className="al-dialog__foot">{footer}</div> : null}
      </div>
    </div>
  );
  return ReactDOM.createPortal(node, document.body);
}
