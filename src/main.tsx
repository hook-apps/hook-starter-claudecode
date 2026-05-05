/**
 * Dev-mode entry point. The shell loads `source.jsx` directly in production
 * (lib bundle); this file exists so `bun run dev` works for local iteration.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../source.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
