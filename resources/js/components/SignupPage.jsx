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

const initialSignupForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
};

const AUTH_STORAGE_KEY = 'task_manager_auth';

function SignupPage({ onSwitchToLogin }) {
    const [signupForm, setSignupForm] = useState(initialSignupForm);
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

    const handleSignupChange = (event) => {
        const { name, value } = event.target;
        setSignupForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSignupSubmit = async (role) => {
        setLoading(true);
        setFeedback({ type: '', message: '' });

        try {
            const response = await axios.post(`/api/signup/${role}`, signupForm);
            const token = response.data?.data?.token;
            const user = {
                id: response.data?.data?.id,
                name: response.data?.data?.name || signupForm.name,
                email: response.data?.data?.email || signupForm.email,
                role: response.data?.data?.role || role,
            };

            setFeedback({
                type: 'success',
                message: `${user.name} has been registered as ${user.role}. Redirecting to dashboard...`,
            });
            setSignupForm(initialSignupForm);
            persistAuthAndRedirect(token, user);
        } catch (error) {
            const message = error.response?.data?.message || 'Signup failed. Please check your input.';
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
                                Create your account to get started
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

                        <Box component="form" onSubmit={(event) => event.preventDefault()}>
                            <Stack spacing={2.5}>
                                <TextField
                                    label="Full Name"
                                    name="name"
                                    value={signupForm.name}
                                    onChange={handleSignupChange}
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
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={signupForm.email}
                                    onChange={handleSignupChange}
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
                                    value={signupForm.password}
                                    onChange={handleSignupChange}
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
                                    label="Confirm Password"
                                    name="password_confirmation"
                                    type="password"
                                    value={signupForm.password_confirmation}
                                    onChange={handleSignupChange}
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
                                <Box sx={{ pt: 1 }}>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: 'center', fontWeight: 500 }}>
                                        Choose your role
                                    </Typography>
                                    <Stack direction="row" spacing={2}>
                                        <Button
                                            type="button"
                                            variant="contained"
                                            fullWidth
                                            disabled={loading}
                                            onClick={() => handleSignupSubmit('admin')}
                                            size="large"
                                            sx={{
                                                py: 1.5,
                                                borderRadius: 2,
                                                textTransform: 'none',
                                                fontSize: '0.95rem',
                                                fontWeight: 600,
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                                    boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)',
                                                }
                                            }}
                                        >
                                            {loading ? 'Please wait...' : 'Admin'}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outlined"
                                            fullWidth
                                            disabled={loading}
                                            onClick={() => handleSignupSubmit('employee')}
                                            size="large"
                                            sx={{
                                                py: 1.5,
                                                borderRadius: 2,
                                                textTransform: 'none',
                                                fontSize: '0.95rem',
                                                fontWeight: 600,
                                                borderWidth: 2,
                                                borderColor: '#667eea',
                                                color: '#667eea',
                                                '&:hover': {
                                                    borderWidth: 2,
                                                    borderColor: '#5568d3',
                                                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                }
                                            }}
                                        >
                                            {loading ? 'Please wait...' : 'Employee'}
                                        </Button>
                                    </Stack>
                                </Box>
                                <Box sx={{ textAlign: 'center', mt: 2 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Already have an account?{' '}
                                        <Link
                                            component="button"
                                            type="button"
                                            variant="body2"
                                            onClick={onSwitchToLogin}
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
                                            Login here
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

export default SignupPage;

