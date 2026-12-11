import '@fontsource-variable/manrope';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import CustomerDisplay from './pages/CustomerDisplay.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(location.hash.startsWith('#/man-hinh-khach') ? <CustomerDisplay /> : <HashRouter><App /></HashRouter>);
