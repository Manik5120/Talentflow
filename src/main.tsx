import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { makeServer, seedIndexedDB } from './lib/mirage';

// Seed IndexedDB first
seedIndexedDB().then(() => {
  // Then start Mirage server (always in dev mode for this demo)
  makeServer();
  
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});

