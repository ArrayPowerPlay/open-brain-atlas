/**
 * Browser entry point: mounts the application into the page.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fonts and tokens come before any component, so that component styles can rely on them.
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './app/App.tsx';
import { startVisits } from './router/visits.ts';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element in index.html');

startVisits();
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
