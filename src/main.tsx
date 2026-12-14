import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/kantumruy-pro/400.css';
import '@fontsource/kantumruy-pro/500.css';
import '@fontsource/kantumruy-pro/600.css';
import '@fontsource/kantumruy-pro/700.css';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';

if (window.location.protocol !== 'file:' && !window.electronAPI) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      window.dispatchEvent(new CustomEvent('pwa-offline-ready'));
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
