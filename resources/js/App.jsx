/**
 * Main App Component
 * 
 * This is the root component of our React application.
 * It handles switching between Admin and Employee views using a toggle.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './bootstrap';
import { Container, AppBar, Toolbar, Typography, Button, Box, IconButton, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AdminView from './components/AdminView';
import EmployeeView from './components/EmployeeView';
import Sidebar, { drawerWidth } from './components/Sidebar';
import UsersView from './components/UsersView';

const AUTH_STORAGE_KEY = 'task_manager_auth';
const ADMIN_PAGE_STORAGE_KEY = 'task_manager_admin_page';

function getInitialAdminPage() {
    try {
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('page');
        if (fromQuery === 'tasks' || fromQuery === 'users') {
            return fromQuery;
        }
    } catch (_error) {
        // ignore
    }

    try {
        const fromStorage = localStorage.getItem(ADMIN_PAGE_STORAGE_KEY);
        if (fromStorage === 'tasks' || fromStorage === 'users') {
            return fromStorage;
        }
    } catch (_error) {
        // ignore
    }

    return 'tasks';
}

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
    const [adminPage, setAdminPage] = useState(getInitialAdminPage); // 'tasks' | 'users'
    const isDesktop = useMediaQuery('(min-width:900px)');
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        window.location.href = '/';
    };

    if (!user) {
        window.location.href = '/';
        return null;
    }

    // Persist admin page selection so refresh stays on Users if user was there
    useEffect(() => {
        if (viewMode !== 'admin') {
            return;
        }

        try {
            localStorage.setItem(ADMIN_PAGE_STORAGE_KEY, adminPage);
        } catch (_error) {
            // ignore
        }

        try {
            const url = new URL(window.location.href);
            url.searchParams.set('page', adminPage);
            window.history.replaceState({}, '', url.toString());
        } catch (_error) {
            // ignore
        }
    }, [adminPage, viewMode]);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            {viewMode === 'admin' ? (
                <>
                    {/* Desktop sidebar */}
                    {isDesktop ? (
                        <Sidebar
                            open
                            variant="permanent"
                            selected={adminPage}
                            onSelect={(page) => setAdminPage(page)}
                        />
                    ) : (
                        <Sidebar
                            open={mobileSidebarOpen}
                            variant="temporary"
                            onClose={() => setMobileSidebarOpen(false)}
                            selected={adminPage}
                            onSelect={(page) => {
                                setAdminPage(page);
                                setMobileSidebarOpen(false);
                            }}
                        />
                    )}
                </>
            ) : null}

            <Box sx={{ flexGrow: 1, width: '100%' }}>
            <AppBar position="static">
                <Toolbar>
                    {viewMode === 'admin' && !isDesktop ? (
                        <IconButton
                            color="inherit"
                            edge="start"
                            onClick={() => setMobileSidebarOpen(true)}
                            sx={{ mr: 1 }}
                        >
                            <MenuIcon />
                        </IconButton>
                    ) : null}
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

            <Container
                maxWidth="lg"
                sx={{
                    mt: 4,
                    mb: 4,
                    ...(viewMode === 'admin' && isDesktop
                        ? { ml: 0, width: `calc(100% - ${drawerWidth}px)` }
                        : {}),
                }}
            >
                {viewMode === 'admin' ? (
                    adminPage === 'users' ? <UsersView /> : <AdminView />
                ) : (
                    <EmployeeView />
                )}
            </Container>
            </Box>
        </Box>
    );
}

export default App;

const appElement = document.getElementById('app');

if (appElement) {
    createRoot(appElement).render(<App />);
}
