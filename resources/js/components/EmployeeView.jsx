/**
 * Employee View Component
 * 
 * This component shows:
 * 1. A "My Work" board displaying tasks assigned to the employee
 * 2. Buttons to toggle task status (Start, Complete, etc.)
 */

import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    Card,
    CardContent,
    CardActions,
    Grid,
    Chip,
    Alert,
    CircularProgress,
    TextField
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PauseIcon from '@mui/icons-material/Pause';
import { getUserTasks, updateTaskStatus } from '../services/api';

const AUTH_STORAGE_KEY = 'task_manager_auth';
const TASK_POLL_INTERVAL_MS = 10000;

function EmployeeView() {
    // State for employee ID (prefer auth user id; fallback to 1 for local testing)
    const [employeeId, setEmployeeId] = useState(() => {
        try {
            const auth = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
            return auth?.user?.id ?? 1;
        } catch (_error) {
            return 1;
        }
    });
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Fetch tasks when component loads or employee ID changes
    useEffect(() => {
        fetchTasks();
    }, [employeeId]);

    // Near real-time refresh (polling)
    useEffect(() => {
        const intervalId = setInterval(() => {
            fetchTasks(true);
        }, TASK_POLL_INTERVAL_MS);

        return () => clearInterval(intervalId);
    }, [employeeId]);

    // Fetch tasks assigned to this employee
    const fetchTasks = async (silent = false) => {
        if (!silent) {
            setLoading(true);
            setError(null);
        }
        try {
            const response = await getUserTasks(employeeId);
            setTasks(response.data || []);
        } catch (err) {
            if (!silent) {
                setError('Failed to load tasks. Make sure the employee ID exists.');
            }
            setTasks([]);
        } finally {
            if (!silent) {
                setLoading(false);
            }
        }
    };

    // Handle status update
    const handleStatusUpdate = async (taskId, newStatus) => {
        setError(null);
        setSuccess(null);
        
        try {
            await updateTaskStatus(taskId, newStatus);
            setSuccess(`Task status updated to ${newStatus}!`);
            
            // Refresh tasks list
            await fetchTasks();
            
            // Clear success message after 2 seconds
            setTimeout(() => setSuccess(null), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update task status');
        }
    };


    // Filter tasks by status for better organization
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
    const completedTasks = tasks.filter(t => t.status === 'completed');

    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                My Work
            </Typography>

            {/* Keep manual employee ID switcher only when not logged-in (local testing fallback) */}
            {!localStorage.getItem(AUTH_STORAGE_KEY) ? (
                <Paper elevation={1} sx={{ p: 2, mb: 3, backgroundColor: 'grey.50' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                            View tasks for Employee ID:
                        </Typography>
                        <TextField
                            type="number"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(parseInt(e.target.value) || 1)}
                            size="small"
                            sx={{ width: 100 }}
                        />
                        <Button variant="outlined" onClick={() => fetchTasks(false)} disabled={loading}>
                            Refresh
                        </Button>
                    </Box>
                </Paper>
            ) : null}

            {/* Error/Success Messages */}
            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}
            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            {/* Loading State */}
            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {/* Tasks Board */}
            {!loading && tasks.length === 0 ? (
                <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                        No tasks assigned yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Tasks assigned to you will appear here.
                    </Typography>
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {/* Pending Tasks Column */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={2} sx={{ p: 2, backgroundColor: 'grey.50' }}>
                            <Typography variant="h6" gutterBottom>
                                Pending ({pendingTasks.length})
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {pendingTasks.map((task) => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusUpdate={handleStatusUpdate}
                                    />
                                ))}
                                {pendingTasks.length === 0 && (
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                                        No pending tasks
                                    </Typography>
                                )}
                            </Box>
                        </Paper>
                    </Grid>

                    {/* In Progress Tasks Column */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={2} sx={{ p: 2, backgroundColor: 'blue.50' }}>
                            <Typography variant="h6" gutterBottom>
                                In Progress ({inProgressTasks.length})
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {inProgressTasks.map((task) => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusUpdate={handleStatusUpdate}
                                    />
                                ))}
                                {inProgressTasks.length === 0 && (
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                                        No tasks in progress
                                    </Typography>
                                )}
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Completed Tasks Column */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={2} sx={{ p: 2, backgroundColor: 'green.50' }}>
                            <Typography variant="h6" gutterBottom>
                                Completed ({completedTasks.length})
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {completedTasks.map((task) => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onStatusUpdate={handleStatusUpdate}
                                    />
                                ))}
                                {completedTasks.length === 0 && (
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                                        No completed tasks
                                    </Typography>
                                )}
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
}

// Task Card Component (separate component for cleaner code)
function TaskCard({ task, onStatusUpdate }) {
    const statusButton = getStatusButton(task);

    return (
        <Card>
            <CardContent>
                <Typography variant="h6" component="h3" gutterBottom>
                    {task.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                    {task.description || 'No description'}
                </Typography>
                
                {/* Status Badge */}
                <Chip
                    label={task.status}
                    color={
                        task.status === 'completed' ? 'success' :
                        task.status === 'in_progress' ? 'warning' :
                        'default'
                    }
                    size="small"
                />
            </CardContent>
            
            {/* Action Button */}
            {statusButton && (
                <CardActions>
                    <Button
                        variant="contained"
                        color={statusButton.color}
                        startIcon={statusButton.icon}
                        onClick={() => onStatusUpdate(task.id, statusButton.nextStatus)}
                        fullWidth
                    >
                        {statusButton.text}
                    </Button>
                </CardActions>
            )}
        </Card>
    );
}

// Helper function to get status button info
function getStatusButton(task) {
    if (task.status === 'pending') {
        return {
            text: 'Start',
            icon: <PlayArrowIcon />,
            color: 'primary',
            nextStatus: 'in_progress'
        };
    } else if (task.status === 'in_progress') {
        return {
            text: 'Complete',
            icon: <CheckCircleIcon />,
            color: 'success',
            nextStatus: 'completed'
        };
    } else {
        return null; // Task is completed, no action button
    }
}

export default EmployeeView;

