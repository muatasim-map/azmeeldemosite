import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register lightweight PWA service worker in production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const notifyUpdate = (worker: ServiceWorker) => {
          window.dispatchEvent(
            new CustomEvent('azmeel-sw-update', { detail: { worker } })
          );
        };
        if (reg.waiting) notifyUpdate(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              notifyUpdate(installing);
            }
          });
        });
      })
      .catch(() => {
        // Ignore SW registration errors silently
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
