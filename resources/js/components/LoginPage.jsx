import React, { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Link,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import axios from 'axios';

const initialLoginForm = {
    email: '',
    password: '',
};

const AUTH_STORAGE_KEY = 'task_manager_auth';

function LoginPage({ onSwitchToSignup }) {
    const [loginForm, setLoginForm] = useState(initialLoginForm);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '' });

    const persistAuthAndRedirect = (token, user) => {
        if (!token || !user) {
            return;
        }

        localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({
                token,
                user,
            })
        );

        // Redirect based on user role
        const dashboardUrl = user.role === 'admin' ? '/admindashboard' : '/employeedashboard';
        window.location.href = dashboardUrl;
    };

    const handleLoginChange = (event) => {
        const { name, value } = event.target;
        setLoginForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleLoginSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setFeedback({ type: '', message: '' });

        try {
            const response = await axios.post('/api/login', loginForm);
            const token = response.data?.data?.token;
            const user = response.data?.data?.user;

            setFeedback({
                type: 'success',
                message: `Welcome ${user?.name ?? ''}! You are logged in as ${user?.role ?? 'user'}.`,
            });
            setLoginForm(initialLoginForm);
            persistAuthAndRedirect(token, user);
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
            setFeedback({ type: 'error', message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                py: 4,
            }}
        >
            <Container maxWidth="sm">
                <Card 
                    elevation={24}
                    sx={{
                        borderRadius: 4,
                        overflow: 'hidden',
                        backdropFilter: 'blur(10px)',
                    }}
                >
                    <CardContent sx={{ p: 5 }}>
                        <Box sx={{ textAlign: 'center', mb: 4 }}>
                            <Typography 
                                variant="h3" 
                                fontWeight={800} 
                                gutterBottom
                                sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    mb: 1
                                }}
                            >
                                Task Manager
                            </Typography>
                            <Typography variant="body1" color="text.secondary" fontWeight={500}>
                                Welcome back! Please login to continue
                            </Typography>
                        </Box>

                        {feedback.message ? (
                            <Alert 
                                severity={feedback.type || 'info'} 
                                sx={{ 
                                    mb: 3,
                                    borderRadius: 2,
                                    '& .MuiAlert-icon': {
                                        fontSize: 24
                                    }
                                }}
                            >
                                {feedback.message}
                            </Alert>
                        ) : null}

                        <Box component="form" onSubmit={handleLoginSubmit}>
                            <Stack spacing={3}>
                                <TextField
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={loginForm.email}
                                    onChange={handleLoginChange}
                                    required
                                    fullWidth
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            '&:hover fieldset': {
                                                borderColor: '#667eea',
                                            },
                                        }
                                    }}
                                />
                                <TextField
                                    label="Password"
                                    name="password"
                                    type="password"
                                    value={loginForm.password}
                                    onChange={handleLoginChange}
                                    required
                                    fullWidth
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            '&:hover fieldset': {
                                                borderColor: '#667eea',
                                            },
                                        }
                                    }}
                                />
                                <Button 
                                    type="submit" 
                                    variant="contained" 
                                    disabled={loading}
                                    size="large"
                                    sx={{
                                        py: 1.5,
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
                                    {loading ? 'Logging in...' : 'Login'}
                                </Button>
                                <Box sx={{ textAlign: 'center', mt: 2 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Don't have an account?{' '}
                                        <Link
                                            component="button"
                                            type="button"
                                            variant="body2"
                                            onClick={onSwitchToSignup}
                                            sx={{
                                                cursor: 'pointer',
                                                textDecoration: 'none',
                                                color: '#667eea',
                                                fontWeight: 600,
                                                '&:hover': {
                                                    textDecoration: 'underline',
                                                },
                                            }}
                                        >
                                            Create an account
                                        </Link>
                                    </Typography>
                                </Box>
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}

export default LoginPage;

