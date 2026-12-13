import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './styles.css';

registerSW({ immediate: true });

// Keep the wall tablet's screen awake while the app is open (where supported).
async function keepAwake() {
  try {
    await (navigator as any).wakeLock?.request('screen');
  } catch {
    /* not supported or not allowed */
  }
}
keepAwake();
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && keepAwake());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
