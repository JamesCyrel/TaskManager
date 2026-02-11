/**
 * We'll load the axios HTTP library which allows us to easily issue requests
 * to our Laravel back-end. This library automatically handles sending the
 * CSRF token as a header based on the value of the "XSRF" token cookie.
 */

import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

/**
 * Configure axios to automatically attach authentication token to all requests
 * Token is stored in localStorage under 'task_manager_auth' key
 */
const AUTH_STORAGE_KEY = 'task_manager_auth';

window.axios.interceptors.request.use((config) => {
    try {
        const auth = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
        if (auth?.token) {
            config.headers.Authorization = `Bearer ${auth.token}`;
        }
    } catch (error) {
        // Ignore if localStorage is unavailable or parsing fails
        console.warn('Failed to attach auth token:', error);
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

/**
 * Echo exposes an expressive API for subscribing to channels and listening
 * for events that are broadcast by Laravel. Echo and event broadcasting
 * allows your team to easily build robust real-time web applications.
 */

import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

function getAuthToken() {
    try {
        const auth = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
        return auth?.token || null;
    } catch (_error) {
        return null;
    }
}

const reverbKey = import.meta.env.VITE_REVERB_APP_KEY ?? 'local';
const reverbHost = import.meta.env.VITE_REVERB_HOST ?? window.location.hostname;
const reverbPort = Number(import.meta.env.VITE_REVERB_PORT ?? 8080);
const reverbScheme = import.meta.env.VITE_REVERB_SCHEME ?? 'http';

window.Echo = new Echo({
    broadcaster: 'reverb',
    key: reverbKey,
    wsHost: reverbHost,
    wsPort: reverbPort,
    wssPort: reverbPort,
    forceTLS: reverbScheme === 'https',
    enabledTransports: ['ws', 'wss'],
    authEndpoint: '/broadcasting/auth',
    auth: {
        headers: (() => {
            const token = getAuthToken();
            return token ? { Authorization: `Bearer ${token}` } : {};
        })(),
    },
});
