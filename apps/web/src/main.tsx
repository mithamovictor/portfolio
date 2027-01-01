import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'animate.css';
import '@/globals.css';
import ThemeRegistry from '@/ThemeRegistry';
import App from '@/App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeRegistry>
        <App />
      </ThemeRegistry>
    </BrowserRouter>
  </React.StrictMode>,
);
