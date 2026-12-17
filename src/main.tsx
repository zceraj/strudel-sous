/**
 * Browser entry point that mounts the React application and imports global styles.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Global styles must load before the components so per-component CSS can override them.
import './index.css';
import App from './components/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
