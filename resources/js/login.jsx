import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './bootstrap';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';

function AuthRouter() {
    const [view, setView] = useState('login'); // 'login' or 'signup'

    if (view === 'signup') {
        return <SignupPage onSwitchToLogin={() => setView('login')} />;
    }

    return <LoginPage onSwitchToSignup={() => setView('signup')} />;
}

const appElement = document.getElementById('app');

if (appElement) {
    createRoot(appElement).render(<AuthRouter />);
}

