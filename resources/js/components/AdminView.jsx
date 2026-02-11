/**
 * Admin View Component
 * 
 * This component shows:
 * 1. A form to create new tasks with multi-select for employees
 * 2. A dashboard showing all tasks with assigned employees
 */

import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Grid,
    Card,
    CardContent,
    CardActions,
    Alert,
    CircularProgress,
    OutlinedInput
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { createTask, getUsers, getAllTasks } from '../services/api';

function AdminView() {
    // State for form inputs
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    
    // State for data
    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    
    // State for UI feedback
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Fetch users and tasks when component loads
    useEffect(() => {
        fetchUsers();
        fetchAllTasks();
    }, []);

    // Refresh tasks when backend broadcasts changes (status updates, new tasks, etc.)
    useEffect(() => {
        if (!window.Echo) {
            return undefined;
        }

        const channelName = 'tasks.admin';
        const channel = window.Echo.private(channelName);

        channel.listen('.TaskChanged', () => {
            fetchAllTasks();
        });

        return () => {
            window.Echo.leave(channelName);
        };
    }, []);

    // Fetch all users from API
    const fetchUsers = async () => {
        try {
            const response = await getUsers();
            const employeesOnly = (response.data || []).filter((u) => u.role === 'employee');
            setUsers(employeesOnly);
        } catch (err) {
            setError('Failed to load users');
        }
    };

    // Fetch all tasks from API
    const fetchAllTasks = async () => {
        try {
            const response = await getAllTasks();
            setTasks(response.data || []);
        } catch (err) {
            console.error('Error fetching tasks:', err);
            setError('Failed to load tasks');
        }
    };

    const taskRows = tasks.map((task) => ({
        id: task.id,
        title: task.title,
        description: task.description || '',
        status: task.status,
        users: task.users || [],
    }));

    const taskColumns = [
        {
            field: 'title',
            headerName: 'Title',
            flex: 1,
            minWidth: 180,
        },
        {
            field: 'description',
            headerName: 'Description',
            flex: 1.2,
            minWidth: 220,
            renderCell: (params) => (
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {params.value || '—'}
                </Typography>
            ),
        },
        {
            field: 'status',
            headerName: 'Status',
            width: 140,
            sortable: true,
            renderCell: (params) => (
                <Chip
                    label={params.value}
                    size="small"
                    color={
                        params.value === 'completed'
                            ? 'success'
                            : params.value === 'in_progress'
                                ? 'warning'
                                : 'default'
                    }
                    sx={{ fontWeight: 600 }}
                />
            ),
        },
        {
            field: 'users',
            headerName: 'Assigned Employees',
            flex: 1,
            minWidth: 220,
            sortable: false,
            renderCell: (params) => {
                const users = params.value || [];
                if (!users.length) {
                    return <Typography variant="body2" color="text.secondary">—</Typography>;
                }

                return (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, py: 0.5 }}>
                        {users.slice(0, 3).map((u) => (
                            <Chip key={u.id} label={u.name} size="small" variant="outlined" />
                        ))}
                        {users.length > 3 ? (
                            <Chip label={`+${users.length - 3}`} size="small" variant="outlined" />
                        ) : null}
                    </Box>
                );
            },
        },
    ];

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        // Validate form
        if (!title.trim()) {
            setError('Title is required');
            setLoading(false);
            return;
        }

        if (selectedUsers.length === 0) {
            setError('Please select at least one employee');
            setLoading(false);
            return;
        }

        try {
            // Create the task via API
            const response = await createTask({
                title: title.trim(),
                description: description.trim(),
                status: 'pending',
                user_ids: selectedUsers
            });

            // Show success message
            setSuccess('Task created successfully!');
            
            // Reset form
            setTitle('');
            setDescription('');
            setSelectedUsers([]);
            
            // Refresh tasks list
            setTimeout(() => {
                fetchAllTasks();
                setSuccess(null);
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
                    Admin Dashboard
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Create and manage tasks for your team
                </Typography>
            </Box>

            {/* Create Task Form */}
            <Paper 
                elevation={0} 
                sx={{ 
                    p: 4, 
                    mb: 4,
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                }}
            >
                <Typography variant="h5" component="h2" fontWeight={700} gutterBottom sx={{ color: '#667eea' }}>
                    Create New Task
                </Typography>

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

                <form onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        {/* Task Title */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Task Title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </Grid>

                        {/* Task Description */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                multiline
                                rows={4}
                                disabled={loading}
                            />
                        </Grid>

                        {/* Multi-Select for Employees */}
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Assign Employees</InputLabel>
                                <Select
                                    multiple
                                    value={selectedUsers}
                                    onChange={(e) => setSelectedUsers(e.target.value)}
                                    input={<OutlinedInput label="Assign Employees" />}
                                    renderValue={(selected) => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {selected.map((userId) => {
                                                const user = users.find(u => u.id === userId);
                                                return (
                                                    <Chip key={userId} label={user?.name || userId} />
                                                );
                                            })}
                                        </Box>
                                    )}
                                    disabled={loading}
                                >
                                    {users.map((user) => (
                                        <MenuItem key={user.id} value={user.id}>
                                            {user.name} ({user.role})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Submit Button */}
                        <Grid item xs={12}>
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                disabled={loading}
                                startIcon={loading ? <CircularProgress size={20} /> : null}
                                size="large"
                                sx={{
                                    py: 1.5,
                                    px: 4,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                        boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)',
                                    }
                                }}
                            >
                                {loading ? 'Creating...' : 'Create Task'}
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>

            {/* Tasks Dashboard */}
            <Paper 
                elevation={0} 
                sx={{ 
                    p: 4,
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Typography variant="h5" component="h2" fontWeight={700} gutterBottom sx={{ color: '#667eea' }}>
                    All Tasks
                </Typography>

                {tasks.length === 0 ? (
                    <Typography color="text.secondary">
                        No tasks created yet. Create your first task above!
                    </Typography>
                ) : (
                    <Box sx={{ mt: 2 }}>
                        <DataGrid
                            rows={taskRows}
                            columns={taskColumns}
                            autoHeight
                            disableRowSelectionOnClick
                            initialState={{
                                pagination: { paginationModel: { pageSize: 10, page: 0 } },
                                sorting: { sortModel: [{ field: 'id', sort: 'desc' }] },
                            }}
                            pageSizeOptions={[5, 10, 25, 50]}
                            sx={{
                                border: 'none',
                                '& .MuiDataGrid-columnHeaders': {
                                    borderRadius: 2,
                                    backgroundColor: 'rgba(102, 126, 234, 0.06)',
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                },
                                '& .MuiDataGrid-cell': {
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                },
                                '& .MuiDataGrid-row:hover': {
                                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                },
                            }}
                        />
                    </Box>
                )}
            </Paper>
        </Box>
    );
}

export default AdminView;

