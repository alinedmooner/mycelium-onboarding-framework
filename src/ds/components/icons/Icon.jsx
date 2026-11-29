import React from 'react';

const LUCIDE_SRC = 'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js';
let lucideLoad = null;
function ensureLucide() {
  if (typeof window === 'undefined') return Promise.reject();
  if (window.lucide && window.lucide.icons) return Promise.resolve(window.lucide);
  if (!lucideLoad) {
    lucideLoad = new Promise((res, rej) => {
      const existing = document.querySelector('script[data-al-lucide]');
      if (existing) { existing.addEventListener('load', () => res(window.lucide)); existing.addEventListener('error', rej); return; }
      const s = document.createElement('script');
      s.src = LUCIDE_SRC; s.async = true; s.setAttribute('data-al-lucide', '');
      s.onload = () => res(window.lucide); s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  return lucideLoad;
}
const pascal = (n) => String(n || '').split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
const svgAttrs = (attrs) => { const o = {}; for (const k in attrs) o[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = attrs[k]; return o; };

/** Lucide line icon, 1.5px stroke, currentColor. `name` is the Lucide kebab-case name (e.g. "arrow-right"). */
export function Icon({ name, size = 16, strokeWidth = 1.5, className, style, title, ...rest }) {
  const [, bump] = React.useState(0);
  const ready = typeof window !== 'undefined' && window.lucide && window.lucide.icons;
  React.useEffect(() => {
    if (ready) return;
    let on = true;
    ensureLucide().then(() => on && bump((t) => t + 1)).catch(() => {});
    return () => { on = false; };
  }, [ready]);
  const raw = ready ? (window.lucide.icons[pascal(name)] || window.lucide.icons[name]) : null;
  // lucide UMD ships either [[tag, attrs], …] or ['svg', attrs, [[tag, attrs], …]] depending on version
  const node = Array.isArray(raw) ? (raw[0] === 'svg' ? raw[2] : raw) : null;
  return (
    <svg className={['al-icon', className].filter(Boolean).join(' ')} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} style={style} data-icon={name} {...rest}>
      {title ? <title>{title}</title> : null}
      {Array.isArray(node) ? node.map(([tag, attrs], i) => React.createElement(tag, { ...svgAttrs(attrs), key: i })) : null}
    </svg>
  );
}
