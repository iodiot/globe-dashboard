import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { loadQuakes } from './state/store';
import './styles.css';

loadQuakes();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
