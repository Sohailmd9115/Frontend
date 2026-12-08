import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import './styles/theme.css';
import './styles/index.css';
import './styles/animations.css';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <ScrollToTopButton />
  </React.StrictMode>
);