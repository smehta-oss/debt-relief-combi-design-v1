import React from 'react';
import { createRoot } from 'react-dom/client';
import './tokens/fonts.css';
import './tokens/tokens.css';
import './tokens/typography.css';
import './idx.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
