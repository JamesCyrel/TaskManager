import React, { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Link,
    Stack,
    Tab,
    Tabs,
    TextField,
    Typography,
} from '@mui/material';
import axios from 'axios';

const initialLoginForm = {
    email: '',
    password: '',
};

const initialSignupForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
};

const AUTH_STORAGE_KEY = 'task_manager_auth';

function AuthPage() {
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

        window.location.href = '/dashboard';
    };

    const [tab, setTab] = useState('login');
    const [loginForm, setLoginForm] = useState(initialLoginForm);
    const [signupForm, setSignupForm] = useState(initialSignupForm);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '' });

    const activeTitle = useMemo(() => (tab === 'login' ? 'Login' : 'Create Account'), [tab]);

    const handleTabChange = (_event, newTab) => {
        if (!newTab) {
            return;
        }

        setTab(newTab);
        setFeedback({ type: '', message: '' });
    };

    const handleLoginChange = (event) => {
        const { name, value } = event.target;
        setLoginForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSignupChange = (event) => {
        const { name, value } = event.target;
        setSignupForm((prev) => ({ ...prev, [name]: value }));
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
                backgroundColor: '#f5f7fb',
                py: 4,
            }}
        >
            <Container maxWidth="sm">
                <Card elevation={3}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h4" fontWeight={700} gutterBottom>
                            Task Manager
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {activeTitle} as Admin or Employee.
                        </Typography>

                        <Tabs value={tab} onChange={handleTabChange} sx={{ mb: 3 }}>
                            <Tab label="Login" value="login" />
                            <Tab label="Signup" value="signup" />
                        </Tabs>

                        {feedback.message ? (
                            <Alert severity={feedback.type || 'info'} sx={{ mb: 2 }}>
                                {feedback.message}
                            </Alert>
                        ) : null}

                        {tab === 'login' ? (
                            <Box component="form" onSubmit={handleLoginSubmit}>
                                <Stack spacing={2}>
                                    <TextField
                                        label="Email"
                                        name="email"
                                        type="email"
                                        value={loginForm.email}
                                        onChange={handleLoginChange}
                                        required
                                        fullWidth
                                    />
                                    <TextField
                                        label="Password"
                                        name="password"
                                        type="password"
                                        value={loginForm.password}
                                        onChange={handleLoginChange}
                                        required
                                        fullWidth
                                    />
                                    <Button type="submit" variant="contained" disabled={loading}>
                                        {loading ? 'Logging in...' : 'Login'}
                                    </Button>
                                    <Box sx={{ textAlign: 'center', mt: 1 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            No account yet?{' '}
                                            <Link
                                                component="button"
                                                type="button"
                                                variant="body2"
                                                onClick={() => setTab('signup')}
                                                sx={{
                                                    cursor: 'pointer',
                                                    textDecoration: 'none',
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
                        ) : (
                            <Box component="form" onSubmit={(event) => event.preventDefault()}>
                                <Stack spacing={2}>
                                    <TextField
                                        label="Name"
                                        name="name"
                                        value={signupForm.name}
                                        onChange={handleSignupChange}
                                        required
                                        fullWidth
                                    />
                                    <TextField
                                        label="Email"
                                        name="email"
                                        type="email"
                                        value={signupForm.email}
                                        onChange={handleSignupChange}
                                        required
                                        fullWidth
                                    />
                                    <TextField
                                        label="Password"
                                        name="password"
                                        type="password"
                                        value={signupForm.password}
                                        onChange={handleSignupChange}
                                        required
                                        fullWidth
                                    />
                                    <TextField
                                        label="Confirm Password"
                                        name="password_confirmation"
                                        type="password"
                                        value={signupForm.password_confirmation}
                                        onChange={handleSignupChange}
                                        required
                                        fullWidth
                                    />
                                    <Stack direction="row" spacing={2}>
                                        <Button
                                            type="button"
                                            variant="contained"
                                            fullWidth
                                            disabled={loading}
                                            onClick={() => handleSignupSubmit('admin')}
                                        >
                                            {loading ? 'Please wait...' : 'Signup as Admin'}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outlined"
                                            fullWidth
                                            disabled={loading}
                                            onClick={() => handleSignupSubmit('employee')}
                                        >
                                            {loading ? 'Please wait...' : 'Signup as Employee'}
                                        </Button>
                                    </Stack>
                                    <Box sx={{ textAlign: 'center', mt: 1 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Already have an account?{' '}
                                            <Link
                                                component="button"
                                                type="button"
                                                variant="body2"
                                                onClick={() => setTab('login')}
                                                sx={{
                                                    cursor: 'pointer',
                                                    textDecoration: 'none',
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
                        )}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}

export default AuthPage;

