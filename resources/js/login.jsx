import React from 'react';
import { createRoot } from 'react-dom/client';
import './bootstrap';
import AuthPage from './components/AuthPage';

const appElement = document.getElementById('app');

if (appElement) {
    createRoot(appElement).render(<AuthPage />);
}

