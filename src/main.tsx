import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ds/styles.css';
import './styles/mycelium.css';
import './styles/app.css';
import './styles/menus.css';
import './icons';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
