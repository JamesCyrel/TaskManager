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
    TextField,
    Stack,
    Divider
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import {
    DndContext,
    DragOverlay,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    useDroppable,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getUserTasks, updateTaskStatus } from '../services/api';

const AUTH_STORAGE_KEY = 'task_manager_auth';
// Polling removed: tasks refresh via Reverb (Laravel Echo) events only.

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
    const [activeId, setActiveId] = useState(null);

    // Configure sensors for drag and drop
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Fetch tasks when component loads or employee ID changes
    useEffect(() => {
        fetchTasks();
    }, [employeeId]);

    // Refresh tasks only when backend broadcasts a change (no polling)
    useEffect(() => {
        if (!window.Echo || !employeeId) {
            return undefined;
        }

        const channelName = `tasks.user.${employeeId}`;
        const channel = window.Echo.private(channelName);

        channel.listen('.TaskChanged', () => {
            fetchTasks(true);
        });

        return () => {
            window.Echo.leave(channelName);
        };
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

    // Handle drag start
    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    // Handle drag end - update task status when dropped in different column
    const handleDragEnd = async (event) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const taskId = active.id;
        const newStatus = over.id; // The column ID is the status

        // Find the task
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        // Only update if status actually changed
        if (task.status === newStatus) return;

        // Optimistically update UI
        setTasks(prevTasks => 
            prevTasks.map(t => 
                t.id === taskId ? { ...t, status: newStatus } : t
            )
        );

        // Update in backend
        try {
            await updateTaskStatus(taskId, newStatus);
            setSuccess(`Task moved to ${newStatus.replace('_', ' ')}!`);
            setTimeout(() => setSuccess(null), 2000);
        } catch (err) {
            // Revert on error
            setTasks(prevTasks => 
                prevTasks.map(t => 
                    t.id === taskId ? { ...t, status: task.status } : t
                )
            );
            setError(err.response?.data?.message || 'Failed to update task status');
        }
    };


    // Filter tasks by status for better organization
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
    const completedTasks = tasks.filter(t => t.status === 'completed');

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
                    My Work
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Drag and drop tasks to update their status
                </Typography>
            </Box>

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

            {/* Kanban Board - ClickUp Style with Drag and Drop */}
            {!loading && (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <Box 
                        sx={{ 
                            display: 'flex', 
                            gap: 2, 
                            overflowX: 'auto',
                            pb: 2,
                            minHeight: 'calc(100vh - 300px)'
                        }}
                    >
                        {/* Pending Column - Left */}
                        <DroppableColumn
                            id="pending"
                            title="Pending"
                            tasks={pendingTasks}
                            color="#6B7280"
                            onStatusUpdate={handleStatusUpdate}
                        />

                        {/* In Progress Column - Middle */}
                        <DroppableColumn
                            id="in_progress"
                            title="In Progress"
                            tasks={inProgressTasks}
                            color="#3B82F6"
                            onStatusUpdate={handleStatusUpdate}
                        />

                        {/* Completed Column - Right */}
                        <DroppableColumn
                            id="completed"
                            title="Completed"
                            tasks={completedTasks}
                            color="#10B981"
                            onStatusUpdate={handleStatusUpdate}
                        />
                    </Box>

                    <DragOverlay>
                        {activeId ? (
                            <DraggableTaskCard
                                task={tasks.find(t => t.id === activeId)}
                                isDragging={true}
                            />
                        ) : null}
                    </DragOverlay>
                </DndContext>
            )}
        </Box>
    );
}

// Column Header Component
function ColumnHeader({ title, count, color }) {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 2.5,
                backgroundColor: 'background.paper',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                mb: 2,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                    sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: color,
                        boxShadow: `0 0 0 3px ${color}20`
                    }}
                />
                <Typography variant="subtitle1" fontWeight={700} fontSize="1.1rem">
                    {title}
                </Typography>
            </Box>
            <Chip
                label={count}
                size="small"
                sx={{
                    backgroundColor: `${color}15`,
                    color: color,
                    fontWeight: 700,
                    minWidth: 36,
                    height: 28,
                    fontSize: '0.875rem',
                    borderRadius: 2,
                }}
            />
        </Box>
    );
}

// Empty Column State Component
function EmptyColumnState({ message }) {
    return (
        <Box
            sx={{
                p: 4,
                textAlign: 'center',
                border: '2px dashed',
                borderColor: 'divider',
                borderRadius: 2,
                backgroundColor: 'rgba(0,0,0,0.02)'
            }}
        >
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
                {message}
            </Typography>
        </Box>
    );
}

// Droppable Column Component
function DroppableColumn({ id, title, tasks, color, onStatusUpdate }) {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
    });

    return (
        <Box sx={{ minWidth: 320, flex: 1 }}>
            <ColumnHeader 
                title={title} 
                count={tasks.length}
                color={color}
            />
            <Box
                ref={setNodeRef}
                sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: 1.5,
                    mt: 2,
                    minHeight: 200,
                    p: 1,
                    borderRadius: 1,
                    backgroundColor: isOver ? `${color}10` : 'transparent',
                    transition: 'background-color 0.2s',
                    border: isOver ? `2px dashed ${color}` : '2px dashed transparent'
                }}
            >
                <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <DraggableTaskCard
                            key={task.id}
                            task={task}
                            onStatusUpdate={onStatusUpdate}
                        />
                    ))}
                </SortableContext>
                {tasks.length === 0 && (
                    <EmptyColumnState message={`No ${title.toLowerCase()} tasks`} />
                )}
            </Box>
        </Box>
    );
}


// Draggable Task Card Component
function DraggableTaskCard({ task, onStatusUpdate, isDragging = false }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: isDraggingState,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDraggingState || isDragging ? 0.5 : 1,
    };

    const statusButton = getStatusButton(task);

    return (
        <Card
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            elevation={isDraggingState || isDragging ? 12 : 0}
            sx={{
                border: '1px solid',
                borderColor: isDraggingState || isDragging ? '#667eea' : 'divider',
                borderRadius: 2.5,
                backgroundColor: 'background.paper',
                transition: 'all 0.2s ease-in-out',
                cursor: 'grab',
                '&:active': {
                    cursor: 'grabbing',
                },
                '&:hover': {
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.15)',
                    borderColor: '#667eea',
                    transform: isDraggingState ? undefined : 'translateY(-4px)'
                }
            }}
        >
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack spacing={1.5}>
                    {/* Task Title */}
                    <Typography 
                        variant="subtitle1" 
                        fontWeight={600}
                        sx={{ 
                            lineHeight: 1.4,
                            color: 'text.primary'
                        }}
                    >
                        {task.title}
                    </Typography>

                    {/* Task Description */}
                    {task.description && (
                        <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                                lineHeight: 1.5,
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}
                        >
                            {task.description}
                        </Typography>
                    )}

                    <Divider sx={{ my: 0.5 }} />

                    {/* Action Button - Only show if not dragging */}
                    {statusButton && !isDraggingState && !isDragging && (
                        <Button
                            variant={statusButton.variant || 'contained'}
                            color={statusButton.color}
                            startIcon={statusButton.icon}
                            onClick={(e) => {
                                e.stopPropagation();
                                onStatusUpdate(task.id, statusButton.nextStatus);
                            }}
                            fullWidth
                            size="small"
                            sx={{
                                textTransform: 'none',
                                fontWeight: 600,
                                borderRadius: 1.5,
                                py: 1,
                                ...(statusButton.color === 'primary' && {
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                    }
                                }),
                                ...(statusButton.color === 'success' && {
                                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                    }
                                })
                            }}
                        >
                            {statusButton.text}
                        </Button>
                    )}

                    {/* Completed indicator */}
                    {task.status === 'completed' && (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                color: 'success.main',
                                pt: 0.5
                            }}
                        >
                            <CheckCircleIcon sx={{ fontSize: 16 }} />
                            <Typography variant="caption" color="success.main" fontWeight={500}>
                                Completed
                            </Typography>
                        </Box>
                    )}
                </Stack>
            </CardContent>
        </Card>
    );
}

// Helper function to get status button info
function getStatusButton(task) {
    if (task.status === 'pending') {
        return {
            text: 'Start Task',
            icon: <PlayArrowIcon sx={{ fontSize: 18 }} />,
            color: 'primary',
            variant: 'contained',
            nextStatus: 'in_progress'
        };
    } else if (task.status === 'in_progress') {
        return {
            text: 'Mark Complete',
            icon: <CheckCircleIcon sx={{ fontSize: 18 }} />,
            color: 'success',
            variant: 'contained',
            nextStatus: 'completed'
        };
    } else {
        return null; // Task is completed, no action button
    }
}

export default EmployeeView;

