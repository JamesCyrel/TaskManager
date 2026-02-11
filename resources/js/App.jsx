/**
 * Main App Component
 * 
 * This is the root component of our React application.
 * It handles switching between Admin and Employee views using a toggle.
 */

import React, { useState } from 'react';
import { Container, AppBar, Toolbar, Typography, ToggleButton, ToggleButtonGroup, Box } from '@mui/material';
import AdminView from './components/AdminView';
import EmployeeView from './components/EmployeeView';

function App() {
    // State to track which view we're showing (admin or employee)
    const [viewMode, setViewMode] = useState('admin');

    // Function to handle view mode change
    const handleViewChange = (event, newView) => {
        if (newView !== null) {
            setViewMode(newView);
        }
    };

    return (
        <Box sx={{ flexGrow: 1 }}>
            {/* Top Navigation Bar */}
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Task Manager
                    </Typography>
                    
                    {/* Toggle to switch between Admin and Employee views */}
                    <ToggleButtonGroup
                        value={viewMode}
                        exclusive
                        onChange={handleViewChange}
                        aria-label="view mode"
                        color="inherit"
                        sx={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                    >
                        <ToggleButton value="admin" aria-label="admin view">
                            Admin
                        </ToggleButton>
                        <ToggleButton value="employee" aria-label="employee view">
                            Employee
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Toolbar>
            </AppBar>

            {/* Main Content Container */}
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                {/* Show Admin View or Employee View based on toggle */}
                {viewMode === 'admin' ? <AdminView /> : <EmployeeView />}
            </Container>
        </Box>
    );
}

export default App;
