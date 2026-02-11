/**
 * Main App Component
 * 
 * This is the root component of our React application.
 * It handles switching between Admin and Employee views using a toggle.
 */

import React, { useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import './bootstrap';
import { Container, AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import AdminView from './components/AdminView';
import EmployeeView from './components/EmployeeView';

const AUTH_STORAGE_KEY = 'task_manager_auth';

function App() {
    const authData = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
        } catch (_error) {
            return null;
        }
    }, []);

    const user = authData?.user || null;
    const viewMode = user?.role === 'employee' ? 'employee' : 'admin';

    const handleLogout = () => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        window.location.href = '/';
    };

    if (!user) {
        window.location.href = '/';
        return null;
    }

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Task Manager - {user.role === 'admin' ? 'Admin' : 'Employee'}
                    </Typography>
                    <Typography variant="body2" sx={{ mr: 2 }}>
                        {user.name}
                    </Typography>
                    <Button color="inherit" onClick={handleLogout}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                {viewMode === 'admin' ? <AdminView /> : <EmployeeView />}
            </Container>
        </Box>
    );
}

export default App;

const appElement = document.getElementById('app');

if (appElement) {
    createRoot(appElement).render(<App />);
}
