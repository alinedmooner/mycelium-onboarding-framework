import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ds/styles.css';
import './styles/mycelium.css';
import './icons';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="al-container" style={{ paddingBlock: 'var(--space-16)' }}>
      <p className="al-eyebrow">Mycelium · Onboarding</p>
      <h1 style={{ font: 'var(--type-h3)' }}>Prototipo en construcción.</h1>
    </main>
  </StrictMode>,
);
